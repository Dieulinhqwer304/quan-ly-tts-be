import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { MailerService } from '../../../providers/mailer/mailer.service';
import { EmailTemplateService } from '../../system/services/email-template.service';
import { InterviewService } from './interview.service';
import { Interview } from '../entities/interview.entity';
import { InterviewStatus, MailDeliveryStatus } from '../../../common/constants/status.enum';

interface TemplateMailRecipient {
  email: string;
  fullName: string;
  [key: string]: string | undefined;
}

interface DirectMailRecipient {
  email: string;
  fullName: string;
  htmlBody: string;
  [key: string]: string | undefined;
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

export interface InterviewMailPreviewItem {
  id: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  interviewDate: string | null;
  interviewTime: string | null;
  scheduledAt: string | null;
  interviewerName: string | null;
  format: string;
  location: string | null;
  invitationMailStatus: MailDeliveryStatus;
  invitationSentAt: Date | null;
  invitationMailError: string | null;
}

export interface InterviewMailBatchResult extends BatchMailResult {
  schedules: InterviewMailPreviewItem[];
}

@Injectable()
export class BatchMailService {
  private readonly logger = new Logger(BatchMailService.name);

  constructor(
    private readonly mailerService: MailerService,
    private readonly templateService: EmailTemplateService,
    private readonly interviewService: InterviewService,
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
        let renderedSubject = subject;
        let renderedBody = recipient.htmlBody;

        Object.entries(recipient).forEach(([key, value]) => {
          if (key === 'email' || key === 'htmlBody' || typeof value !== 'string' || value.length === 0) {
            return;
          }

          const aliases = this.getPlaceholderAliases(key);
          aliases.forEach((alias) => {
            const singleBracePlaceholder = new RegExp(`\\{${this.escapeRegExp(alias)}\\}`, 'g');
            const doubleBracePlaceholder = new RegExp(`\\{\\{${this.escapeRegExp(alias)}\\}\\}`, 'g');
            renderedBody = renderedBody.replace(singleBracePlaceholder, value).replace(doubleBracePlaceholder, value);
            renderedSubject = renderedSubject
              .replace(singleBracePlaceholder, value)
              .replace(doubleBracePlaceholder, value);
          });
        });

        await this.mailerService.sendMail({
          to: recipient.email,
          subject: renderedSubject,
          html: renderedBody,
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

  async previewInterviewInvitations(interviewIds: string[]): Promise<{ total: number; schedules: InterviewMailPreviewItem[] }> {
    const interviews = await this.interviewService.getInvitationTargets(interviewIds);

    return {
      total: interviews.length,
      schedules: interviews.map((interview) => this.toInterviewMailPreview(interview)),
    };
  }

  async sendInterviewInvitationEmails(input: {
    interviewIds: string[];
    subject?: string;
    introMessage?: string;
  }): Promise<InterviewMailBatchResult> {
    const interviews = await this.interviewService.getInvitationTargets(input.interviewIds);
    const results: InterviewMailBatchResult = {
      total: interviews.length,
      success: 0,
      failed: 0,
      details: [],
      schedules: [],
    };

    for (const interview of interviews) {
      try {
        this.assertInterviewCanBeMailed(interview);
        const variables = this.buildInterviewMailVariables(interview);
        const subjectTemplate = String(input.subject || '').trim() || 'Interview invitation - {{jobTitle}}';
        const subject = this.renderTemplate(subjectTemplate, variables);
        const html = this.renderInterviewInvitationHtml({
          ...variables,
          introMessage: input.introMessage,
        });

        await this.mailerService.sendMail({
          to: variables.email,
          subject,
          html,
        });

        const sentAt = new Date();
        await this.interviewService.updateInvitationDeliveryStatus(interview.id, {
          status: MailDeliveryStatus.SENT,
          error: null,
          sentAt,
        });
        interview.invitationMailStatus = MailDeliveryStatus.SENT;
        interview.invitationMailError = null;
        interview.invitationSentAt = sentAt;

        results.success += 1;
        results.details.push({ email: variables.email, status: 'sent' });
      } catch (error) {
        const message = this.getErrorMessage(error);
        await this.interviewService.updateInvitationDeliveryStatus(interview.id, {
          status: MailDeliveryStatus.FAILED,
          error: message,
          sentAt: null,
        });
        interview.invitationMailStatus = MailDeliveryStatus.FAILED;
        interview.invitationMailError = message;
        interview.invitationSentAt = null;

        const email = interview.candidate?.email || 'unknown';
        this.logger.error(`[BatchMailService] Interview invitation failed for ${email}: ${message}`);
        results.failed += 1;
        results.details.push({ email, status: 'failed', error: message });
      }
    }

    results.schedules = interviews.map((interview) => this.toInterviewMailPreview(interview));
    return results;
  }

  private assertInterviewCanBeMailed(interview: Interview): void {
    if (interview.status === InterviewStatus.CANCELLED) {
      throw new Error('Cannot send invitation for a cancelled interview');
    }

    if (!String(interview.candidate?.email || '').trim()) {
      throw new Error('Candidate email is missing');
    }
  }

  private buildInterviewMailVariables(interview: Interview) {
    return {
      email: String(interview.candidate?.email || '').trim(),
      candidateName: interview.candidate?.fullName || 'Candidate',
      jobTitle: interview.job?.title || 'Interview',
      interviewDate: this.toDateOnly(interview.interviewDate) || 'TBD',
      interviewTime: this.toDisplayTime(interview.interviewTime) || 'TBD',
      interviewerName: interview.interviewer?.fullName || 'HR Team',
      format: interview.format || 'online',
      location: String(interview.location || '').trim() || 'HR will contact you with details',
    };
  }

  private toInterviewMailPreview(interview: Interview): InterviewMailPreviewItem {
    const interviewDate = this.toDateOnly(interview.interviewDate);
    const interviewTime = this.toDisplayTime(interview.interviewTime);

    return {
      id: interview.id,
      candidateId: interview.candidateId,
      candidateName: interview.candidate?.fullName || 'Candidate',
      candidateEmail: interview.candidate?.email || '',
      jobTitle: interview.job?.title || 'Interview',
      interviewDate,
      interviewTime,
      scheduledAt: interviewDate && interviewTime ? `${interviewDate} ${interviewTime}` : null,
      interviewerName: interview.interviewer?.fullName || null,
      format: interview.format,
      location: interview.location || null,
      invitationMailStatus: interview.invitationMailStatus ?? MailDeliveryStatus.PENDING,
      invitationSentAt: interview.invitationSentAt ?? null,
      invitationMailError: interview.invitationMailError ?? null,
    };
  }

  private renderInterviewInvitationHtml(input: {
    candidateName: string;
    jobTitle: string;
    interviewDate: string;
    interviewTime: string;
    interviewerName: string;
    format: string;
    location: string;
    introMessage?: string;
  }): string {
    const introSection = input.introMessage?.trim()
      ? `<p>${this.escapeHtml(input.introMessage.trim())}</p>`
      : '<p>Your interview schedule has been arranged. Please review the details below.</p>';

    return `
      <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#1f2937">
        <h2 style="margin-bottom:12px">Interview Invitation</h2>
        <p>Hello <strong>${this.escapeHtml(input.candidateName)}</strong>,</p>
        ${introSection}
        <table style="border-collapse:collapse;margin:16px 0">
          <tr><td style="padding:6px 12px 6px 0"><strong>Position</strong></td><td>${this.escapeHtml(input.jobTitle)}</td></tr>
          <tr><td style="padding:6px 12px 6px 0"><strong>Date</strong></td><td>${this.escapeHtml(input.interviewDate)}</td></tr>
          <tr><td style="padding:6px 12px 6px 0"><strong>Time</strong></td><td>${this.escapeHtml(input.interviewTime)}</td></tr>
          <tr><td style="padding:6px 12px 6px 0"><strong>Format</strong></td><td>${this.escapeHtml(input.format)}</td></tr>
          <tr><td style="padding:6px 12px 6px 0"><strong>Location</strong></td><td>${this.escapeHtml(input.location)}</td></tr>
          <tr><td style="padding:6px 12px 6px 0"><strong>Interviewer</strong></td><td>${this.escapeHtml(input.interviewerName)}</td></tr>
        </table>
        <p>Please reply to this email if you need support or want to reschedule.</p>
        <p>Best regards,<br/>Recruitment Team</p>
      </div>
    `;
  }

  private renderTemplate(template: string, values: Record<string, string>): string {
    let rendered = template;

    Object.entries(values).forEach(([key, value]) => {
      const aliases = this.getPlaceholderAliases(key);
      aliases.forEach((alias) => {
        const singleBracePlaceholder = new RegExp(`\\{${this.escapeRegExp(alias)}\\}`, 'g');
        const doubleBracePlaceholder = new RegExp(`\\{\\{${this.escapeRegExp(alias)}\\}\\}`, 'g');
        rendered = rendered.replace(singleBracePlaceholder, value).replace(doubleBracePlaceholder, value);
      });
    });

    return rendered;
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private toDateOnly(value?: string | Date | null): string | null {
    if (!value) {
      return null;
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
        return trimmed;
      }

      const parsed = new Date(trimmed);
      if (Number.isNaN(parsed.getTime())) {
        return null;
      }

      return parsed.toISOString().slice(0, 10);
    }

    if (Number.isNaN(value.getTime())) {
      return null;
    }

    return value.toISOString().slice(0, 10);
  }

  private toDisplayTime(value?: string | null): string | null {
    if (!value) {
      return null;
    }

    const normalized = String(value).trim();
    const match = normalized.match(/^([01]\d|2[0-3]):([0-5]\d)/);
    if (!match) {
      return normalized;
    }

    return `${match[1]}:${match[2]}`;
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

  private getPlaceholderAliases(key: string): string[] {
    const snakeCase = key.replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/\s+/g, '_').toLowerCase();
    const pascalCase = key.charAt(0).toUpperCase() + key.slice(1);
    const titleSnakeCase = snakeCase
      .split('_')
      .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1) : part))
      .join('_');

    return Array.from(new Set([key, snakeCase, pascalCase, titleSnakeCase]));
  }
}
