import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '@/database/prisma.service';
import { S3Service } from '@/infrastructure/s3/s3.service';
import { UploadsService } from './uploads.service';

const JPEG_BYTES = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const PNG_BYTES = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);
const WEBP_BYTES = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);

describe('UploadsService', () => {
  let service: UploadsService;
  let prisma: {
    round: { findUnique: jest.Mock };
    payment: { findUnique: jest.Mock };
  };
  let s3Service: {
    generateUploadUrl: jest.Mock;
    headObject: jest.Mock;
    readObjectHeaderBytes: jest.Mock;
    deleteObjectSafely: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      round: { findUnique: jest.fn() },
      payment: { findUnique: jest.fn() },
    };
    s3Service = {
      generateUploadUrl: jest
        .fn()
        .mockResolvedValue('https://signed.example/put'),
      headObject: jest.fn(),
      readObjectHeaderBytes: jest.fn(),
      deleteObjectSafely: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UploadsService,
        { provide: PrismaService, useValue: prisma },
        { provide: S3Service, useValue: s3Service },
      ],
    }).compile();

    service = module.get(UploadsService);
  });

  describe('createPresignedUpload', () => {
    it('mints avatar key as users/{userId}/avatar/{uuid}.{ext}', async () => {
      const result = await service.createPresignedUpload(
        {
          category: 'avatar',
          contentType: 'image/jpeg',
          contentLength: 120_000,
        },
        'user-1',
      );

      expect(result.uploadUrl).toBe('https://signed.example/put');
      expect(result.key).toMatch(/^users\/user-1\/avatar\/[0-9a-f-]{36}\.jpg$/);
      expect(s3Service.generateUploadUrl).toHaveBeenCalledWith(
        result.key,
        'image/jpeg',
        120_000,
      );
    });

    it('enforces group membership for payment-proof and uses groups/{userId}/payment-proof/{uuid}.{ext}', async () => {
      prisma.round.findUnique.mockResolvedValueOnce({
        group: { organizerId: 'org-1', memberships: [] },
      });

      await expect(
        service.createPresignedUpload(
          {
            category: 'payment-proof',
            contentType: 'image/png',
            contentLength: 200_000,
            roundId: '11111111-1111-4111-8111-111111111111',
          },
          'outsider-1',
        ),
      ).rejects.toThrow(ForbiddenException);

      prisma.round.findUnique.mockResolvedValueOnce({
        group: { organizerId: 'org-1', memberships: [{ id: 'm-1' }] },
      });

      const result = await service.createPresignedUpload(
        {
          category: 'payment-proof',
          contentType: 'image/png',
          contentLength: 200_000,
          roundId: '11111111-1111-4111-8111-111111111111',
        },
        'member-1',
      );

      expect(result.key).toMatch(
        /^groups\/member-1\/payment-proof\/[0-9a-f-]{36}\.png$/,
      );
    });

    it('enforces organizer ownership for rejection-proof and disbursement-proof', async () => {
      prisma.payment.findUnique.mockResolvedValueOnce(null);
      await expect(
        service.createPresignedUpload(
          {
            category: 'rejection-proof',
            contentType: 'image/webp',
            contentLength: 50_000,
            paymentId: '22222222-2222-4222-8222-222222222222',
          },
          'org-1',
        ),
      ).rejects.toThrow(NotFoundException);

      prisma.payment.findUnique.mockResolvedValueOnce({
        group: { organizerId: 'org-1' },
      });
      await expect(
        service.createPresignedUpload(
          {
            category: 'rejection-proof',
            contentType: 'image/webp',
            contentLength: 50_000,
            paymentId: '22222222-2222-4222-8222-222222222222',
          },
          'member-2',
        ),
      ).rejects.toThrow(ForbiddenException);

      prisma.round.findUnique.mockResolvedValueOnce({
        group: { organizerId: 'org-1', memberships: [{ id: 'm-1' }] },
      });
      const result = await service.createPresignedUpload(
        {
          category: 'disbursement-proof',
          contentType: 'image/webp',
          contentLength: 50_000,
          roundId: '11111111-1111-4111-8111-111111111111',
        },
        'org-1',
      );
      expect(result.key).toMatch(
        /^groups\/org-1\/disbursement-proof\/[0-9a-f-]{36}\.webp$/,
      );
    });
  });

  describe('validateUploadedImage', () => {
    const validAvatarKey =
      'users/user-1/avatar/11111111-1111-4111-8111-111111111111.jpg';

    it('rejects keys outside the expected user/category prefix', async () => {
      await expect(
        service.validateUploadedImage(
          'users/other-user/avatar/11111111-1111-4111-8111-111111111111.jpg',
          'user-1',
          'avatar',
        ),
      ).rejects.toThrow(ForbiddenException);
      expect(s3Service.headObject).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when object is missing on S3', async () => {
      s3Service.headObject.mockRejectedValueOnce(new Error('NotFound'));

      await expect(
        service.validateUploadedImage(validAvatarKey, 'user-1', 'avatar'),
      ).rejects.toThrow(BadRequestException);
      expect(s3Service.deleteObjectSafely).not.toHaveBeenCalled();
    });

    it('deletes and rejects objects exceeding size cap or with disallowed MIME', async () => {
      s3Service.headObject.mockResolvedValueOnce({
        ContentType: 'image/svg+xml',
        ContentLength: 500,
      });

      await expect(
        service.validateUploadedImage(validAvatarKey, 'user-1', 'avatar'),
      ).rejects.toThrow(BadRequestException);
      expect(s3Service.deleteObjectSafely).toHaveBeenCalledWith(validAvatarKey);

      s3Service.headObject.mockResolvedValueOnce({
        ContentType: 'image/jpeg',
        ContentLength: 2_500_000,
      });

      await expect(
        service.validateUploadedImage(validAvatarKey, 'user-1', 'avatar'),
      ).rejects.toThrow(BadRequestException);
      expect(s3Service.deleteObjectSafely).toHaveBeenCalledTimes(2);
    });

    it('deletes and rejects objects whose magic bytes do not match declared MIME', async () => {
      s3Service.headObject.mockResolvedValueOnce({
        ContentType: 'image/png',
        ContentLength: 1024,
      });
      s3Service.readObjectHeaderBytes.mockResolvedValueOnce(
        new Uint8Array([0x3c, 0x73, 0x76, 0x67]),
      );

      await expect(
        service.validateUploadedImage(validAvatarKey, 'user-1', 'avatar'),
      ).rejects.toThrow(BadRequestException);
      expect(s3Service.deleteObjectSafely).toHaveBeenCalledWith(validAvatarKey);
    });

    it('accepts valid JPEG, PNG, and WebP objects on S3', async () => {
      for (const [mime, bytes] of [
        ['image/jpeg', JPEG_BYTES],
        ['image/png', PNG_BYTES],
        ['image/webp', WEBP_BYTES],
      ] as const) {
        s3Service.headObject.mockResolvedValueOnce({
          ContentType: mime,
          ContentLength: 4096,
        });
        s3Service.readObjectHeaderBytes.mockResolvedValueOnce(bytes);

        await expect(
          service.validateUploadedImage(validAvatarKey, 'user-1', 'avatar'),
        ).resolves.toBeUndefined();
      }
      expect(s3Service.deleteObjectSafely).not.toHaveBeenCalled();
    });
  });
});
