import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('System - Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách tất cả người dùng' })
  async findAll() {
    const data = await this.service.findAll({ relations: ['roles'] });
    return {
      hits: data.map((user) => ({
        ...user,
        key: user.id, // UI uses 'key'
        name: user.fullName,
        role: user.roles?.[0]?.name?.charAt(0).toUpperCase() + user.roles?.[0]?.name?.slice(1) || 'User',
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
  findOne(@Param('id') id: string) {
    return this.service.findOne(id, { relations: ['roles'] });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật thông tin người dùng' })
  update(@Param('id') id: string, @Body() data: any) {
    return this.service.update(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Xóa người dùng' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
