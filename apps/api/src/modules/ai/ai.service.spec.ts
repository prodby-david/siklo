const mockGenerateText = jest.fn();
const mockConvertToModelMessages = jest.fn();
const mockIsStepCount = jest.fn();
const mockGoogleModel = jest.fn();
const mockOllamaModel = jest.fn();

jest.mock('ai', () => ({
  generateText: (...args: unknown[]) => mockGenerateText(...args),
  convertToModelMessages: (...args: unknown[]) =>
    mockConvertToModelMessages(...args),
  isStepCount: (...args: unknown[]) => mockIsStepCount(...args),
}));

jest.mock('@ai-sdk/google', () => ({
  google: (...args: unknown[]) => mockGoogleModel(...args),
}));

jest.mock('ollama-ai-provider-v2', () => ({
  createOllama: jest.fn(
    () =>
      (...args: unknown[]) =>
        mockOllamaModel(...args),
  ),
}));

jest.mock('./registry/ai-tools.registry', () => ({
  AiToolRegistry: jest.fn().mockImplementation(() => ({
    getTools: jest.fn().mockReturnValue({}),
  })),
}));

import {
  ForbiddenException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { TooManyRequestsException } from '@/commons/exceptions/too-many-request-exception';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '@/database/prisma.service';
import { SubscriptionPlan } from '@/generated/prisma/client';
import { RateLimitService } from '@/infrastructure/rate-limit/rate-limit.service';
import { AiService } from './ai.service';
import { AiToolRegistry } from './registry/ai-tools.registry';

describe('AiService', () => {
  let service: AiService;
  let prisma: { user: { findUnique: jest.Mock } };
  let configService: { get: jest.Mock };
  let rateLimitService: { consumeAiChatAttempt: jest.Mock };

  beforeEach(async () => {
    jest.clearAllMocks();
    prisma = {
      user: { findUnique: jest.fn() },
    };
    configService = {
      get: jest.fn().mockReturnValue('development'),
    };
    rateLimitService = {
      consumeAiChatAttempt: jest.fn().mockResolvedValue(undefined),
    };
    mockConvertToModelMessages.mockResolvedValue([]);
    mockIsStepCount.mockReturnValue('stop-condition');
    mockGenerateText.mockResolvedValue({
      text: 'Response text',
      toolResults: [],
    });
    mockGoogleModel.mockReturnValue('gemini-model');
    mockOllamaModel.mockReturnValue('ollama-model');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        {
          provide: AiToolRegistry,
          useValue: { getTools: jest.fn().mockReturnValue({}) },
        },
        {
          provide: PrismaService,
          useValue: prisma,
        },
        {
          provide: ConfigService,
          useValue: configService,
        },
        {
          provide: RateLimitService,
          useValue: rateLimitService,
        },
      ],
    }).compile();

    service = module.get<AiService>(AiService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('rejects non-PREMIUM users before consuming AI rate-limit quota', async () => {
    prisma.user.findUnique.mockResolvedValue({
      subscriptionPlan: SubscriptionPlan.FREE,
    });

    await expect(service.handleMessage([], 'user-1')).rejects.toThrow(
      ForbiddenException,
    );
    expect(rateLimitService.consumeAiChatAttempt).not.toHaveBeenCalled();
    expect(mockGenerateText).not.toHaveBeenCalled();
  });

  it('uses ollama model in non-production for PREMIUM users after consuming rate limit', async () => {
    prisma.user.findUnique.mockResolvedValue({
      subscriptionPlan: SubscriptionPlan.PREMIUM,
    });
    configService.get.mockReturnValue('development');

    const result = await service.handleMessage([], 'user-1');

    expect(rateLimitService.consumeAiChatAttempt).toHaveBeenCalledWith(
      'user-1',
    );
    expect(mockOllamaModel).toHaveBeenCalledWith('qwen3:4b');
    expect(mockGenerateText).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'ollama-model',
        maxOutputTokens: 1024,
        abortSignal: expect.any(AbortSignal),
      }),
    );
    expect(result).toEqual({ text: 'Response text', toolResults: [] });
  });

  it('uses google gemini model in production for PREMIUM users', async () => {
    prisma.user.findUnique.mockResolvedValue({
      subscriptionPlan: SubscriptionPlan.PREMIUM,
    });
    configService.get.mockReturnValue('production');

    await service.handleMessage([], 'user-1');

    expect(mockGoogleModel).toHaveBeenCalledWith('gemini-2.0-flash');
    expect(mockGenerateText).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'gemini-model',
        maxOutputTokens: 1024,
        abortSignal: expect.any(AbortSignal),
      }),
    );
  });

  it('maps upstream 429 errors to TooManyRequestsException and other provider failures to ServiceUnavailableException', async () => {
    prisma.user.findUnique.mockResolvedValue({
      subscriptionPlan: SubscriptionPlan.PREMIUM,
    });
    mockGenerateText.mockRejectedValueOnce({ statusCode: 429 });

    await expect(service.handleMessage([], 'user-1')).rejects.toThrow(
      TooManyRequestsException,
    );

    mockGenerateText.mockRejectedValueOnce(new Error('ECONNREFUSED'));

    await expect(service.handleMessage([], 'user-1')).rejects.toThrow(
      ServiceUnavailableException,
    );
  });
});
