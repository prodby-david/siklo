import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MIME_TO_EXT,
  UPLOAD_CATEGORY_RESOURCE,
  UPLOAD_MAX_BYTES,
  type AllowedImageMimeType,
  type CreatePresignedUploadDTO,
  type UploadCategory,
} from '@siklo/shared-schemas';
import { PrismaService } from '@/database/prisma.service';
import { S3Service } from '@/infrastructure/s3/s3.service';

const ALLOWED_MIME_SET = new Set<string>(ALLOWED_IMAGE_MIME_TYPES);
const HEADER_BYTE_COUNT = 12;

function hasMatchingImageMagicBytes(
  mimeType: AllowedImageMimeType,
  bytes: Uint8Array,
): boolean {
  if (mimeType === 'image/jpeg') {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (mimeType === 'image/png') {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  return (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
}

@Injectable()
export class UploadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly s3Service: S3Service,
  ) {}

  buildKeyPrefix(userId: string, category: UploadCategory): string {
    const resource = UPLOAD_CATEGORY_RESOURCE[category];
    return `${resource}/${userId}/${category}/`;
  }

  async createPresignedUpload(dto: CreatePresignedUploadDTO, userId: string) {
    await this.assertUploadAuthorization(dto, userId);

    const ext = MIME_TO_EXT[dto.contentType];
    const key = `${this.buildKeyPrefix(userId, dto.category)}${randomUUID()}.${ext}`;
    const uploadUrl = await this.s3Service.generateUploadUrl(
      key,
      dto.contentType,
      dto.contentLength,
    );

    return { uploadUrl, key };
  }

  async validateUploadedImage(
    key: string | null | undefined,
    userId: string,
    category: UploadCategory,
  ): Promise<void> {
    if (!key) {
      return;
    }

    const expectedPrefix = this.buildKeyPrefix(userId, category);
    if (!key.startsWith(expectedPrefix)) {
      throw new ForbiddenException('Uploaded image does not match this action');
    }

    let head: { ContentType?: string; ContentLength?: number };
    try {
      head = await this.s3Service.headObject(key);
    } catch {
      throw new BadRequestException(
        'Uploaded image was not found. Please upload it again.',
      );
    }

    const contentType = (head.ContentType ?? '')
      .split(';')[0]
      .trim()
      .toLowerCase();
    const contentLength = head.ContentLength ?? 0;
    const maxBytes = UPLOAD_MAX_BYTES[category];

    if (!ALLOWED_MIME_SET.has(contentType)) {
      await this.s3Service.deleteObjectSafely(key);
      throw new BadRequestException('Uploaded file must be JPEG, PNG, or WebP');
    }

    if (contentLength <= 0 || contentLength > maxBytes) {
      await this.s3Service.deleteObjectSafely(key);
      throw new BadRequestException('Uploaded image exceeds allowed file size');
    }

    let headerBytes: Uint8Array;
    try {
      headerBytes = await this.s3Service.readObjectHeaderBytes(
        key,
        HEADER_BYTE_COUNT,
      );
    } catch {
      throw new BadRequestException(
        'Unable to verify uploaded image. Please upload it again.',
      );
    }

    if (
      !hasMatchingImageMagicBytes(
        contentType as AllowedImageMimeType,
        headerBytes,
      )
    ) {
      await this.s3Service.deleteObjectSafely(key);
      throw new BadRequestException(
        'Uploaded file content does not match an allowed image format',
      );
    }
  }

  private async assertUploadAuthorization(
    dto: CreatePresignedUploadDTO,
    userId: string,
  ): Promise<void> {
    if (dto.category === 'avatar') {
      return;
    }

    if (dto.category === 'rejection-proof') {
      const payment = await this.prisma.payment.findUnique({
        where: { id: dto.paymentId },
        select: { group: { select: { organizerId: true } } },
      });
      if (!payment) {
        throw new NotFoundException('Payment record not found');
      }
      if (payment.group.organizerId !== userId) {
        throw new ForbiddenException(
          'Only the organizer can upload this proof',
        );
      }
      return;
    }

    const round = await this.prisma.round.findUnique({
      where: { id: dto.roundId },
      select: {
        group: {
          select: {
            organizerId: true,
            memberships: { where: { userId }, select: { id: true } },
          },
        },
      },
    });
    if (!round) {
      throw new NotFoundException('Round not found');
    }

    if (dto.category === 'disbursement-proof') {
      if (round.group.organizerId !== userId) {
        throw new ForbiddenException(
          'Only the organizer can upload this proof',
        );
      }
      return;
    }

    if (round.group.memberships.length === 0) {
      throw new ForbiddenException('You are not a member of this group');
    }
  }
}
