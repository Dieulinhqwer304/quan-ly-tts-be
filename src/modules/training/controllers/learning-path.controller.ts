import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LearningPathService } from '../services/learning-path.service';
import { CreateLearningPathDto, UpdateLearningPathDto } from '../dto/learning-path.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';

@ApiTags('Training - Learning Paths')
@Controller('learning-paths')
export class LearningPathController {
  constructor(private readonly service: LearningPathService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.ADMIN, RoleName.HR, RoleName.MENTOR)
  @ApiOperation({ summary: 'Tạo lộ trình học tập mới' })
  create(@Body() dto: CreateLearningPathDto) {
    return this.service.create(dto);
  }

  @Get('track/:track')
  @ApiOperation({ summary: 'Lấy lộ trình học theo chuyên ngành (Track)' })
  findByTrack(@Param('track') track: string) {
    return this.service.findByTrack(track);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách lộ trình học (Công khai)' })
  findAll() {
    return this.service.findAll({ relations: ['modules'] });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết lộ trình học' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id, { relations: ['modules', 'modules.contents'] });
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.ADMIN, RoleName.HR, RoleName.MENTOR)
  @ApiOperation({ summary: 'Cập nhật lộ trình học' })
  update(@Param('id') id: string, @Body() dto: UpdateLearningPathDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Xóa lộ trình học' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
