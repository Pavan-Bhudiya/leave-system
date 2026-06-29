import { Body, Controller, Post, Patch, Req, Get, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UsersService } from '../users/users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto.email, registerDto.password, registerDto.name);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto, @Req() req: any, @Res() res: any) {
    const token = await this.authService.login(loginDto.email, loginDto.password);
    res
      .cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000,
      })
      .json({ message: 'Logged in successfully' });
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Req() req: any) {
    const user = await this.usersService.findById(req.user.sub);
    return {
      id: user?.id,
      email: user?.email,
      name: user?.name,
      role: user?.role,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('invite')
  async invite(@Body() body: { email: string; role: string }) {
    return this.usersService.createInvitation(body.email, body.role as any);
  }

  @Post('accept-invite')
  async acceptInvite(@Body() body: { token: string; password: string }, @Res() res: any) {
    const user = await this.usersService.findByInvitationToken(body.token);
    if (!user) {
      return res.status(400).json({ error: 'Invalid invitation token' });
    }
    const isExpired = (user as any).expired;
    if (isExpired) {
      return res.status(400).json({ error: 'Invitation expired. Contact admin to regenerate.' });
    }
    const hashed = await bcrypt.hash(body.password, 10);
    const updatedUser = await this.usersService.acceptInvitation(body.token, hashed);
    const token = this.jwtService.sign({ sub: updatedUser.id, email: updatedUser.email, role: updatedUser.role });
    res
      .cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000,
      })
      .json({ message: 'Invitation accepted successfully' });
  }

  @Post('request-invite-regen')
  async requestRegen(@Body() body: { email: string; message: string }) {
    return this.usersService.requestInviteRegeneration(body.email, body.message);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me/password')
  async changePassword(@Req() req: any, @Body() body: { currentPassword: string; newPassword: string }) {
    const user = await this.usersService.findById(req.user.sub);
    if (!user) {
      throw new Error('User not found');
    }

    const isValid = await bcrypt.compare(body.currentPassword, user.password);
    if (!isValid) {
      return { error: 'Current password is incorrect' };
    }

    const hashed = await bcrypt.hash(body.newPassword, 10);
    return this.usersService.changePassword(req.user.sub, hashed);
  }

  @Post('logout')
  async logout(@Res() res: any) {
    res.clearCookie('token').json({ message: 'Logged out successfully' });
  }
}
