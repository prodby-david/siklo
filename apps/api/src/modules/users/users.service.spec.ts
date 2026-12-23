import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { POLICY_VERSION } from '@siklo/shared-schemas';
import { UsersService } from './users.service';
import { UsersRepository } from './users.repository';
import { AuthService } from '../auth/auth.service';
import { WebsocketService } from '../websocket/websocket.service';

describe('UsersService', () => {
  let service: UsersService;
  let usersRepository: {
    findByEmail: jest.Mock;
    findUserById: jest.Mock;
    findUserAuthProfileById: jest.Mock;
    findUserWithPasswordById: jest.Mock;
    createUser: jest.Mock;
    updateUserProfile: jest.Mock;
    changePassword: jest.Mock;
    updatePaymentAccounts: jest.Mock;
  };
  let authService: {
    hashPassword: jest.Mock;
    comparePassword: jest.Mock;
    generateTokensForUser: jest.Mock;
  };
  let websocketService: {
    disconnectUser: jest.Mock;
  };

  beforeEach(async () => {
    usersRepository = {
      findByEmail: jest.fn(),
      findUserById: jest.fn(),
      findUserAuthProfileById: jest.fn(),
      findUserWithPasswordById: jest.fn(),
      createUser: jest.fn(),
      updateUserProfile: jest.fn(),
      changePassword: jest.fn(),
      updatePaymentAccounts: jest.fn(),
    };

    authService = {
      hashPassword: jest.fn(),
      comparePassword: jest.fn(),
      generateTokensForUser: jest.fn(),
    };

    websocketService = {
      disconnectUser: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: UsersRepository, useValue: usersRepository },
        { provide: AuthService, useValue: authService },
        { provide: WebsocketService, useValue: websocketService },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createUser', () => {
    const createUserDto = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      contactNumber: '09123456789',
      acceptedPolicies: true as const,
    };

    it('should throw ConflictException if email is already used', async () => {
      usersRepository.findByEmail.mockResolvedValue({ id: 'existing-user' });

      await expect(service.createUser(createUserDto)).rejects.toThrow(
        ConflictException,
      );
      await expect(service.createUser(createUserDto)).rejects.toThrow(
        'Email is already used.',
      );
    });

    it('should create a user with hashed password', async () => {
      usersRepository.findByEmail.mockResolvedValue(null);
      authService.hashPassword.mockResolvedValue('hashed-password');
      usersRepository.createUser.mockResolvedValue({ id: 'user-id-123' });
      authService.generateTokensForUser.mockResolvedValue({
        accessToken: 'mock-access-token',
      });

      const result = await service.createUser(createUserDto);

      expect(result).toEqual({
        message: 'Account successfully created.',
        accessToken: 'mock-access-token',
      });
      expect(usersRepository.findByEmail).toHaveBeenCalledWith(
        createUserDto.email,
      );
      expect(authService.hashPassword).toHaveBeenCalledWith(
        createUserDto.password,
      );
      expect(usersRepository.createUser).toHaveBeenCalledWith({
        name: createUserDto.name,
        email: createUserDto.email,
        password: 'hashed-password',
        contactNumber: createUserDto.contactNumber,
        termsAcceptedAt: expect.any(Date),
        privacyAcceptedAt: expect.any(Date),
        policyVersion: POLICY_VERSION,
      });
      expect(usersRepository.createUser).toHaveBeenCalledWith(
        expect.not.objectContaining({
          acceptedPolicies: expect.anything(),
        }),
      );
      expect(authService.generateTokensForUser).toHaveBeenCalledWith(
        'user-id-123',
        0,
      );
    });
  });

  describe('getCurrentUserName', () => {
    it('should return user when found', async () => {
      const mockUser = { name: 'John Doe' };
      usersRepository.findUserById.mockResolvedValue(mockUser);

      const result = await service.getCurrentUserName('user-123');

      expect(result).toEqual(mockUser);
      expect(usersRepository.findUserById).toHaveBeenCalledWith('user-123');
    });

    it('should throw NotFoundException when user is not found', async () => {
      usersRepository.findUserById.mockResolvedValue(null);

      await expect(service.getCurrentUserName('user-123')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.getCurrentUserName('user-123')).rejects.toThrow(
        'User not found.',
      );
    });
  });

  describe('updateUserProfile', () => {
    it('updates non-email profile fields without requiring password or rotating sessionVersion', async () => {
      usersRepository.findUserAuthProfileById.mockResolvedValue({
        id: 'user-1',
        email: 'jane@example.com',
        password: 'stored-hash',
        sessionVersion: 2,
      });
      usersRepository.updateUserProfile.mockResolvedValue({
        id: 'user-1',
        sessionVersion: 2,
      });

      const result = await service.updateUserProfile('user-1', {
        name: 'Jane Doe',
        email: 'jane@example.com',
        contactNumber: '09123456789',
      });

      expect(authService.comparePassword).not.toHaveBeenCalled();
      expect(usersRepository.updateUserProfile).toHaveBeenCalledWith(
        'user-1',
        {
          name: 'Jane Doe',
          email: 'jane@example.com',
          contactNumber: '09123456789',
        },
        false,
      );
      expect(websocketService.disconnectUser).not.toHaveBeenCalled();
      expect(result).toEqual({ message: 'Profile updated successfully.' });
    });

    it('rejects email change with BadRequestException when currentPassword is missing or invalid', async () => {
      usersRepository.findUserAuthProfileById.mockResolvedValue({
        id: 'user-1',
        email: 'old@example.com',
        password: 'stored-hash',
        sessionVersion: 1,
      });

      await expect(
        service.updateUserProfile('user-1', {
          name: 'Jane Doe',
          email: 'new@example.com',
          contactNumber: '09123456789',
        }),
      ).rejects.toThrow(BadRequestException);

      authService.comparePassword.mockResolvedValue(false);

      await expect(
        service.updateUserProfile('user-1', {
          name: 'Jane Doe',
          email: 'new@example.com',
          contactNumber: '09123456789',
          currentPassword: 'wrong-password',
        }),
      ).rejects.toThrow(BadRequestException);
      expect(usersRepository.updateUserProfile).not.toHaveBeenCalled();
    });

    it('verifies currentPassword, bumps sessionVersion, disconnects websockets, and returns refreshed token on email change', async () => {
      usersRepository.findUserAuthProfileById.mockResolvedValue({
        id: 'user-1',
        email: 'old@example.com',
        password: 'stored-hash',
        sessionVersion: 1,
      });
      authService.comparePassword.mockResolvedValue(true);
      usersRepository.updateUserProfile.mockResolvedValue({
        id: 'user-1',
        sessionVersion: 2,
      });
      authService.generateTokensForUser.mockResolvedValue({
        accessToken: 'refreshed-token',
      });

      const result = await service.updateUserProfile('user-1', {
        name: 'Jane Doe',
        email: 'new@example.com',
        contactNumber: '09123456789',
        currentPassword: 'valid-password',
      });

      expect(authService.comparePassword).toHaveBeenCalledWith(
        'valid-password',
        'stored-hash',
      );
      expect(usersRepository.updateUserProfile).toHaveBeenCalledWith(
        'user-1',
        {
          name: 'Jane Doe',
          email: 'new@example.com',
          contactNumber: '09123456789',
        },
        true,
      );
      expect(websocketService.disconnectUser).toHaveBeenCalledWith('user-1');
      expect(authService.generateTokensForUser).toHaveBeenCalledWith(
        'user-1',
        2,
      );
      expect(result).toEqual({
        message: 'Profile updated successfully.',
        accessToken: 'refreshed-token',
      });
    });
  });

  describe('updatePaymentAccounts', () => {
    it('updates payment accounts directly without a redundant pre-read SELECT', async () => {
      const dto = { gcashName: 'Jane', gcashNumber: '09123456789' };
      usersRepository.updatePaymentAccounts.mockResolvedValue({ id: 'user-1' });

      const result = await service.updatePaymentAccounts('user-1', dto);

      expect(usersRepository.findUserById).not.toHaveBeenCalled();
      expect(usersRepository.updatePaymentAccounts).toHaveBeenCalledWith(
        'user-1',
        dto,
      );
      expect(result).toEqual({
        message: 'Payment accounts updated successfully.',
      });
    });
  });

  describe('changeUserPassword', () => {
    const dto = {
      currentPassword: 'old-password',
      newPassword: 'new-password-1',
      confirmNewPassword: 'new-password-1',
    };

    it('throws NotFoundException when user does not exist', async () => {
      usersRepository.findUserWithPasswordById.mockResolvedValue(null);

      await expect(service.changeUserPassword('user-1', dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws UnauthorizedException when current password does not match', async () => {
      usersRepository.findUserWithPasswordById.mockResolvedValue({
        id: 'user-1',
        password: 'stored-hash',
      });
      authService.comparePassword.mockResolvedValue(false);

      await expect(service.changeUserPassword('user-1', dto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(usersRepository.changePassword).not.toHaveBeenCalled();
    });

    it('hashes password, updates sessionVersion, and disconnects websockets', async () => {
      usersRepository.findUserWithPasswordById.mockResolvedValue({
        id: 'user-1',
        password: 'stored-hash',
      });
      authService.comparePassword.mockResolvedValue(true);
      authService.hashPassword.mockResolvedValue('new-hash');
      usersRepository.changePassword.mockResolvedValue({ id: 'user-1' });

      const result = await service.changeUserPassword('user-1', dto);

      expect(authService.hashPassword).toHaveBeenCalledWith(dto.newPassword);
      expect(usersRepository.changePassword).toHaveBeenCalledWith(
        'user-1',
        'new-hash',
      );
      expect(websocketService.disconnectUser).toHaveBeenCalledWith('user-1');
      expect(result).toEqual({ message: 'Password changed successfully.' });
    });
  });

  describe('getUserByEmail', () => {
    it('returns user when found', async () => {
      const found = { id: 'user-1', email: 'a@b.com', name: 'A' };
      usersRepository.findByEmail.mockResolvedValue(found);

      await expect(service.getUserByEmail('a@b.com')).resolves.toEqual(found);
    });

    it('throws NotFoundException when email does not exist', async () => {
      usersRepository.findByEmail.mockResolvedValue(null);

      await expect(service.getUserByEmail('missing@b.com')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
