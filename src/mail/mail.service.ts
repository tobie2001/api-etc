import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

export interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;

  constructor(private configService: ConfigService) {
    const host = this.configService.get<string>('SMTP_HOST');
    const port = this.configService.get<number>('SMTP_PORT');
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port: port ?? 587,
        secure: port === 465,
        auth: { user, pass },
      });
    } else {
      this.logger.warn(
        'SMTP non configuré (SMTP_HOST, SMTP_USER, SMTP_PASS). Les emails seront loggés en console.',
      );
    }
  }

  async sendMail(options: SendMailOptions): Promise<boolean> {
    const from =
      this.configService.get<string>('MAIL_FROM') ||
      this.configService.get<string>('SMTP_USER') ||
      'noreply@example.com';

    if (this.transporter) {
      try {
        await this.transporter.sendMail({
          from,
          to: options.to,
          subject: options.subject,
          html: options.html,
          text: options.text,
        });
        this.logger.log(`Email envoyé à ${options.to}`);
        return true;
      } catch (err) {
        this.logger.error(`Échec envoi email à ${options.to}`, err);
        return false;
      }
    }

    // Mode dev : afficher le lien en console (ne pas exposer le token dans la réponse API)
    this.logger.log('--- Email (mode dev, SMTP non configuré) ---');
    this.logger.log(`To: ${options.to}`);
    this.logger.log(`Subject: ${options.subject}`);
    this.logger.log(`Body (extrait): ${options.html.substring(0, 200)}...`);
    return true;
  }
}
