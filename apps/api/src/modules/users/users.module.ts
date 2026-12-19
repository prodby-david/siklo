import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AuthModule } from '../auth/auth.module';
import { UsersRepository } from './users.repository';
import { RateLimitModule } from '@/infrastructure/rate-limit/rate-limit.module';
import { WebsocketModule } from '../websocket/websocket.module';

@Module({
  imports: [AuthModule, RateLimitModule, WebsocketModule],
  controllers: [UsersController],
  providers: [UsersService, UsersRepository],
  exports: [UsersService],
})
export class UsersModule {}
