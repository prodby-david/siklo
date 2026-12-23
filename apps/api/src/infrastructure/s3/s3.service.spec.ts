const mockGetSignedUrl = jest.fn();
const mockSend = jest.fn();
const mockS3Client = jest.fn().mockImplementation(() => ({ send: mockSend }));
const mockPutObjectCommand = jest.fn((input: unknown) => ({ input }));
const mockGetObjectCommand = jest.fn((input: unknown) => ({ input }));
const mockDeleteObjectCommand = jest.fn((input: unknown) => ({ input }));

jest.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: (...args: unknown[]) => mockGetSignedUrl(...args),
}));

jest.mock('@aws-sdk/client-s3', () => ({
  S3Client: jest
    .fn()
    .mockImplementation((...args: unknown[]) => mockS3Client(...args)),
  PutObjectCommand: jest
    .fn()
    .mockImplementation((input: unknown) => mockPutObjectCommand(input)),
  HeadObjectCommand: jest.fn(),
  GetObjectCommand: jest
    .fn()
    .mockImplementation((input: unknown) => mockGetObjectCommand(input)),
  DeleteObjectCommand: jest
    .fn()
    .mockImplementation((input: unknown) => mockDeleteObjectCommand(input)),
}));

import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Service } from './s3.service';

describe('S3Service', () => {
  const configuredValues: Record<string, string> = {
    AWS_REGION: 'ap-southeast-1',
    AWS_S3_BUCKET: 'siklo-uploads',
    AWS_ACCESS_KEY_ID: 'access-key',
    AWS_SECRET_ACCESS_KEY: 'secret-key',
  };

  function createConfiguredService() {
    const configService = {
      get: jest.fn((key: string) => configuredValues[key]),
    } as unknown as ConfigService;
    return new S3Service(configService);
  }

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

  it('passes WHEN_REQUIRED checksum calculation and ContentLength when generating upload URLs', async () => {
    mockGetSignedUrl.mockResolvedValue('https://signed.example/put');

    const service = createConfiguredService();
    const url = await service.generateUploadUrl('key.png', 'image/png', 2048);

    expect(url).toBe('https://signed.example/put');
    expect(mockS3Client).toHaveBeenCalledWith({
      region: 'ap-southeast-1',
      requestChecksumCalculation: 'WHEN_REQUIRED',
      credentials: {
        accessKeyId: 'access-key',
        secretAccessKey: 'secret-key',
      },
    });
    expect(mockPutObjectCommand).toHaveBeenCalledWith({
      Bucket: 'siklo-uploads',
      Key: 'key.png',
      ContentType: 'image/png',
      ContentLength: 2048,
    });
  });

  it('reads header bytes using an explicit byte range', async () => {
    const expected = new Uint8Array([0xff, 0xd8, 0xff]);
    mockSend.mockResolvedValue({
      Body: {
        transformToByteArray: jest.fn().mockResolvedValue(expected),
      },
    });

    const service = createConfiguredService();
    const bytes = await service.readObjectHeaderBytes(
      'users/u1/avatar/a.jpg',
      12,
    );

    expect(bytes).toEqual(expected);
    expect(mockGetObjectCommand).toHaveBeenCalledWith({
      Bucket: 'siklo-uploads',
      Key: 'users/u1/avatar/a.jpg',
      Range: 'bytes=0-11',
    });
  });

  it('returns null for empty keys and signs non-empty keys via signOptionalKey', async () => {
    mockGetSignedUrl.mockResolvedValue('https://signed.example/get');

    const service = createConfiguredService();

    expect(await service.signOptionalKey(null)).toBeNull();
    expect(await service.signOptionalKey(undefined)).toBeNull();
    expect(await service.signOptionalKey('users/u1/avatar/a.jpg')).toBe(
      'https://signed.example/get',
    );
  });

  it('deletes objects and logs a warning without throwing when deleteObjectSafely fails', async () => {
    mockSend.mockRejectedValueOnce(new Error('AccessDenied'));

    const service = createConfiguredService();

    await expect(service.deleteObjectSafely(null)).resolves.toBeUndefined();
    expect(mockSend).not.toHaveBeenCalled();

    await expect(
      service.deleteObjectSafely('users/u1/avatar/old.jpg'),
    ).resolves.toBeUndefined();
    expect(mockDeleteObjectCommand).toHaveBeenCalledWith({
      Bucket: 'siklo-uploads',
      Key: 'users/u1/avatar/old.jpg',
    });
  });
});
