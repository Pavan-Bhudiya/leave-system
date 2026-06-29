import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ActionType, WorkflowStatus } from '@prisma/client';

type LeaveType = 'VACATION' | 'SICK' | 'PERSONAL' | 'UNPAID';

@Injectable()
export class WorkflowService {
  constructor(private prisma: PrismaService) {}

  async startWorkflow(workflowId: string, leaveRequestId: string) {
    const workflow = await this.prisma.workflow.findUnique({
      where: { id: workflowId },
      include: { steps: true },
    });

    if (!workflow) {
      throw new BadRequestException('Workflow not found');
    }

    return this.prisma.workflowInstance.create({
      data: {
        workflowId,
        leaveRequestId,
        currentStep: this.getInitialStep(workflow.steps),
        status: WorkflowStatus.PENDING,
      },
    });
  }

  private getInitialStep(steps: any[]): number {
    const minOrder = Math.min(...steps.map(s => s.order));
    return minOrder || 1;
  }

  async getCurrentStep(instanceId: string) {
    const instance = await this.prisma.workflowInstance.findUnique({
      where: { id: instanceId },
      include: {
        workflow: {
          include: {
            steps: true,
          },
        },
        leaveRequest: true,
      },
    });

    if (!instance) throw new BadRequestException('Workflow instance not found');

    const step = instance.workflow.steps.find(
      s => s.order === instance.currentStep,
    );
    if (!step) throw new BadRequestException('Current step not found');

    return { instance, step };
  }

  evaluateCondition(condition: any, context: { leaveType?: LeaveType; days?: number }): boolean {
    if (!condition) return true;
    return Object.entries(condition).every(([key, value]) => {
      if (key === 'leaveType') return context.leaveType === value;
      if (key === 'minDays') return (context.days || 0) >= (value as number);
      if (key === 'maxDays') return (context.days || 0) <= (value as number);
      return false;
    });
  }

  async getNextStep(instance: any, currentStepOrder: number, action: ActionType) {
    const { leaveRequest } = instance;
    const days = this.calculateDays(leaveRequest.startDate, leaveRequest.endDate);

    if (action === ActionType.REJECTED) {
      return null;
    }

    const nextStep = instance.workflow.steps
      .filter(s => s.order > currentStepOrder)
      .sort((a, b) => a.order - b.order)
      .find(s => this.evaluateCondition(s.condition, { leaveType: leaveRequest.type, days }));

    return nextStep || null;
  }

  private calculateDays(startDate: Date, endDate: Date): number {
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.round((endDate.getTime() - startDate.getTime()) / msPerDay) + 1;
  }

  async approve(instanceId: string, user: any) {
    const { instance, step } = await this.getCurrentStep(instanceId);

    if (step.role !== user.role) {
      throw new BadRequestException('You are not allowed to approve this step');
    }

    await this.prisma.workflowAction.create({
      data: {
        instanceId,
        stepOrder: instance.currentStep,
        userId: user.userId,
        action: ActionType.APPROVED,
      },
    });

    const nextStep = await this.getNextStep(instance, instance.currentStep, ActionType.APPROVED);

    if (!nextStep) {
      await this.prisma.workflowInstance.update({
        where: { id: instanceId },
        data: {
          status: WorkflowStatus.APPROVED,
        },
      });

      await this.prisma.leaveRequest.update({
        where: { id: instance.leaveRequestId },
        data: {
          status: 'APPROVED',
        },
      });

      return { message: 'Workflow completed successfully' };
    }

    return this.prisma.workflowInstance.update({
      where: { id: instanceId },
      data: {
        currentStep: nextStep.order,
      },
    });
  }

  async reject(instanceId: string, user: any, comment?: string) {
    const { instance, step } = await this.getCurrentStep(instanceId);

    if (step.role !== user.role) {
      throw new BadRequestException('Not allowed');
    }

    await this.prisma.workflowAction.create({
      data: {
        instanceId,
        stepOrder: instance.currentStep,
        userId: user.userId,
        action: ActionType.REJECTED,
        comment,
      },
    });

    await this.prisma.workflowInstance.update({
      where: { id: instanceId },
      data: {
        status: WorkflowStatus.REJECTED,
      },
    });

    await this.prisma.leaveRequest.update({
      where: { id: instance.leaveRequestId },
      data: {
        status: 'REJECTED',
      },
    });

    return { message: 'Workflow rejected' };
  }

  async getPendingApprovals(role: string, userId: string) {
    const instances = await this.prisma.workflowInstance.findMany({
      where: {
        status: WorkflowStatus.PENDING,
      },
      include: {
        workflow: {
          include: {
            steps: true,
          },
        },
        leaveRequest: {
          include: {
            user: true,
          },
        },
      },
    });

    return instances.filter(instance => {
      const currentStep = instance.workflow.steps.find(
        s => s.order === instance.currentStep,
      );
      return currentStep && currentStep.role === role;
    });
  }

  async getWorkflows() {
    return this.prisma.workflow.findMany({
      include: {
        steps: true,
      },
    });
  }
}