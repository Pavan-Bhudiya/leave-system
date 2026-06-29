import { Controller, Post, Get, Body, Req, UseGuards, Param } from '@nestjs/common';
import { LeaveService } from './leave.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('leave')
export class LeaveController {
  constructor(private leaveService: LeaveService) {}

  // apply leave
  @UseGuards(JwtAuthGuard)
  @Post()
  createLeave(@Req() req: any, @Body() dto: any) {
    return this.leaveService.createLeave(req.user.sub, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  getMyLeaves(@Req() req: any) {
    return this.leaveService.getMyLeaves(req.user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Get('all')
  getAllLeaves() {
    return this.leaveService.getAllLeaves();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  getLeave(@Param('id') id: string) {
    return this.leaveService.getLeaveById(id);
  }
}
