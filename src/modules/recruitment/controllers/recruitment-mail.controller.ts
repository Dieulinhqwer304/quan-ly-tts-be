import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { BatchMailService } from '../services/batch-mail.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';

@ApiTags('Recruitment - Emails')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('recruitment/mail')
export class RecruitmentMailController {
  constructor(private readonly batchMailService: BatchMailService) {}

  @Post('batch')
  @ApiOperation({ summary: 'Gửi email hàng loạt cho ứng viên (Mời phỏng vấn/Kết quả)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        templateCode: { type: 'string', example: 'interview_invitation' },
        recipients: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              email: { type: 'string', example: 'candidate@gmail.com' },
              fullName: { type: 'string', example: 'Nguyễn Văn A' },
              interviewTime: { type: 'string', example: '08:00 25/02/2025' },
              location: { type: 'string', example: 'Văn phòng Công ty' },
            },
            required: ['email', 'fullName'],
          },
        },
      },
      required: ['templateCode', 'recipients'],
    },
  })
  async sendBatchEmail(@Body('templateCode') templateCode: string, @Body('recipients') recipients: any[]) {
    return await this.batchMailService.sendBatchEmail(templateCode, recipients);
  }

  @Post('send')
  @ApiOperation({ summary: 'Gửi email hàng loạt với nội dung đã render sẵn từ FE' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        subject: { type: 'string', example: 'Thư mời phỏng vấn - Business Analyst' },
        recipients: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              email: { type: 'string' },
              fullName: { type: 'string' },
              htmlBody: { type: 'string' },
            },
            required: ['email', 'fullName', 'htmlBody'],
          },
        },
      },
      required: ['subject', 'recipients'],
    },
  })
  async sendDirectEmail(
    @Body('subject') subject: string,
    @Body('recipients') recipients: { email: string; fullName: string; htmlBody: string }[],
  ) {
    return await this.batchMailService.sendDirectBatchEmail(subject, recipients);
  }
}
