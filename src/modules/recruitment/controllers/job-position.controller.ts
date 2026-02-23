import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JobPositionService } from '../services/job-position.service';
import { CreateJobPositionDto, UpdateJobPositionDto } from '../dto/job-position.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@ApiTags('Recruitment - Job Positions')
@Controller('job-positions')
export class JobPositionController {
  constructor(private readonly service: JobPositionService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Tạo tin tuyển dụng mới' })
  create(@Body() dto: CreateJobPositionDto) {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách tin tuyển dụng (Công khai)' })
  async findAll(@Query() query: any) {
    const data = await this.service.findAll({ relations: ['recruitmentPlan'] });
    return {
      hits: data.map((job) => ({
        ...job,
        campaign: job.recruitmentPlan?.name || 'N/A',
        campaignId: job.recruitmentPlan?.id,
        required: job.requiredQuantity || 0,
        filled: job.filledQuantity || 0,
        salary: job.salaryRange || 'Thỏa thuận',
        location: job.location || 'Hà Nội / TP.HCM',
        postedDate: job.postedDate ? new Date(job.postedDate).toLocaleDateString('vi-VN') : 'Mới đăng',
        status:
          job.status === 'open'
            ? 'Open'
            : job.status === 'closed'
              ? 'Closed'
              : job.status === 'draft'
                ? 'Draft'
                : 'On Hold',
      })),
      pagination: {
        totalRows: data.length,
        totalPages: 1,
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết tin tuyển dụng' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id, { relations: ['recruitmentPlan'] });
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Cập nhật tin tuyển dụng' })
  update(@Param('id') id: string, @Body() dto: UpdateJobPositionDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Xóa tin tuyển dụng' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
