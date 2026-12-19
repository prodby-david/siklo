jest.mock('ai', () => ({
  generateText: jest.fn(),
  convertToModelMessages: jest.fn(),
  isStepCount: jest.fn(),
}));

jest.mock('@ai-sdk/google', () => ({
  google: jest.fn(),
}));

jest.mock('ollama-ai-provider-v2', () => ({
  createOllama: jest.fn(() => jest.fn()),
}));

jest.mock('./registry/ai-tools.registry', () => ({
  AiToolRegistry: jest.fn().mockImplementation(() => ({
    getTools: jest.fn().mockReturnValue({}),
  })),
}));

import { Test, TestingModule } from '@nestjs/testing';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '@/database/prisma.service';

describe('AiController', () => {
  let controller: AiController;
  let aiService: { handleMessage: jest.Mock };

  beforeEach(async () => {
    aiService = { handleMessage: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AiController],
      providers: [
        {
          provide: AiService,
          useValue: aiService,
        },
        {
          provide: JwtService,
          useValue: { verifyAsync: jest.fn() },
        },
        {
          provide: PrismaService,
          useValue: { user: { findUnique: jest.fn() } },
        },
      ],
    }).compile();

    controller = module.get<AiController>(AiController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('forwards messages and userId to AiService', async () => {
    const body = {
      messages: [
        {
          id: 'msg-1',
          role: 'user' as const,
          parts: [{ type: 'text' as const, text: 'Hello' }],
        },
      ],
    };
    aiService.handleMessage.mockResolvedValue({
      text: 'Hi there!',
      toolResults: [],
    });

    const result = await controller.chatAI(body, 'user-1');

    expect(aiService.handleMessage).toHaveBeenCalledWith(
      body.messages,
      'user-1',
    );
    expect(result).toEqual({
      reply: 'Hi there!',
      toolResults: [],
    });
  });

  it('returns fallback reply when model output text is empty', async () => {
    const body = {
      messages: [
        {
          role: 'user' as const,
          parts: [{ type: 'text' as const, text: 'Create group' }],
        },
      ],
    };
    aiService.handleMessage.mockResolvedValue({
      text: '',
      toolResults: [{ action: 'CREATE_GROUP' }],
    });

    const result = await controller.chatAI(body, 'user-1');

    expect(result).toEqual({
      reply: 'I understood your request. How else can I assist you?',
      toolResults: [{ action: 'CREATE_GROUP' }],
    });
  });
});
