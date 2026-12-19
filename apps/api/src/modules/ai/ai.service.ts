import {
  ForbiddenException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  generateText,
  convertToModelMessages,
  type UIMessage,
  isStepCount,
} from 'ai';
import { TooManyRequestsException } from '@/commons/exceptions/too-many-request-exception';
import { SIKLO_SYSTEM_PROMPT } from '@/commons/context/ai.context';
import { PrismaService } from '@/database/prisma.service';
import { SubscriptionPlan } from '@/generated/prisma/client';
import { RateLimitService } from '@/infrastructure/rate-limit/rate-limit.service';
import { AiToolRegistry } from './registry/ai-tools.registry';
import { google } from '@ai-sdk/google';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private readonly toolRegistry: AiToolRegistry,
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly rateLimitService: RateLimitService,
  ) {}

  private async getModel() {
    const isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';

    if (isProduction) {
      return google('gemini-2.0-flash');
    }

    const { createOllama } = await import('ollama-ai-provider-v2');
    const ollamaProvider = createOllama({
      baseURL: 'http://localhost:11434/api',
    });

    return ollamaProvider('qwen3:4b');
  }

  async handleMessage(messages: UIMessage[], userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { subscriptionPlan: true },
    });

    if (user?.subscriptionPlan !== SubscriptionPlan.PREMIUM) {
      throw new ForbiddenException(
        'AI assistant is available for Premium plan users only.',
      );
    }

    await this.rateLimitService.consumeAiChatAttempt(userId);

    try {
      const { text, toolResults } = await generateText({
        model: await this.getModel(),
        system: SIKLO_SYSTEM_PROMPT,
        messages: await convertToModelMessages(messages),
        stopWhen: isStepCount(5),
        maxOutputTokens: 1024,
        abortSignal: AbortSignal.timeout(25_000),
        tools: this.toolRegistry.getTools(),
      });
      return { text, toolResults };
    } catch (error) {
      if (error instanceof TooManyRequestsException) {
        throw error;
      }

      const errorStatus =
        typeof error === 'object' && error !== null
          ? ((error as { statusCode?: number }).statusCode ??
            (error as { response?: { status?: number } }).response?.status)
          : undefined;

      if (errorStatus === 429) {
        throw new TooManyRequestsException(
          60,
          'Siklo AI assistant is currently rate-limited. Please try again shortly.',
        );
      }

      this.logger.error(
        'AI provider generation failed',
        error instanceof Error ? error.stack : String(error),
      );
      throw new ServiceUnavailableException(
        'Siklo AI assistant is temporarily unavailable. Please try again shortly.',
      );
    }
  }
}
