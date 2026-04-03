import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import * as Minio from 'minio';

@Injectable()
export class StorageService implements OnModuleInit {
  private readonly logger = new Logger(StorageService.name);
  private minioClient?: Minio.Client;
  private readonly bucketName: string;
  private readonly localRoot: string;
  private readonly appBaseUrl: string;
  private readonly storageDriver: 'local' | 'minio';

  constructor(private readonly configService: ConfigService) {
    this.storageDriver =
      (this.configService.get<string>('storage.driver') || 'local').toLowerCase() === 'minio' ? 'minio' : 'local';
    this.bucketName = this.configService.get<string>('minio.bucket') || 'tts-learning';
    this.localRoot = path.resolve(process.cwd(), this.configService.get<string>('storage.localRoot') || 'uploads');
    this.appBaseUrl = String(this.configService.get<string>('app.baseUrl') || 'http://localhost:3000').replace(
      /\/+$/,
      '',
    );

    if (this.storageDriver === 'minio') {
      this.minioClient = new Minio.Client({
        endPoint: this.configService.get<string>('minio.endpoint') || 'localhost',
        port: this.configService.get<number>('minio.port') || 9000,
        useSSL: this.configService.get<boolean>('minio.useSSL') || false,
        accessKey: this.configService.get<string>('minio.accessKey') || 'minioadmin',
        secretKey: this.configService.get<string>('minio.secretKey') || 'minioadmin',
      });
    }
  }

  async onModuleInit() {
    if (this.storageDriver === 'local') {
      await fs.mkdir(this.localRoot, { recursive: true });
      this.logger.log(`Local storage ready at "${this.localRoot}".`);
      return;
    }

    const minioClient = this.getMinioClient();
    const bucketExists = await minioClient.bucketExists(this.bucketName);

    if (!bucketExists) {
      await minioClient.makeBucket(this.bucketName, 'us-east-1');
      this.logger.log(`Bucket "${this.bucketName}" created successfully.`);
      return;
    }

    this.logger.log(`Bucket "${this.bucketName}" already exists.`);
  }

  private getMinioClient(): Minio.Client {
    if (!this.minioClient) {
      throw new InternalServerErrorException('MinIO client is not configured');
    }

    return this.minioClient;
  }

  private resolveLocalFilePath(fileName: string): string {
    const normalizedFileName = fileName.replace(/\\/g, '/').replace(/^\/+/, '');

    if (!normalizedFileName || normalizedFileName.includes('\0')) {
      throw new BadRequestException('Invalid file name');
    }

    const absolutePath = path.resolve(this.localRoot, normalizedFileName);
    const localRootWithSeparator = this.localRoot.endsWith(path.sep) ? this.localRoot : `${this.localRoot}${path.sep}`;

    if (absolutePath !== this.localRoot && !absolutePath.startsWith(localRootWithSeparator)) {
      throw new BadRequestException('Invalid file path');
    }

    return absolutePath;
  }

  async uploadFile(fileName: string, file: Buffer, mimeType: string) {
    if (this.storageDriver === 'local') {
      const absolutePath = this.resolveLocalFilePath(fileName);

      await fs.mkdir(path.dirname(absolutePath), { recursive: true });
      await fs.writeFile(absolutePath, file);
      return fileName;
    }

    const metaData = {
      'Content-Type': mimeType,
    };
    await this.getMinioClient().putObject(this.bucketName, fileName, file, file.length, metaData);
    return fileName;
  }

  async getFileUrl(fileName: string) {
    if (this.storageDriver === 'local') {
      return `${this.appBaseUrl}/storage/download?fileName=${encodeURIComponent(fileName)}`;
    }

    return this.getMinioClient().presignedGetObject(this.bucketName, fileName, 24 * 60 * 60);
  }

  async resolveFileUrl(fileName?: string | null): Promise<string | null | undefined> {
    if (!fileName) {
      return fileName;
    }

    if (/^https?:\/\//i.test(fileName)) {
      return fileName;
    }

    return this.getFileUrl(fileName);
  }

  async getDownloadTarget(fileName: string): Promise<{ mode: 'local'; absolutePath: string } | { mode: 'redirect'; url: string }> {
    if (this.storageDriver !== 'local') {
      return {
        mode: 'redirect',
        url: await this.getFileUrl(fileName),
      };
    }

    const absolutePath = this.resolveLocalFilePath(fileName);

    try {
      await fs.access(absolutePath);
    } catch {
      throw new NotFoundException('File not found');
    }

    return {
      mode: 'local',
      absolutePath,
    };
  }

  async deleteFile(fileName: string) {
    if (this.storageDriver === 'local') {
      const absolutePath = this.resolveLocalFilePath(fileName);

      try {
        await fs.unlink(absolutePath);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
          throw error;
        }
      }

      return;
    }

    await this.getMinioClient().removeObject(this.bucketName, fileName);
  }
}
