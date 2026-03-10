import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UploadedFile,
  UseInterceptors,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { CandidateService } from '../services/candidate.service';
import { CreateCandidateDto, UpdateCandidateDto } from '../dto/candidate.dto';
import { StorageService } from '../../../common/storage/storage.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@ApiTags('Recruitment - Candidates')
@Controller('candidates')
export class CandidateController {
  constructor(
    private readonly service: CandidateService,
    private readonly storageService: StorageService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Ứng tuyển vào vị trí (Public - Không có CV file)' })
  create(@Body() dto: CreateCandidateDto) {
    return this.service.create(dto);
  }

  @Post('apply-with-cv')
  @UseInterceptors(FileInterceptor('cv'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        cv: { type: 'string', format: 'binary' },
        fullName: { type: 'string' },
        email: { type: 'string' },
        phone: { type: 'string' },
        jobId: { type: 'string' },
        location: { type: 'string' },
        education: { type: 'string' },
        experience: { type: 'string' },
        coverLetter: { type: 'string' },
      },
    },
  })
  @ApiOperation({ summary: 'Ứng tuyển vào vị trí kèm upload CV (Public)' })
  async applyWithCv(@UploadedFile() file: Express.Multer.File, @Body() dto: CreateCandidateDto) {
    let resumeUrl: string | undefined;
    if (file) {
      const fileName = `cvs/${Date.now()}-${file.originalname}`;
      await this.storageService.uploadFile(fileName, file.buffer, file.mimetype);
      resumeUrl = fileName;
    }

    return this.service.create({
      ...dto,
      resumeUrl,
    });
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Lấy danh sách ứng viên (Dành cho HR/Mentor)' })
  async findAll(@Query() query: any) {
    const status = typeof query.status === 'string' ? query.status.toLowerCase() : 'all';
    const statuses =
      status === 'all' ? [] : status === 'cv_dat' ? ['shortlisted', 'cv_screened'] : [status];
    const q = typeof query.q === 'string' ? query.q : undefined;
    const page = Number.parseInt(String(query.page || '1'), 10);
    const pageSize = Number.parseInt(String(query.pageSize || '10'), 10);

    const { data, totalRows, page: currentPage, pageSize: currentPageSize } = await this.service.findWithFilters({
      q,
      statuses,
      page,
      pageSize,
    });

    const totalPages = Math.max(1, Math.ceil(totalRows / currentPageSize));

    return {
      hits: data.map((can) => ({
        ...can,
        name: can.fullName,
        fullName: can.fullName,
        avatar: can.avatarUrl || `https://i.pravatar.cc/150?u=${can.id}`,
        appliedForTitle: can.job?.title || 'N/A',
        appliedDate: can.appliedDate ? new Date(can.appliedDate).toLocaleDateString('vi-VN') : 'N/A',
        timeAgo: 'Mới đây',
        matchScore: can.matchScore || Math.floor(Math.random() * 40) + 60,
        status: can.status,
      })),
      pagination: {
        page: currentPage,
        pageSize: currentPageSize,
        totalRows,
        totalPages,
      },
    };
  }

  @Get('summary')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Lấy số lượng ứng viên theo từng trạng thái (dùng cho tab badge)' })
  getSummary() {
    return this.service.getSummary();
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Lấy chi tiết hồ sơ ứng viên' })
  async findOne(@Param('id') id: string) {
    const candidate = await this.service.findOne(id, { relations: ['job', 'user', 'interviews'] });

    if (candidate.resumeUrl && !candidate.resumeUrl.startsWith('http')) {
      candidate.resumeUrl = await this.storageService.getFileUrl(candidate.resumeUrl);
    }

    return candidate;
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Cập nhật trạng thái ứng viên' })
  update(@Param('id') id: string, @Body() dto: UpdateCandidateDto) {
    return this.service.update(id, dto);
  }

  @Post(':id/convert-to-intern')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Chuyển đổi ứng viên thành thực tập sinh chính thức' })
  convertToIntern(@Param('id') id: string, @Body() dto: { mentorId: string; track?: string }) {
    return this.service.convertToIntern(id, dto.mentorId, dto.track);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Xóa hồ sơ ứng viên' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
