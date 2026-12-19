import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  UseGuards,
  Res,
  Req,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { UsersService } from './users.service';
import { ZodValidationPipe } from '@/commons/pipes/zod-validation.pipe';
import { JwtAuthGuard } from '@/commons/guards/jwt-auth.guard';
import { CurrentUser } from '@/commons/decorators/current-user.decorator';
import { RateLimitPolicy } from '@/commons/decorators/rate-limit.decorator';
import { RateLimitGuard } from '@/commons/guards/rate-limit.guard';
import {
  createUserSchema,
  changePasswordSchema,
  userProfileSettingSchema,
  paymentAccountDetailsSchema,
  type CreateUserDTO,
  type UserProfileSettingDTO,
  type ChangePasswordDTO,
  type PaymentAccountDetailsDTO,
} from '@siklo/shared-schemas';
import {
  ACCESS_TOKEN_MAX_AGE_MS,
  getAccessTokenCookieOptions,
} from '../auth/auth.constants';
import { RateLimitService } from '@/infrastructure/rate-limit/rate-limit.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly rateLimitService: RateLimitService,
  ) {}

  @Post()
  async createUser(
    @Req() req: Request,
    @Body(new ZodValidationPipe(createUserSchema)) data: CreateUserDTO,
    @Res({ passthrough: true }) res: Response,
  ) {
    const ip = req.ip ?? 'unknown';
    await this.rateLimitService.consumeSignupAttempt(ip);

    const result = await this.usersService.createUser(data);

    const cookieOptions = getAccessTokenCookieOptions();
    res.cookie('access_token', result.accessToken, {
      ...cookieOptions,
      maxAge: ACCESS_TOKEN_MAX_AGE_MS,
    });

    return {
      message: result.message,
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getCurrentUserName(@CurrentUser('sub') userId: string) {
    return this.usersService.getCurrentUserName(userId);
  }

  @Patch('me/profile')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('profile-write')
  async updateProfileSettings(
    @Body(new ZodValidationPipe(userProfileSettingSchema))
    data: UserProfileSettingDTO,
    @CurrentUser('sub') userId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.usersService.updateUserProfile(userId, data);

    if (result.accessToken) {
      res.cookie('access_token', result.accessToken, {
        ...getAccessTokenCookieOptions(),
        maxAge: ACCESS_TOKEN_MAX_AGE_MS,
      });
    }

    return {
      message: result.message,
    };
  }

  @Patch('me/password')
  @UseGuards(JwtAuthGuard)
  async changeUserPassword(
    @Body(new ZodValidationPipe(changePasswordSchema)) data: ChangePasswordDTO,
    @CurrentUser('sub') userId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.rateLimitService.consumePasswordChangeAttempt(userId);
    const result = await this.usersService.changeUserPassword(userId, data);
    res.clearCookie('access_token', getAccessTokenCookieOptions());
    return result;
  }

  @Patch('me/payment-accounts')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('profile-write')
  async updatePaymentAccounts(
    @Body(new ZodValidationPipe(paymentAccountDetailsSchema))
    data: PaymentAccountDetailsDTO,
    @CurrentUser('sub') userId: string,
  ) {
    return this.usersService.updatePaymentAccounts(userId, data);
  }
}
