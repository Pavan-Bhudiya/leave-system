import { Controller, Get, Patch, Param, Body, UseGuards, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Roles(Role.ADMIN)
  @Get('invites')
  getAllInvites() {
    return this.usersService.getAllWithInvites();
  }

  @Roles(Role.ADMIN)
  @Patch(':id/role')
  updateRole(@Param('id') id: string, @Body('role') role: Role) {
    return this.usersService.updateRole(id, role);
  }

  @Patch('me/email')
  requestEmailChange(@Req() req: any, @Body('email') email: string) {
    return this.usersService.requestEmailChange(req.user.sub, email);
  }

  @Roles(Role.MANAGER, Role.HR)
  @Patch(':id/approve-email')
  approveEmailChange(@Param('id') id: string) {
    return this.usersService.approveEmailChange(id);
  }

  @Roles(Role.MANAGER, Role.HR, Role.ADMIN)
  @Get('email-change-requests')
  getEmailChangeRequests() {
    return this.usersService.getEmailChangeRequests();
  }
}