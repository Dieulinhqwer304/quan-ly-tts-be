import {
  BadRequestException,
  Controller,
  Get,
  InternalServerErrorException,
  Logger,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UploadedFile,
  UseInterceptors,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { CandidateService } from '../services/candidate.service';
import { ConvertCandidateToInternDto, CreateCandidateDto, UpdateCandidateDto } from '../dto/candidate.dto';
import { StorageService } from '../../../common/storage/storage.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Candidate } from '../entities/candidate.entity';
import { extname } from 'path';
import { getCandidateAvatarSource, stripDeprecatedCandidateFields } from '../utils/candidate-response.util';

const CV_MAX_SIZE_IN_BYTES = 10 * 1024 * 1024;
const CV_ALLOWED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);
const CV_ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/x-pdf',
  'application/acrobat',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/octet-stream',
]);

@ApiTags('Recruitment - Candidates')
@Controller('candidates')
export class CandidateController {
  private readonly logger = new Logger(CandidateController.name);

  constructor(
    private readonly service: CandidateService,
    private readonly storageService: StorageService,
  ) {}

  private ensureValidCvFile(file: Express.Multer.File | undefined, isRequired: boolean): void {
    if (!file) {
      if (isRequired) {
        throw new BadRequestException('Vui lòng chọn CV hoặc tài liệu cần tải lên');
      }
      return;
    }

    if (!file.size) {
      throw new BadRequestException('File CV đang trống hoặc không hợp lệ');
    }

    if (file.size > CV_MAX_SIZE_IN_BYTES) {
      throw new BadRequestException('CV vượt quá dung lượng 10MB');
    }

    const extension = extname(file.originalname || '').toLowerCase();
    const mimeType = String(file.mimetype || '').toLowerCase();

    if (!CV_ALLOWED_EXTENSIONS.has(extension) && !CV_ALLOWED_MIME_TYPES.has(mimeType)) {
      throw new BadRequestException('CV chỉ hỗ trợ định dạng PDF, DOC hoặc DOCX');
    }
  }

  private getExtensionFromMimeType(mimeType: string): string {
    if (mimeType === 'application/pdf' || mimeType === 'application/x-pdf' || mimeType === 'application/acrobat') {
      return '.pdf';
    }

    if (mimeType === 'application/msword') {
      return '.doc';
    }

    if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      return '.docx';
    }

