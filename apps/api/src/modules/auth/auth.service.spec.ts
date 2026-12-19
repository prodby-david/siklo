import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthRepository } from './auth.repository';
import { TokenService } from '../token/token.service';
import { WebsocketService } from '../websocket/websocket.service';

describe('AuthService', () => {
  let service: AuthService;
  let authRepository: {
    findUserByEmail: jest.Mock;
    incrementSessionVersion: jest.Mock;
  };
  let tokenService: {
    generateAccessToken: jest.Mock;
    verifyAccessToken: jest.Mock;
  };
  let websocketService: {
    disconnectUser: jest.Mock;
  };

  beforeEach(async () => {
    authRepository = {
      findUserByEmail: jest.fn(),
      incrementSessionVersion: jest.fn(),
    };

    tokenService = {
      generateAccessToken: jest.fn(),
      verifyAccessToken: jest.fn(),
    };

    websocketService = {
      disconnectUser: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: AuthRepository, useValue: authRepository },
        { provide: TokenService, useValue: tokenService },
        { provide: WebsocketService, useValue: websocketService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('signIn', () => {
    const signInDto = {
      email: 'test@example.com',
      password: 'password123',
    };

    it('should perform dummy hash comparison and throw UnauthorizedException if user is not found', async () => {
      authRepository.findUserByEmail.mockResolvedValue(null);
      const compareSpy = jest
        .spyOn(service, 'comparePassword')
        .mockResolvedValue(false);

      await expect(service.signIn(signInDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.signIn(signInDto)).rejects.toThrow(
        'Invalid credentials. Please check and try again.',
      );
      expect(compareSpy).toHaveBeenCalledWith(
        signInDto.password,
        expect.stringMatching(/^\$2b\$10\$/),
      );
    });

    it('should throw UnauthorizedException if password is invalid', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        password: 'hashed-password',
        sessionVersion: 0,
      };
      authRepository.findUserByEmail.mockResolvedValue(mockUser);

      jest.spyOn(service, 'comparePassword').mockResolvedValue(false);

      await expect(service.signIn(signInDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.signIn(signInDto)).rejects.toThrow(
        'Invalid credentials. Please check and try again.',
      );
    });

    it('should return tokens on successful sign in', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        password: 'hashed-password',
        sessionVersion: 0,
      };
      const mockTokens = {
        accessToken: 'mock-access-token',
      };

      authRepository.findUserByEmail.mockResolvedValue(mockUser);
      jest.spyOn(service, 'comparePassword').mockResolvedValue(true);
      tokenService.generateAccessToken.mockResolvedValue(mockTokens);

      const result = await service.signIn(signInDto);

      expect(result).toEqual(mockTokens);
      expect(authRepository.findUserByEmail).toHaveBeenCalledWith(
        signInDto.email,
      );
      expect(service.comparePassword).toHaveBeenCalledWith(
        signInDto.password,
        mockUser.password,
      );
      expect(tokenService.generateAccessToken).toHaveBeenCalledWith(
        mockUser.id,
        mockUser.sessionVersion,
      );
    });
  });

  describe('signOut', () => {
    it('does nothing when access token is missing', async () => {
      await service.signOut(undefined);

      expect(tokenService.verifyAccessToken).not.toHaveBeenCalled();
      expect(authRepository.incrementSessionVersion).not.toHaveBeenCalled();
      expect(websocketService.disconnectUser).not.toHaveBeenCalled();
    });

    it('ignores invalid tokens without throwing', async () => {
      tokenService.verifyAccessToken.mockRejectedValue(
        new Error('invalid token'),
      );

      await expect(service.signOut('bad-token')).resolves.toBeUndefined();
      expect(authRepository.incrementSessionVersion).not.toHaveBeenCalled();
      expect(websocketService.disconnectUser).not.toHaveBeenCalled();
    });

    it('increments session version and disconnects websocket user for valid token', async () => {
      tokenService.verifyAccessToken.mockResolvedValue({
        sub: 'user-123',
        sessionVersion: 1,
      });
      authRepository.incrementSessionVersion.mockResolvedValue({ count: 1 });

      await service.signOut('valid-token');

      expect(tokenService.verifyAccessToken).toHaveBeenCalledWith(
        'valid-token',
      );
      expect(authRepository.incrementSessionVersion).toHaveBeenCalledWith(
        'user-123',
        1,
      );
      expect(websocketService.disconnectUser).toHaveBeenCalledWith('user-123');
    });

    it('does not disconnect websocket user when token sessionVersion is stale', async () => {
      tokenService.verifyAccessToken.mockResolvedValue({
        sub: 'user-123',
        sessionVersion: 0,
      });
      authRepository.incrementSessionVersion.mockResolvedValue({ count: 0 });

      await service.signOut('revoked-token');

      expect(authRepository.incrementSessionVersion).toHaveBeenCalledWith(
        'user-123',
        0,
      );
      expect(websocketService.disconnectUser).not.toHaveBeenCalled();
    });

    it('works cleanly when WebsocketService is not provided', async () => {
      const moduleWithoutWs = await Test.createTestingModule({
        providers: [
          AuthService,
          { provide: AuthRepository, useValue: authRepository },
          { provide: TokenService, useValue: tokenService },
        ],
      }).compile();
      const standaloneService = moduleWithoutWs.get<AuthService>(AuthService);
      tokenService.verifyAccessToken.mockResolvedValue({
        sub: 'user-123',
        sessionVersion: 1,
      });
      authRepository.incrementSessionVersion.mockResolvedValue({ count: 1 });

      await expect(
        standaloneService.signOut('valid-token'),
      ).resolves.toBeUndefined();
      expect(authRepository.incrementSessionVersion).toHaveBeenCalledWith(
        'user-123',
        1,
      );
    });
  });

  describe('generateTokensForUser', () => {
    it('should return tokens for specified user and session', async () => {
      const mockTokens = { accessToken: 'mock-access-token' };
      tokenService.generateAccessToken.mockResolvedValue(mockTokens);

      const result = await service.generateTokensForUser('user-123', 0);

      expect(result).toEqual(mockTokens);
      expect(tokenService.generateAccessToken).toHaveBeenCalledWith(
        'user-123',
        0,
      );
    });
  });

  describe('hashPassword', () => {
    it('should return a hashed password', async () => {
      const password = 'password123';
      const result = await service.hashPassword(password);

      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
      expect(result).not.toBe(password);
    });
  });

  describe('comparePassword', () => {
    it('should return true for matching passwords', async () => {
      const password = 'password123';
      const hash = await service.hashPassword(password);

      const result = await service.comparePassword(password, hash);
      expect(result).toBe(true);
    });

    it('should return false for non-matching passwords', async () => {
      const password = 'password123';
      const hash = await service.hashPassword(password);

      const result = await service.comparePassword('wrongpassword', hash);
      expect(result).toBe(false);
    });
  });
});
