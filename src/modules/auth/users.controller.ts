import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateUserDto } from './dto/create-user.dto';
import { StorageService } from '../../common/storage/storage.service';

@ApiTags('System - Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(
    private readonly service: UsersService,
    private readonly storageService: StorageService,
  ) {}

  private async mapUserAvatarUrl<T extends { avatarUrl?: string | null }>(user: T): Promise<T & { avatar: string | null | undefined }> {
    const avatarUrl = await this.storageService.resolveFileUrl(user.avatarUrl);

    return {
      ...user,
      avatarUrl,
      avatar: avatarUrl,
    };
  }

  @Post()
  @ApiOperation({ summary: 'Tạo mới người dùng' })
  create(@Body() dto: CreateUserDto & { name?: string }) {
    return this.service.create({
      ...dto,
      fullName: dto.fullName || dto.name,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách tất cả người dùng' })
  async findAll() {
    const data = await this.service.findAll();
    const mappedUsers = await Promise.all(data.map((user) => this.mapUserAvatarUrl(user)));
    return {
      hits: mappedUsers.map((user) => ({
        ...user,
        key: user.id, // UI uses 'key'
        name: user.fullName,
        role: user.role?.charAt(0).toUpperCase() + user.role?.slice(1) || 'User',
        status: user.status === 'active' ? 'Active' : 'Inactive',
        lastLogin: '2024-03-16 08:00', // Mock for UI
      })),
      pagination: {
        totalRows: data.length,
        totalPages: 1,
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy thông tin chi tiết một người dùng' })
  async findOne(@Param('id') id: string) {
    const user = await this.service.findOne(id);
    return this.mapUserAvatarUrl(user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật thông tin người dùng' })
  async update(@Param('id') id: string, @Body() data: any) {
    const user = await this.service.update(id, data);
    return this.mapUserAvatarUrl(user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa người dùng' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
