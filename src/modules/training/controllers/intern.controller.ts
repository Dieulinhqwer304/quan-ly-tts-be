import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InternService } from '../services/intern.service';
import { CreateInternDto, UpdateInternDto } from '../dto/intern.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles, CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';

@ApiTags('Training - Interns')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('interns')
export class InternController {
  constructor(private readonly service: InternService) {}

  @Get('me/progress')
  @Roles(RoleName.INTERN)
  @ApiOperation({ summary: 'Lấy tiến độ học tập cá nhân (Dành cho TTS)' })
  async getMyProgress(@CurrentUser() user: any) {
    const intern = await this.service.findByUserId(user.id);
    return this.service.getProgress(intern.id);
  }

  @Get(':id/progress')
  @ApiOperation({ summary: 'Lấy tiến độ học tập của TTS theo ID' })
  getProgress(@Param('id') id: string) {
    return this.service.getProgress(id);
  }

  @Post()
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Tạo hồ sơ thực tập sinh mới' })
  create(@Body() dto: CreateInternDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách thực tập sinh' })
  findAll() {
    return this.service.findAll({ relations: ['user', 'mentor', 'candidate'] });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết thực tập sinh' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id, { relations: ['user', 'mentor', 'candidate', 'tasks', 'reports'] });
  }

  @Patch(':id')
  @Roles(RoleName.ADMIN, RoleName.HR, RoleName.MENTOR)
  @ApiOperation({ summary: 'Cập nhật thông tin/tiến độ thực tập sinh' })
  update(@Param('id') id: string, @Body() dto: UpdateInternDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Xóa hồ sơ thực tập sinh' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
