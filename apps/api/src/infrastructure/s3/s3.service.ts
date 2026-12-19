import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class S3Service {
  private s3Client: S3Client | null = null;
  private bucketName: string | null = null;

  constructor(private readonly configService: ConfigService) {}

  private getClient(): { client: S3Client; bucket: string } {
    if (this.s3Client && this.bucketName) {
      return { client: this.s3Client, bucket: this.bucketName };
    }

    const region = this.configService.get<string>('AWS_REGION');
    const bucket = this.configService.get<string>('AWS_S3_BUCKET');
    const accessKeyId = this.configService.get<string>('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>(
      'AWS_SECRET_ACCESS_KEY',
    );

    if (!region || !bucket || !accessKeyId || !secretAccessKey) {
      throw new ServiceUnavailableException(
        'S3 storage is not configured. Missing AWS credentials or bucket configuration.',
      );
    }

    this.bucketName = bucket;
    this.s3Client = new S3Client({
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });

    return { client: this.s3Client, bucket: this.bucketName };
  }

  async generateUploadUrl(
    key: string,
    contentType: string,
    contentLength: number,
  ): Promise<string> {
    const { client, bucket } = this.getClient();
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
      ContentLength: contentLength,
    });

    return getSignedUrl(client, command, {
      expiresIn: 300,
    });
  }

  async headObject(key: string) {
    const { client, bucket } = this.getClient();
    const command = new HeadObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    return client.send(command);
  }

  async generateDownloadUrl(key: string): Promise<string> {
    const { client, bucket } = this.getClient();
    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    return getSignedUrl(client, command, {
      expiresIn: 300,
    });
  }

  async deleteObject(key: string): Promise<void> {
    const { client, bucket } = this.getClient();
    const command = new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    await client.send(command);
  }
}
