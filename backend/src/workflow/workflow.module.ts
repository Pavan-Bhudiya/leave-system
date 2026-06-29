import { Module, OnModuleInit } from '@nestjs/common';
import { WorkflowService } from './workflow.service';
import { WorkflowController } from './workflow.controller';
import { WorkflowNotificationService } from './workflow-notification.service';
import { WorkflowNotificationController } from './workflow-notification.controller';
import { WorkflowSchedulerService } from './workflow-scheduler.service';

@Module({
  providers: [WorkflowService, WorkflowNotificationService, WorkflowSchedulerService],
  exports: [WorkflowService],
  controllers: [WorkflowController, WorkflowNotificationController],
})
export class WorkflowModule implements OnModuleInit {
  constructor(private scheduler: WorkflowSchedulerService) {}

  onModuleInit() {
    this.scheduler.registerCron();
  }
}
