import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { MailerService } from '../../../providers/mailer/mailer.service';
import { EmailTemplateService } from '../../system/services/email-template.service';

@Injectable()
export class BatchMailService {
  private readonly logger = new Logger(BatchMailService.name);

  constructor(
    private readonly mailerService: MailerService,
    private readonly templateService: EmailTemplateService,
  ) {}

  /**
   * Gửi email hàng loạt cho danh sách ứng viên dựa trên template code
   */
  async sendBatchEmail(templateCode: string, recipients: { email: string; fullName: string; [key: string]: string }[]) {
    const template = await this.templateService.findOne({ where: { code: templateCode } } as any);

    if (!template) {
      throw new NotFoundException(`Không tìm thấy mẫu Email có mã: ${templateCode} đâu bạn ơi!`);
    }

    this.logger.log(`[BatchMailService] Đang bắt đầu gửi ${recipients.length} email mẫu ${templateCode}...`);

    const results = {
      success: 0,
      failed: 0,
    };

    for (const recipient of recipients) {
      try {
        let body = template.body;
        let subject = template.subject;

        // Thay thế các biến trong body và subject
        Object.keys(recipient).forEach((key) => {
          const placeholder = new RegExp(`{{${key}}}`, 'g');
          body = body.replace(placeholder, recipient[key]);
          subject = subject.replace(placeholder, recipient[key]);
        });

        await this.mailerService.sendMail({
          to: recipient.email,
          subject: subject,
          html: body,
        });

        results.success++;
      } catch (err) {
        this.logger.error(`[BatchMailService] Lỗi gửi mail cho ${recipient.email}: ${err.message}`);
        results.failed++;
      }
    }

    this.logger.log(`[BatchMailService] Hoàn tất! Thành công: ${results.success}, Thất bại: ${results.failed}`);
    return results;
  }

  /**
   * Gửi email hàng loạt với nội dung đã render sẵn từ FE (không cần lookup template DB)
   */
  async sendDirectBatchEmail(subject: string, recipients: { email: string; fullName: string; htmlBody: string }[]) {
    this.logger.log(`[BatchMailService] Gửi trực tiếp ${recipients.length} email...`);

    const results = { success: 0, failed: 0, details: [] as any[] };

    for (const recipient of recipients) {
      try {
        await this.mailerService.sendMail({
          to: recipient.email,
          subject,
          html: recipient.htmlBody,
        });
        results.success++;
        results.details.push({ email: recipient.email, status: 'sent' });
      } catch (err) {
        this.logger.error(`[BatchMailService] Lỗi gửi mail cho ${recipient.email}: ${err.message}`);
        results.failed++;
        results.details.push({ email: recipient.email, status: 'failed', error: err.message });
      }
    }

    this.logger.log(`[BatchMailService] Hoàn tất! Thành công: ${results.success}, Thất bại: ${results.failed}`);
    return results;
  }
}
