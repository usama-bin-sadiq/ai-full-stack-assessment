import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Messages } from '../common/constants/messages.constant';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('balance')
  @UseGuards(JwtAuthGuard)
  async getBalance(@Request() req) {
    const balance = await this.usersService.getBalance(req.user.id);
    return {
      message: Messages.CREDITS_BALANCE_FETCHED,
      data: { credits: balance },
    };
  }
}
