import { BadRequestException, Body, Controller, HttpCode, Post, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { BatchMailService } from '../services/batch-mail.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { Roles } from '../../../common/decorators/current-user.decorator';
import { RoleName } from '../../../common/constants/roles.enum';
import { RolesGuard } from '../../../common/guards/roles.guard';
import {
  InterviewMailSelectionDto,
  SendBatchMailDto,
  SendDirectMailDto,
  SendInterviewInvitationDto,
} from '../dto/recruitment-mail.dto';

@ApiTags('Recruitment - Emails')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RoleName.SUPER_ADMIN, RoleName.ADMIN, RoleName.HR)
@UsePipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
@Controller('recruitment/mail')
export class RecruitmentMailController {
  constructor(private readonly batchMailService: BatchMailService) {}

  private shouldRequireInterviewSchedule(dto: SendDirectMailDto, recipient: SendDirectMailDto['recipients'][number]) {
    const mailType = String(dto.mailType || '').trim().toLowerCase();
    if (mailType === 'interview' || mailType === 'meeting') {
      return true;
    }

    const combinedTemplate = `${dto.subject || ''} ${recipient.htmlBody || ''}`;
    return /\{\{?Interview_(Date|Time)\}?\}/.test(combinedTemplate);
  }

  private parseInterviewDate(value?: string): Date | null {
    const normalized = String(value || '').trim();
    if (!normalized) {
      return null;
    }

    const createValidatedDate = (year: number, monthIndex: number, day: number) => {
      const date = new Date(year, monthIndex, day);
      if (
        Number.isNaN(date.getTime()) ||
        date.getFullYear() !== year ||
        date.getMonth() !== monthIndex ||
        date.getDate() !== day
      ) {
        return null;
      }

      return date;
    };

    const slashDateMatch = normalized.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (slashDateMatch) {
      const [, day, month, year] = slashDateMatch;
      return createValidatedDate(Number(year), Number(month) - 1, Number(day));
    }

    const dashDateMatch = normalized.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dashDateMatch) {
      const [, year, month, day] = dashDateMatch;
      return createValidatedDate(Number(year), Number(month) - 1, Number(day));
    }

    const parsed = new Date(normalized);
    if (Number.isNaN(parsed.getTime())) {
      return null;
    }

    return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  }

  private validateDirectMailSchedule(dto: SendDirectMailDto) {
    dto.recipients.forEach((recipient, index) => {
      if (!this.shouldRequireInterviewSchedule(dto, recipient)) {
        return;
      }

      if (!String(recipient.interviewDate || '').trim()) {
        throw new BadRequestException(`Ngay la bat buoc khi gui thu moi phong van (nguoi nhan thu ${index + 1})`);
      }

      if (!String(recipient.interviewTime || '').trim()) {
        throw new BadRequestException(`Gio bat dau la bat buoc khi gui thu moi phong van (nguoi nhan thu ${index + 1})`);
      }

      const interviewDate = this.parseInterviewDate(recipient.interviewDate);
      if (!interviewDate || Number.isNaN(interviewDate.getTime())) {
        throw new BadRequestException(`Ngay phong van khong hop le (nguoi nhan thu ${index + 1})`);
      }

      const today = new Date();
      const todayAtStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      if (interviewDate < todayAtStart) {
        throw new BadRequestException(`Ngay phong van khong duoc nam trong qua khu (nguoi nhan thu ${index + 1})`);
      }
    });
  }

  @Post('interviews/preview')
  @HttpCode(200)
  @ApiOperation({ summary: 'Lay thong tin co ban cua lich phong van de hien thi trong tab email' })
  @ApiBody({ type: InterviewMailSelectionDto })
  async previewInterviewMail(@Body() dto: InterviewMailSelectionDto) {
    return await this.batchMailService.previewInterviewInvitations(dto.interviewIds);
  }

  @Post('interviews/send')
  @HttpCode(200)
  @ApiOperation({ summary: 'Gui email moi phong van hang loat dua tren lich interview da tao' })
  @ApiBody({ type: SendInterviewInvitationDto })
  async sendInterviewInvitations(@Body() dto: SendInterviewInvitationDto) {
    return await this.batchMailService.sendInterviewInvitationEmails(dto);
  }

  @Post('batch')
  @HttpCode(200)
  @ApiOperation({ summary: 'Gửi email hàng loạt cho ứng viên (Mời phỏng vấn/Kết quả)' })
  @ApiBody({ type: SendBatchMailDto })
  async sendBatchEmail(@Body() dto: SendBatchMailDto) {
    return await this.batchMailService.sendBatchEmail(dto.templateCode, dto.recipients);
  }

  @Post('send')
  @HttpCode(200)
  @ApiOperation({ summary: 'Gửi email hàng loạt với nội dung đã render sẵn từ FE' })
  @ApiBody({ type: SendDirectMailDto })
  async sendDirectEmail(@Body() dto: SendDirectMailDto) {
    this.validateDirectMailSchedule(dto);
    return await this.batchMailService.sendDirectBatchEmail(dto.subject, dto.recipients);
  }
}
