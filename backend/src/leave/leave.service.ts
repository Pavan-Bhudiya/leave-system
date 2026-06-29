import { Injectable,BadRequestException } from '@nestjs/common';
import{PrismaService} from '../prisma/prisma.service';
import { WorkflowService } from '../workflow/workflow.service';
import { CreateLeaveDto } from './dto/create-leave.dto';


@Injectable()
export class LeaveService {
    constructor(private prisma: PrismaService, private workflowService: WorkflowService) {}
   // create leave request and start workflow
async createLeave(userId: string, dto: CreateLeaveDto) {
    const leave = await this.prisma.leaveRequest.create({
      data: {
        userId,
        type: dto.type || 'VACATION',
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        reason: dto.reason,
        status: 'PENDING',
      },
    });
    const workflow = await this.prisma.workflow.findFirst({
      where: { name: 'Default Leave Workflow' },
      include: { steps: true },
    });

    if (!workflow) {
      throw new BadRequestException('No workflow found');
    }
    const instance = await this.workflowService.startWorkflow(
      workflow.id,
      leave.id,
    );

    return {
      message: 'Leave request submitted successfully',
      leave,
      workflowInstance: instance,
    };
  }
//get my leaves
async getMyLeaves(userId: string) {
  return this.prisma.leaveRequest.findMany({
    where: { userId },
    include: {
      workflowInstance: {
        include: {
          actions: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}
//get all leaves admin/hr
async getAllLeaves() {
  return this.prisma.leaveRequest.findMany({
    include: {
      user: true,
      workflowInstance: {
        include: {
          actions: true,
          workflow: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}
//get single leave details
async getLeaveById(id: string) {
  return this.prisma.leaveRequest.findUnique({
    where: { id },
    include: {
      user: true,
      workflowInstance: {
        include: {
          actions: {
            include: {
              user: true,
            },
          },
          workflow: {
            include: {
              steps: true,
            },
          },
        },
      },
    },
  });
}
}
