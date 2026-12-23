import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
  createPresignedUploadSchema,
  type CreatePresignedUploadDTO,
} from '@siklo/shared-schemas';
import { CurrentUser } from '@/commons/decorators/current-user.decorator';
import { RateLimitPolicy } from '@/commons/decorators/rate-limit.decorator';
import { JwtAuthGuard } from '@/commons/guards/jwt-auth.guard';
import { RateLimitGuard } from '@/commons/guards/rate-limit.guard';
import { ZodValidationPipe } from '@/commons/pipes/zod-validation.pipe';
import { UploadsService } from './uploads.service';

@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('presign')
  @UseGuards(JwtAuthGuard, RateLimitGuard)
  @RateLimitPolicy('upload-write')
  createPresignedUpload(
    @Body(new ZodValidationPipe(createPresignedUploadSchema))
    body: CreatePresignedUploadDTO,
    @CurrentUser('sub') userId: string,
  ) {
    return this.uploadsService.createPresignedUpload(body, userId);
  }
}
