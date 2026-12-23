import {
  BadRequestException,
  Injectable,
  ConflictException,
  NotFoundException,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { AuthService } from '../auth/auth.service';
import { WebsocketService } from '../websocket/websocket.service';
import { S3Service } from '@/infrastructure/s3/s3.service';
import { UploadsService } from '../uploads/uploads.service';
import {
  POLICY_VERSION,
  type CreateUserDTO,
  type ChangePasswordDTO,
  type UserProfileSettingDTO,
  type PaymentAccountDetailsDTO,
} from '@siklo/shared-schemas';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly authService: AuthService,
    private readonly s3Service: S3Service,
    private readonly uploadsService: UploadsService,
    @Optional() private readonly websocketService?: WebsocketService,
  ) {}

  private async getExistingUserWithPassword(userId: string) {
    const user = await this.usersRepository.findUserWithPasswordById(userId);

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    return user;
  }

  async createUser(user: CreateUserDTO) {
    const emailIsUsed = await this.usersRepository.findByEmail(user.email);

    if (emailIsUsed) {
      throw new ConflictException('Email is already used.');
    }

    const { acceptedPolicies, ...userData } = user;
    void acceptedPolicies;

    const hashedPassword = await this.authService.hashPassword(
      userData.password,
    );
    const consentTimestamp = new Date();

    const createdUser = await this.usersRepository.createUser({
      ...userData,
      password: hashedPassword,
      termsAcceptedAt: consentTimestamp,
      privacyAcceptedAt: consentTimestamp,
      policyVersion: POLICY_VERSION,
    });

    const tokens = await this.authService.generateTokensForUser(
      createdUser.id,
      0,
    );

    return {
      message: 'Account successfully created.',
      accessToken: tokens.accessToken,
    };
  }

  async getCurrentUserName(userId: string) {
    const user = await this.usersRepository.findUserById(userId);

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    return {
      ...user,
      avatarUrl: await this.s3Service.signOptionalKey(user.avatarUrl),
    };
  }

  async updateUserProfile(id: string, dto: UserProfileSettingDTO) {
    const existingUser = await this.usersRepository.findUserAuthProfileById(id);

    if (!existingUser) {
      throw new NotFoundException('User not found.');
    }

    const { currentPassword, ...profileData } = dto;
    const isEmailChanged = profileData.email !== existingUser.email;

    if (isEmailChanged) {
      if (!currentPassword) {
        throw new BadRequestException(
          'Current password is required to change your email address.',
        );
      }

      const isCurrentPasswordValid = await this.authService.comparePassword(
        currentPassword,
        existingUser.password,
      );

      if (!isCurrentPasswordValid) {
        throw new BadRequestException('Invalid current password.');
      }
    }

    const normalizedAvatarUrl =
      profileData.avatarUrl === '' ? null : profileData.avatarUrl;

    await this.uploadsService.validateUploadedImage(
      normalizedAvatarUrl,
      id,
      'avatar',
    );

    const updated = await this.usersRepository.updateUserProfile(
      id,
      {
        ...profileData,
        ...(normalizedAvatarUrl !== undefined
          ? { avatarUrl: normalizedAvatarUrl }
          : {}),
      },
      isEmailChanged,
    );

    if (
      normalizedAvatarUrl !== undefined &&
      existingUser.avatarUrl &&
      existingUser.avatarUrl !== normalizedAvatarUrl
    ) {
      await this.s3Service.deleteObjectSafely(existingUser.avatarUrl);
    }

    if (isEmailChanged) {
      await this.websocketService?.disconnectUser(id);
      const tokens = await this.authService.generateTokensForUser(
        id,
        updated.sessionVersion,
      );

      return {
        message: 'Profile updated successfully.',
        accessToken: tokens.accessToken,
      };
    }

    return {
      message: 'Profile updated successfully.',
    };
  }

  async changeUserPassword(id: string, dto: ChangePasswordDTO) {
    const user = await this.getExistingUserWithPassword(id);

    const isCurrentPasswordValid = await this.authService.comparePassword(
      dto.currentPassword,
      user.password,
    );

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Invalid current password.');
    }

    const hashedPassword = await this.authService.hashPassword(dto.newPassword);

    await this.usersRepository.changePassword(id, hashedPassword);
    await this.websocketService?.disconnectUser(id);

    return {
      message: 'Password changed successfully.',
    };
  }

  async updatePaymentAccounts(id: string, dto: PaymentAccountDetailsDTO) {
    await this.usersRepository.updatePaymentAccounts(id, dto);

    return {
      message: 'Payment accounts updated successfully.',
    };
  }

  async getUserByEmail(email: string) {
    const user = await this.usersRepository.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User with this email does not exist.');
    }
    return user;
  }
}
