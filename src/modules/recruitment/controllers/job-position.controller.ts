import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JobPositionService } from '../services/job-position.service';
import { CreateJobPositionDto, UpdateJobPositionDto } from '../dto/job-position.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';

@ApiTags('Recruitment - Job Positions')
@Controller('job-positions')
export class JobPositionController {
  constructor(private readonly service: JobPositionService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Tạo tin tuyển dụng mới' })
  create(@Body() dto: CreateJobPositionDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách tin tuyển dụng (Công khai)' })
  findAll() {
    return this.service.findAll({ relations: ['recruitmentPlan'] });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết tin tuyển dụng' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id, { relations: ['recruitmentPlan'] });
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Cập nhật tin tuyển dụng' })
  update(@Param('id') id: string, @Body() dto: UpdateJobPositionDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Xóa tin tuyển dụng' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
