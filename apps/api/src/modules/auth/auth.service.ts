import { Injectable, Optional, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcrypt';
import { TokenService } from '../token/token.service';
import { SignInDTO } from '@siklo/shared-schemas';
import { AuthRepository } from './auth.repository';
import { WebsocketService } from '../websocket/websocket.service';

const DUMMY_BCRYPT_HASH =
  '$2b$10$gQdSlon9bgmD6uyh0MEf4OINBtkDgwLRWv7l9PnQyV2E1QuObgTwe';

@Injectable()
export class AuthService {
  constructor(
    private readonly tokenService: TokenService,
    private readonly authRepository: AuthRepository,
    @Optional() private readonly websocketService?: WebsocketService,
  ) {}

  async signIn(data: SignInDTO) {
    const user = await this.authRepository.findUserByEmail(data.email);

    if (!user) {
      await this.comparePassword(data.password, DUMMY_BCRYPT_HASH);
      throw new UnauthorizedException(
        'Invalid credentials. Please check and try again.',
      );
    }

    const isPasswordValid = await this.comparePassword(
      data.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException(
        'Invalid credentials. Please check and try again.',
      );
    }

    return this.tokenService.generateAccessToken(user.id, user.sessionVersion);
  }

  async signOut(accessToken?: string) {
    if (!accessToken) {
      return;
    }

    let userId: string;
    let sessionVersion: number;
    try {
      const payload = await this.tokenService.verifyAccessToken(accessToken);
      if (typeof payload.sessionVersion !== 'number') {
        return;
      }
      userId = payload.sub;
      sessionVersion = payload.sessionVersion;
    } catch {
      return;
    }

    const updated = await this.authRepository.incrementSessionVersion(
      userId,
      sessionVersion,
    );
    if (updated.count === 1) {
      await this.websocketService?.disconnectUser(userId);
    }
  }

  async generateTokensForUser(userId: string, sessionVersion = 0) {
    return this.tokenService.generateAccessToken(userId, sessionVersion);
  }

  async hashPassword(password: string) {
    return bcrypt.hash(password, 10);
  }

  async comparePassword(password: string, hash: string) {
    return bcrypt.compare(password, hash);
  }
}
