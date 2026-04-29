import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as SibApiV3Sdk from 'sib-api-v3-sdk';

@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);
  private apiInstance: SibApiV3Sdk.TransactionalEmailsApi;

  constructor(private readonly configService: ConfigService) {
    const client = SibApiV3Sdk.ApiClient.instance;

    const apiKey = client.authentications['api-key'];
    apiKey.apiKey = this.configService.get<string>('BREVO_API_KEY');

    this.apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();
  }

  async sendMail({ to, subject, text, html }: any): Promise<void> {
    try {
      const fromRaw = this.configService.get<string>('MAILER_FROM');

      const match = fromRaw?.match(/(.*)<(.*)>/);

      const sender = match
        ? {
            name: match[1].trim(),
            email: match[2].trim(),
          }
        : {
            email: fromRaw,
          };

      await this.apiInstance.sendTransacEmail({
        sender,
        to: [{ email: to }],
        subject,
        textContent: text,
        htmlContent: html,
      });

      this.logger.log(`Mail sent to ${to}`);
    } catch (error: any) {
      this.logger.error(`Send mail failed: ${JSON.stringify(error?.response?.body || error.message)}`);
      throw error;
    }
  }
}
