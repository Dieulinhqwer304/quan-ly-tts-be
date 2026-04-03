import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { InterviewService } from '../services/interview.service';
import { CreateBatchInterviewDto, CreateInterviewDto, InterviewListQueryDto, UpdateInterviewDto } from '../dto/interview.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@ApiTags('Recruitment - Interviews')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@UsePipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
@Controller('interviews')
export class InterviewController {
  constructor(private readonly service: InterviewService) {}

  @Post()
  @ApiOperation({ summary: 'Lên lịch phỏng vấn mới' })
  async create(@Body() dto: CreateInterviewDto) {
    const interview = await this.service.create(dto);
    return this.service.mapScheduleItem(interview);
  }

  @Post('batch')
  @ApiOperation({ summary: 'Tạo hàng loạt lịch phỏng vấn với tự động chia giờ' })
  async createBatch(@Body() dto: CreateBatchInterviewDto) {
    const result = await this.service.createBatch(dto);

    return {
      ...result,
      interviews: result.interviews.map((interview) => this.service.mapScheduleItem(interview)),
    };
  }

  @Get()
  @ApiOperation({ summary: 'Lấy danh sách các buổi phỏng vấn' })
  async findAll(@Query() query: InterviewListQueryDto) {
    return this.service.findScheduleList(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết buổi phỏng vấn' })
  async findOne(@Param('id') id: string) {
    const interview = await this.service.findOne(id, { relations: ['candidate', 'job', 'interviewer'] });
    return this.service.mapScheduleItem(interview);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Cập nhật kết quả phỏng vấn' })
  async update(@Param('id') id: string, @Body() dto: UpdateInterviewDto) {
    const interview = await this.service.update(id, dto);
    return this.service.mapScheduleItem(interview);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Hủy buổi phỏng vấn' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
