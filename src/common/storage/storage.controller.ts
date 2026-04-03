import {
  Controller,
  Get,
  Param,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { StorageService } from './storage.service';

@ApiTags('System - Storage')
@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('upload')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiOperation({ summary: 'Upload a file to the system storage' })
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    const fileName = `${Date.now()}-${file.originalname}`;
    await this.storageService.uploadFile(fileName, file.buffer, file.mimetype);
    return { fileName };
  }

  @Get('url/:fileName')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a temporary or local URL for a stored file' })
  async getFileUrl(@Param('fileName') fileName: string) {
    const url = await this.storageService.getFileUrl(fileName);
    return { url };
  }

  @Get('download')
  @ApiQuery({ name: 'fileName', required: true })
  @ApiOperation({ summary: 'Download or preview a stored file' })
  async downloadFile(@Query('fileName') fileName: string, @Res() res: Response) {
    const target = await this.storageService.getDownloadTarget(fileName);

    if (target.mode === 'redirect') {
      return res.redirect(target.url);
    }

    return res.sendFile(target.absolutePath);
  }
}
