import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InterviewService } from '../services/interview.service';
import { CreateInterviewDto, UpdateInterviewDto, CreateBatchInterviewDto } from '../dto/interview.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@ApiTags('Recruitment - Interviews')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('interviews')
export class InterviewController {
  constructor(private readonly service: InterviewService) {}

  @Post()
  @ApiOperation({ summary: 'Lên lịch phỏng vấn mới' })
  create(@Body() dto: CreateInterviewDto) {
    return this.service.create(dto);
  }

  @Post('batch')
  @ApiOperation({ summary: 'Tạo hàng loạt lịch phỏng vấn với tự động chia giờ' })
  createBatch(@Body() dto: CreateBatchInterviewDto) {
    return this.service.createBatch(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách các buổi phỏng vấn' })
  async findAll(@Query() query: any) {
    const data = await this.service.findAll({
      where: query,
      relations: ['candidate', 'job', 'interviewer'],
    });
    return {
      hits: data.map((interview) => ({
        ...interview,
        candidateName: interview.candidate?.fullName || 'N/A',
        jobTitle: interview.job?.title || 'N/A',
        interviewerName: interview.interviewer?.fullName || 'N/A',
        // Map fields that UI might expect if they differ
      })),
      pagination: {
        totalRows: data.length,
        totalPages: 1,
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết buổi phỏng vấn' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id, { relations: ['candidate', 'job', 'interviewer'] });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật kết quả phỏng vấn' })
  update(@Param('id') id: string, @Body() dto: UpdateInterviewDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Hủy buổi phỏng vấn' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
