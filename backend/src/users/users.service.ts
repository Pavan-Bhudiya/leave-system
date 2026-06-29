import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';
import { EmailService } from '../email/email.service';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {}

  async create(email: string, password: string, role?: Role, name?: string) {
    return this.prisma.user.create({
      data: {
        email,
        password,
        role,
        name,
      },
    });
  }

  async createInvitation(email: string, role: Role) {
    const token = crypto.randomUUID();
    const expires = new Date();
    expires.setHours(expires.getHours() + 4);

    const user = await this.prisma.user.create({
      data: {
        email,
        role,
        invitationToken: token,
        invitationExpires: expires,
      },
    });

    await this.emailService.sendInvitation(email, token, role);
    return user;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async findByInvitationToken(token: string) {
    const user = await this.prisma.user.findUnique({
      where: { invitationToken: token },
    });

    if (!user) return null;

    const now = new Date();
    if (user.invitationExpires && now > user.invitationExpires) {
      return { ...user, expired: true };
    }

    return user;
  }

  async acceptInvitation(token: string, password: string) {
    const user = await this.prisma.user.update({
      where: { invitationToken: token },
      data: {
        password,
        invitationToken: null,
        invitationExpires: null,
      },
    });

    return user;
  }

  async requestInviteRegeneration(email: string, message: string) {
    const user = await this.prisma.user.update({
      where: { email },
      data: { inviteRequestMessage: message },
    });

    await this.emailService.notifyAdminOfRegenRequest(email, message);
    return user;
  }

  async getAllWithInvites() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        invitationToken: true,
        invitationExpires: true,
        inviteRequestMessage: true,
      },
    });
  }

  async updateRole(id: string, role: Role) {
    return this.prisma.user.update({
      where: { id },
      data: { role },
    });
  }

  async requestEmailChange(userId: string, newEmail: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        requestedEmail: newEmail,
        emailChangeStatus: 'PENDING_MANAGER_APPROVAL',
      },
    });
  }

  async approveEmailChange(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { requestedEmail: true },
    });

    if (!user?.requestedEmail) {
      return null;
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        email: user.requestedEmail,
        requestedEmail: null,
        emailChangeStatus: null,
      },
    });
  }

  async getEmailChangeRequests() {
    return this.prisma.user.findMany({
      where: { emailChangeStatus: 'PENDING_MANAGER_APPROVAL' },
      select: {
        id: true,
        email: true,
        requestedEmail: true,
        name: true,
      },
    });
  }

  async changePassword(userId: string, hashedPassword: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
  }
}