import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { Resend } from 'resend';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  private readonly resend: Resend;
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');

    if (!apiKey) {
      throw new Error(
        'RESEND_API_KEY is not defined in environment variables.',
      );
    }

    this.resend = new Resend(apiKey);
  }

  async sendEmail(data: {
    to: string;
    subject: string;
    htmlContent: string;
    textContent?: string;
    cc?: string[];
    bcc?: string[];
  }) {
    try {
      if (!data.to || !data.subject || !data.htmlContent) {
        throw new InternalServerErrorException(
          'Missing required email parameters: to, subject, or htmlContent.',
        );
      }
      const response = await this.resend.emails.send({
        from:
          this.configService.get<string>('RESEND_SENDER') ||
          'your-name@onresend.com',
        to: data.to,
        cc: data.cc,
        bcc: data.bcc,
        subject: data.subject,
        html: data.htmlContent,
        text:
          data.textContent ||
          'Votre client de messagerie ne supporte pas le HTML.',
      });

      if (!response || response.error) {
        this.logger.error('Resend API error:', JSON.stringify(response));
        throw new InternalServerErrorException(
          response?.error?.message || 'Failed to send email',
        );
      }

      this.logger.log('Email envoyé avec succès:', response);
      return response;
    } catch (error) {
      this.logger.error('Erreur lors de l’envoi d’email:', error);
      throw new InternalServerErrorException(
        `EmailService Error: ${error.message}`,
      );
    }
  }
}