    throw new BadRequestException('CV chỉ hỗ trợ định dạng PDF, DOC hoặc DOCX');
  }

  private buildCandidateCvFileName(file: Express.Multer.File): string {
    const currentExtension = extname(file.originalname || '').toLowerCase();
    const safeExtension = CV_ALLOWED_EXTENSIONS.has(currentExtension)
      ? currentExtension
      : this.getExtensionFromMimeType(String(file.mimetype || '').toLowerCase());
    const baseName = (file.originalname || 'cv').replace(/\.[^.]+$/, '');
    const normalizedBaseName = baseName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
    const filePrefix = normalizedBaseName || 'cv';

    return `cvs/${Date.now()}-${filePrefix}${safeExtension}`;
  }

  private async uploadCandidateCv(fileName: string, file: Express.Multer.File): Promise<void> {
    try {
      await this.storageService.uploadFile(fileName, file.buffer, file.mimetype);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to upload CV file ${fileName}: ${message}`);
      throw new InternalServerErrorException('Không thể tải CV lên lúc này. Vui lòng thử lại sau');
    }
  }

  private async mapCandidateResponse(candidate: Candidate): Promise<Record<string, unknown>> {
    const mappedUser = candidate.user
      ? {
          ...candidate.user,
          avatarUrl: await this.storageService.resolveFileUrl(candidate.user.avatarUrl),
        }
      : candidate.user;
    const avatarSource = getCandidateAvatarSource(candidate);

    return stripDeprecatedCandidateFields({
      ...candidate,
      user: mappedUser,
      avatarUrl: await this.storageService.resolveFileUrl(avatarSource),
      resumeUrl: await this.storageService.resolveFileUrl(candidate.resumeUrl),
    });
  }

  @Post()
  @ApiOperation({ summary: 'Ứng tuyển vào vị trí (Public - Không có CV file)' })
  async create(@Body() dto: CreateCandidateDto) {
    const candidate = await this.service.create(dto);
    return this.mapCandidateResponse(candidate);
  }

  @Post('upload-cv')
  @UseInterceptors(FileInterceptor('cv'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['cv'],
      properties: {
        cv: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiOperation({ summary: 'Upload CV file và nhận thông tin file' })
  async uploadCv(@UploadedFile() file: Express.Multer.File) {
    this.ensureValidCvFile(file, true);
    const fileName = this.buildCandidateCvFileName(file);
    await this.uploadCandidateCv(fileName, file);

    return {
      fileName,
      fileUrl: await this.storageService.resolveFileUrl(fileName),
      mimeType: file.mimetype,
      size: file.size,
    };
  }

  @Post('apply-with-cv')
  @UseInterceptors(FileInterceptor('cv'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['cv', 'fullName', 'email', 'phone', 'jobId'],
      properties: {
        cv: { type: 'string', format: 'binary' },
        fullName: { type: 'string' },
        email: { type: 'string' },
        phone: { type: 'string' },
        jobId: { type: 'string' },
        location: { type: 'string' },
        experience: { type: 'string' },
      },
    },
  })
  @ApiOperation({ summary: 'Ứng tuyển vào vị trí kèm upload CV (Public)' })
  async applyWithCv(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() dto: CreateCandidateDto,
  ) {
    this.ensureValidCvFile(file, true);
    let resumeUrl: string | undefined;
    if (file) {
      const fileName = this.buildCandidateCvFileName(file);
      await this.uploadCandidateCv(fileName, file);
      resumeUrl = fileName;
    }

    const candidate = await this.service.create({
      ...dto,
      resumeUrl,
    });

    return this.mapCandidateResponse(candidate);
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
    const hits = await Promise.all(
      data.map(async (candidate) => {
        const mappedCandidate = await this.mapCandidateResponse(candidate);
        const avatarUrl =
          typeof mappedCandidate.avatarUrl === 'string' && mappedCandidate.avatarUrl.trim()
            ? mappedCandidate.avatarUrl
            : `https://i.pravatar.cc/150?u=${candidate.id}`;

        return {
          ...mappedCandidate,
          name: candidate.fullName,
          fullName: candidate.fullName,
          avatar: avatarUrl,
          avatarUrl,
          appliedForTitle: candidate.job?.title || 'N/A',
          appliedDate: candidate.appliedDate ? new Date(candidate.appliedDate).toLocaleDateString('vi-VN') : 'N/A',
          timeAgo: 'Mới đây',
          matchScore: candidate.matchScore || Math.floor(Math.random() * 40) + 60,
          status: candidate.status,
        };
      }),
    );

    return {
      hits,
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
    return this.mapCandidateResponse(candidate);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Cập nhật trạng thái ứng viên' })
  async update(@Param('id') id: string, @Body() dto: UpdateCandidateDto) {
    const candidate = await this.service.update(id, dto);
    return this.mapCandidateResponse(candidate);
  }

  @Patch(':id/cv')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('cv'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['cv'],
      properties: {
        cv: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiOperation({ summary: 'Cập nhật file CV cho ứng viên' })
  async updateCandidateCv(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    this.ensureValidCvFile(file, true);
    const existingCandidate = await this.service.findOne(id);
    const oldResumeUrl = existingCandidate.resumeUrl;

    const fileName = this.buildCandidateCvFileName(file);
    await this.uploadCandidateCv(fileName, file);

    const updatedCandidate = await this.service.updateResumeUrl(id, fileName);

    if (oldResumeUrl && !oldResumeUrl.startsWith('http') && oldResumeUrl !== fileName) {
      try {
        await this.storageService.deleteFile(oldResumeUrl);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        this.logger.warn(`Failed to remove old CV file ${oldResumeUrl}: ${message}`);
      }
    }

    return this.mapCandidateResponse(updatedCandidate);
  }

  @Post(':id/convert-to-intern')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Chuyển đổi ứng viên thành thực tập sinh chính thức' })
  convertToIntern(@Param('id') id: string, @Body() dto: ConvertCandidateToInternDto) {
    return this.service.convertToIntern(id, dto.mentorId, dto.learningPathId);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Xóa hồ sơ ứng viên' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
