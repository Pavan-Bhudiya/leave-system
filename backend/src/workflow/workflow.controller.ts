import { Controller, Post, Get, Body, Req, UseGuards, Query } from '@nestjs/common';
import { WorkflowService } from './workflow.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';

@Controller('workflow')
export class WorkflowController {
  constructor(private workflowService: WorkflowService) {}

  @UseGuards(JwtAuthGuard)
  @Post('approve')
  approve(@Body('instanceId') instanceId: string, @Req() req: any) {
    return this.workflowService.approve(instanceId, req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Post('reject')
  reject(
    @Body('instanceId') instanceId: string,
    @Body('comment') comment: string,
    @Req() req: any,
  ) {
    return this.workflowService.reject(instanceId, req.user, comment);
  }

  @UseGuards(JwtAuthGuard)
  @Get('pending')
  getPendingApprovals(@Req() req: any) {
    return this.workflowService.getPendingApprovals(req.user.role, req.user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Get('workflows')
  getWorkflows(@Req() req: any) {
    return this.workflowService.getWorkflows();
  }
}