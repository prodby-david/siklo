import {
  Controller,
  Post,
  Body,
  Res,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { signInSchema, type SignInDTO } from '@siklo/shared-schemas';
import type { Response, Request } from 'express';
import { ZodValidationPipe } from '@/commons/pipes/zod-validation.pipe';
import { RateLimitGuard } from '@/commons/guards/rate-limit.guard';
import { RateLimitPolicy } from '@/commons/decorators/rate-limit.decorator';
import {
  ACCESS_TOKEN_MAX_AGE_MS,
  getAccessTokenCookieOptions,
} from './auth.constants';
import { RateLimitService } from '@/infrastructure/rate-limit/rate-limit.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly rateLimitService: RateLimitService,
  ) {}

  @Post('signin')
  async signIn(
    @Req() req: Request,
    @Body(new ZodValidationPipe(signInSchema)) data: SignInDTO,
    @Res({ passthrough: true }) res: Response,
  ) {
    const ip = req.ip ?? 'unknown';

    await this.rateLimitService.checkLoginAllowed(ip, data.email);

    try {
      const user = await this.authService.signIn(data);

      await this.rateLimitService.resetLoginAttempts(ip, data.email);

      const cookieOptions = getAccessTokenCookieOptions();

      res.cookie('access_token', user.accessToken, {
        ...cookieOptions,
        maxAge: ACCESS_TOKEN_MAX_AGE_MS,
      });

      return {
        message: 'Login successful',
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        await this.rateLimitService.consumeLoginFailure(ip, data.email);
      }

      throw error;
    }
  }

  @Post('signout')
  @UseGuards(RateLimitGuard)
  @RateLimitPolicy('auth-signout')
  async signOut(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const accessToken = req.cookies?.access_token as string | undefined;
    await this.authService.signOut(accessToken);
    res.clearCookie('access_token', getAccessTokenCookieOptions());

    return {
      message: 'Logout successful',
    };
  }
}
