import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { MailerService } from '../../../providers/mailer/mailer.service';
import { EmailTemplateService } from '../../system/services/email-template.service';

interface TemplateMailRecipient {
  email: string;
  fullName: string;
  [key: string]: string | undefined;
}

interface DirectMailRecipient {
  email: string;
  fullName: string;
  htmlBody: string;
}

export interface MailDeliveryDetail {
  email: string;
  status: 'sent' | 'failed';
  error?: string;
}

export interface BatchMailResult {
  total: number;
  success: number;
  failed: number;
  details: MailDeliveryDetail[];
}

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
  async sendBatchEmail(templateCode: string, recipients: TemplateMailRecipient[]): Promise<BatchMailResult> {
    const template = await this.templateService.findByCode(templateCode);

    if (!template) {
      throw new NotFoundException(`Không tìm thấy mẫu Email có mã: ${templateCode} đâu bạn ơi!`);
    }

    this.logger.log(`[BatchMailService] Đang bắt đầu gửi ${recipients.length} email mẫu ${templateCode}...`);

    const results: BatchMailResult = {
      total: recipients.length,
      success: 0,
      failed: 0,
      details: [],
    };

    for (const recipient of recipients) {
      try {
        let body = template.body;
        let subject = template.subject;

        // Thay thế các biến trong body và subject
        Object.entries(recipient).forEach(([key, value]) => {
          if (typeof value !== 'string' || value.length === 0) {
            return;
          }

          const placeholder = new RegExp(`{{${this.escapeRegExp(key)}}}`, 'g');
          body = body.replace(placeholder, value);
          subject = subject.replace(placeholder, value);
        });

        await this.mailerService.sendMail({
          to: recipient.email,
          subject,
          html: body,
        });

        results.success++;
        results.details.push({ email: recipient.email, status: 'sent' });
      } catch (error) {
        const message = this.getErrorMessage(error);
        this.logger.error(`[BatchMailService] Lỗi gửi mail cho ${recipient.email}: ${message}`);
        results.failed++;
        results.details.push({ email: recipient.email, status: 'failed', error: message });
      }
    }

    this.logger.log(`[BatchMailService] Hoàn tất! Thành công: ${results.success}, Thất bại: ${results.failed}`);
    return results;
  }

  /**
   * Gửi email hàng loạt với nội dung đã render sẵn từ FE (không cần lookup template DB)
   */
  async sendDirectBatchEmail(subject: string, recipients: DirectMailRecipient[]): Promise<BatchMailResult> {
    this.logger.log(`[BatchMailService] Gửi trực tiếp ${recipients.length} email...`);

    const results: BatchMailResult = { total: recipients.length, success: 0, failed: 0, details: [] };

    for (const recipient of recipients) {
      try {
        await this.mailerService.sendMail({
          to: recipient.email,
          subject,
          html: recipient.htmlBody,
        });
        results.success++;
        results.details.push({ email: recipient.email, status: 'sent' });
      } catch (error) {
        const message = this.getErrorMessage(error);
        this.logger.error(`[BatchMailService] Lỗi gửi mail cho ${recipient.email}: ${message}`);
        results.failed++;
        results.details.push({ email: recipient.email, status: 'failed', error: message });
      }
    }

    this.logger.log(`[BatchMailService] Hoàn tất! Thành công: ${results.success}, Thất bại: ${results.failed}`);
    return results;
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }

    return 'Unknown mail delivery error';
  }

  private escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
