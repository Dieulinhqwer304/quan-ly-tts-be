import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
  Patch,
  Logger,
  UploadedFile,
  UseInterceptors,
  ParseFilePipeBuilder,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody, ApiConsumes } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { StorageService } from '../../common/storage/storage.service';
import { AVATAR_ALLOWED_MIME_PATTERN, AVATAR_MAX_SIZE_IN_BYTES, buildAvatarFileName } from './avatar-file.util';
const REQUIRED_AVATAR_FILE_PIPE = new ParseFilePipeBuilder()
  .addFileTypeValidator({ fileType: AVATAR_ALLOWED_MIME_PATTERN })
  .addMaxSizeValidator({ maxSize: AVATAR_MAX_SIZE_IN_BYTES })
  .build({
    fileIsRequired: true,
    errorHttpStatusCode: 422,
  });

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
    private readonly storageService: StorageService,
  ) {}

  private async mapUserAvatarUrl<T extends { avatarUrl?: string | null }>(user: T): Promise<T> {
    if (!user.avatarUrl || user.avatarUrl.startsWith('http')) {
      return user;
    }

    return {
      ...user,
      avatarUrl: await this.storageService.getFileUrl(user.avatarUrl),
    };
  }

  @Post('register')
  @ApiOperation({ summary: 'Đăng ký tài khoản mới (Mặc định Role: candidate)' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Đăng nhập hệ thống' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lấy thông tin profile người dùng hiện tại' })
  async getProfile(@Request() req: any) {
    const user = await this.usersService.findOne(req.user.id);
    return this.mapUserAvatarUrl(user);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cap nhat thong tin ca nhan cua user hien tai' })
  async updateProfile(@Request() req: any, @Body() dto: UpdateProfileDto) {
    const updatedUser = await this.usersService.updateProfile(req.user.id, dto);
    return this.mapUserAvatarUrl(updatedUser);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('profile/avatar')
  @UseInterceptors(FileInterceptor('avatar'))
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['avatar'],
      properties: {
        avatar: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiOperation({ summary: 'Tai avatar tu may len va cap nhat cho user hien tai' })
  async updateProfileAvatar(
    @Request() req: any,
    @UploadedFile(REQUIRED_AVATAR_FILE_PIPE)
    file: Express.Multer.File,
  ) {
    const currentUser = await this.usersService.findOne(req.user.id);
    const oldAvatarUrl = currentUser.avatarUrl;
    const fileName = buildAvatarFileName(currentUser, file);

    await this.storageService.uploadFile(fileName, file.buffer, file.mimetype);

    const updatedUser = await this.usersService.updateProfile(req.user.id, {
      avatarUrl: fileName,
    });

    if (oldAvatarUrl && !oldAvatarUrl.startsWith('http') && oldAvatarUrl !== fileName) {
      try {
        await this.storageService.deleteFile(oldAvatarUrl);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        this.logger.warn(`Failed to remove old avatar file ${oldAvatarUrl}: ${message}`);
      }
    }

    return this.mapUserAvatarUrl(updatedUser);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('change-password')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Đổi mật khẩu tài khoản hiện tại' })
  async changePassword(@Request() req: any, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(req.user.id, dto);
  }
}
