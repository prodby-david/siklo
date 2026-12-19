import { Module } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { AiToolRegistry } from './registry/ai-tools.registry';
import { RateLimitModule } from '@/infrastructure/rate-limit/rate-limit.module';

@Module({
  imports: [RateLimitModule],
  controllers: [AiController],
  providers: [AiService, AiToolRegistry],
})
export class AiModule {}
