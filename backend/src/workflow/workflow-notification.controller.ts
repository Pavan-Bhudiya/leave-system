import { Controller, Get, Patch, Param, Req, UseGuards } from '@nestjs/common';
import { WorkflowNotificationService } from './workflow-notification.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class WorkflowNotificationController {
  constructor(private notificationService: WorkflowNotificationService) {}

  @Get()
  getMyNotifications(@Req() req: any) {
    return this.notificationService.getMyNotifications(req.user.sub);
  }

  @Patch(':id/read')
  markAsRead(@Param('id') id: string, @Req() req: any) {
    return this.notificationService.markAsRead(id, req.user.sub);
  }
}