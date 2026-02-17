import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InterviewService } from '../services/interview.service';
import { CreateInterviewDto, UpdateInterviewDto } from '../dto/interview.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';

@ApiTags('Recruitment - Interviews')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('interviews')
export class InterviewController {
  constructor(private readonly service: InterviewService) {}

  @Post()
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Lên lịch phỏng vấn mới' })
  create(@Body() dto: CreateInterviewDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách các buổi phỏng vấn' })
  findAll() {
    return this.service.findAll({ relations: ['candidate', 'job', 'interviewer'] });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết buổi phỏng vấn' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id, { relations: ['candidate', 'job', 'interviewer'] });
  }

  @Patch(':id')
  @Roles(RoleName.ADMIN, RoleName.HR, RoleName.MENTOR)
  @ApiOperation({ summary: 'Cập nhật kết quả phỏng vấn' })
  update(@Param('id') id: string, @Body() dto: UpdateInterviewDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Roles(RoleName.ADMIN, RoleName.HR)
  @ApiOperation({ summary: 'Hủy buổi phỏng vấn' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
