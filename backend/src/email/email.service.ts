import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.config.get<string>('EMAIL_USER'),
        pass: this.config.get<string>('EMAIL_PASS'),
      },
    });
  }

  async sendInvitation(email: string, token: string, role: string) {
    const frontendUrl = this.config.get<string>('FRONTEND_URL');
    const link = `${frontendUrl}/auth/accept-invite?token=${token}`;

    const subject = `You've been invited to LeaveFlow as ${role}`;
    const html = `
      <h2>LeaveFlow Invitation</h2>
      <p>You've been invited to join LeaveFlow as a <strong>${role}</strong>.</p>
      <p>Click the link below to set your password (expires in 4 hours):</p>
      <a href="${link}">Accept Invitation</a>
    `;

    try {
      await this.transporter.sendMail({
        from: this.config.get<string>('EMAIL_USER'),
        to: email,
        subject,
        html,
      });
      this.logger.log(`Invitation sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send invitation: ${error}`);
      throw error;
    }
  }

  async notifyAdminOfRegenRequest(email: string, message: string) {
    const adminEmail = this.config.get<string>('EMAIL_USER');

    const subject = `Invite Regeneration Request from ${email}`;
    const html = `
      <h2>LeaveFlow - Invitation Request</h2>
      <p>User: ${email}</p>
      <p>Message: ${message}</p>
    `;

    try {
      await this.transporter.sendMail({
        from: adminEmail,
        to: adminEmail,
        subject,
        html,
      });
      this.logger.log(`Regen request sent to admin`);
    } catch (error) {
      this.logger.error(`Failed to send regen notification: ${error}`);
    }
  }
}