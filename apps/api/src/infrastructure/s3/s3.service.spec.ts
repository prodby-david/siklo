const mockGetSignedUrl = jest.fn();
const mockSend = jest.fn();
const mockPutObjectCommand = jest.fn();

jest.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: (...args: unknown[]) => mockGetSignedUrl(...args),
}));

jest.mock('@aws-sdk/client-s3', () => ({
  S3Client: jest.fn().mockImplementation(() => ({ send: mockSend })),
  PutObjectCommand: jest
    .fn()
    .mockImplementation((input: unknown) => mockPutObjectCommand(input)),
  HeadObjectCommand: jest.fn(),
  GetObjectCommand: jest.fn(),
  DeleteObjectCommand: jest.fn(),
}));

import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Service } from './s3.service';

describe('S3Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('constructs cleanly without AWS credentials and throws ServiceUnavailableException only on use', async () => {
    const configService = {
      get: jest.fn().mockReturnValue(undefined),
    } as unknown as ConfigService;

    const service = new S3Service(configService);

    expect(service).toBeDefined();
    await expect(
      service.generateUploadUrl('key.png', 'image/png', 1024),
    ).rejects.toThrow(ServiceUnavailableException);
  });

  it('passes ContentLength to PutObjectCommand when configured', async () => {
    const values: Record<string, string> = {
      AWS_REGION: 'ap-southeast-1',
      AWS_S3_BUCKET: 'siklo-uploads',
      AWS_ACCESS_KEY_ID: 'access-key',
      AWS_SECRET_ACCESS_KEY: 'secret-key',
    };
    const configService = {
      get: jest.fn((key: string) => values[key]),
    } as unknown as ConfigService;
    mockGetSignedUrl.mockResolvedValue('https://signed.example/put');

    const service = new S3Service(configService);
    const url = await service.generateUploadUrl('key.png', 'image/png', 2048);

    expect(url).toBe('https://signed.example/put');
    expect(mockPutObjectCommand).toHaveBeenCalledWith({
      Bucket: 'siklo-uploads',
      Key: 'key.png',
      ContentType: 'image/png',
      ContentLength: 2048,
    });
  });
});
