import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WorkflowSchedulerService {
  private readonly logger = new Logger(WorkflowSchedulerService.name);

  constructor(private prisma: PrismaService) {}

  async checkTimeouts() {
    const now = new Date();
    
    const instances = await this.prisma.workflowInstance.findMany({
      where: {
        status: 'PENDING',
      },
      include: {
        workflow: {
          include: {
            steps: true,
          },
        },
        leaveRequest: true,
      },
    });

    for (const instance of instances) {
      const currentStep = instance.workflow.steps.find(
        s => s.order === instance.currentStep,
      );

      if (currentStep && currentStep.timeoutDuration) {
        const createdAt = instance.createdAt;
        const timeoutHours = currentStep.timeoutDuration;
        const timeoutDate = new Date(createdAt.getTime() + timeoutHours * 60 * 60 * 1000);

        if (now > timeoutDate) {
          this.logger.log(`Workflow ${instance.id} timed out at step ${instance.currentStep}`);
        }
      }
    }
  }

  registerCron() {
    setInterval(() => this.checkTimeouts(), 60 * 60 * 1000);
  }
}