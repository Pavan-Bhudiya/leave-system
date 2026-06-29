import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WorkflowNotificationService {
  constructor(private prisma: PrismaService) {}

  async createNotification(userId: string, message: string) {
    return this.prisma.workflowNotification.create({
      data: {
        userId,
        message,
      },
    });
  }

  async getMyNotifications(userId: string) {
    return this.prisma.workflowNotification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markAsRead(notificationId: string, userId: string) {
    return this.prisma.workflowNotification.updateMany({
      where: { id: notificationId, userId },
      data: { read: true },
    });
  }
}