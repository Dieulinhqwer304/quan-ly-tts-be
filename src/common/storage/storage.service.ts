import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import * as streamifier from 'streamifier';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StorageService {
  constructor(private configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get('CLOUDINARY_CLOUD_NAME'),
      api_key: this.configService.get('CLOUDINARY_API_KEY'),
      api_secret: this.configService.get('CLOUDINARY_API_SECRET'),
    });
  }

  async uploadFile(fileOrName: Express.Multer.File | string, buffer?: Buffer, mimeType?: string): Promise<string> {
    let fileBuffer: Buffer;
    let fileName = 'file'; 

    if (typeof fileOrName === 'string') {
      if (!buffer) {
        throw new Error('Buffer is required when using fileName');
      }
      fileBuffer = buffer;
      fileName = fileOrName.replace(/\.[^/.]+$/, ''); 
    } else {
      fileBuffer = fileOrName.buffer;

      fileName = fileOrName.originalname.replace(/\.[^/.]+$/, '');
    }

    const ext = typeof fileOrName === 'string' ? fileOrName.split('.').pop() : fileOrName.originalname.split('.').pop();

    return new Promise((resolve, reject) => {
      const timestamp = Date.now();
      const stream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'auto',
          folder: 'cvs',

          public_id: `${fileName}-${timestamp}`,
          format: ext,
          access_mode: 'public',
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result!.secure_url);
        },
      );

      streamifier.createReadStream(fileBuffer).pipe(stream);
    });
  }

  async getFileUrl(url: string): Promise<string> {
    return url; 
  }

  async deleteFile(publicUrl: string) {
    try {
      const parts = publicUrl.split('/');
      const fileName = parts.pop()?.split('.')[0];

      if (!fileName) return;

      await cloudinary.uploader.destroy(`cvs/${fileName}`, {
        resource_type: 'raw',
      });
    } catch (error) {
      console.warn('Delete file failed:', error);
    }
  }
}
