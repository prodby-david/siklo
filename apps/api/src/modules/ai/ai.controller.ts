import { Controller, UseGuards, Post, Body } from '@nestjs/common';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '@/commons/guards/jwt-auth.guard';
import { CurrentUser } from '@/commons/decorators/current-user.decorator';
import { UIMessage } from 'ai';
import { ZodValidationPipe } from '@/commons/pipes/zod-validation.pipe';
import { chatRequestSchema, type ChatRequestDTO } from '@siklo/shared-schemas';

@UseGuards(JwtAuthGuard)
@Controller('chat')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post()
  async chatAI(
    @Body(new ZodValidationPipe(chatRequestSchema)) body: ChatRequestDTO,
    @CurrentUser('sub') userId: string,
  ) {
    const { text, toolResults } = await this.aiService.handleMessage(
      body.messages as UIMessage[],
      userId,
    );
    return {
      reply: text || 'I understood your request. How else can I assist you?',
      toolResults,
    };
  }
}
