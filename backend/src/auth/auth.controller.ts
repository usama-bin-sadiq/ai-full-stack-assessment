import {
  Controller,
  Post,
  Body,
  Res,
  UseGuards,
  Request,
  HttpCode,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { Response } from 'express';
import { randomBytes } from 'crypto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { Messages } from '../common/constants/messages.constant';

function getIsSecure(): boolean {
  return process.env.NODE_ENV === 'production';
}

function getSameSite(): 'strict' | 'lax' | 'none' {
  if (process.env.COOKIE_SAME_SITE === 'strict') return 'strict';
  if (process.env.COOKIE_SAME_SITE === 'lax') return 'lax';
  if (process.env.COOKIE_SAME_SITE === 'none') return 'none';
  // Separate FE/BE domains in production require SameSite=None + Secure.
  return process.env.NODE_ENV === 'production' ? 'none' : 'strict';
}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')
  @HttpCode(201)
  async signup(
    @Body() dto: SignupDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.signup(dto);
    this.setAuthCookies(res, result.data.accessToken);
    return result;
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(dto);
    this.setAuthCookies(res, result.data.accessToken);
    return result;
  }

  @Post('logout')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  async logout(@Res({ passthrough: true }) res: Response) {
    const isSecure = getIsSecure();
    const sameSite = getSameSite();
    res.cookie('token', '', {
      httpOnly: true,
      secure: isSecure,
      sameSite,
      path: '/',
      expires: new Date(0),
    });
    res.cookie('csrf_token', '', {
      httpOnly: false,
      secure: isSecure,
      sameSite,
      path: '/',
      expires: new Date(0),
    });
    return { message: Messages.AUTH_LOGOUT };
  }

  private setAuthCookies(res: Response, accessToken: string) {
    const csrfToken = randomBytes(32).toString('hex');
    const isSecure = getIsSecure();
    const sameSite = getSameSite();

    // JWT access token: HttpOnly, 1 hour
    res.cookie('token', accessToken, {
      httpOnly: true,
      secure: isSecure,
      sameSite,
      path: '/',
      maxAge: 60 * 60 * 1000,
    });

    // CSRF token: readable by JS for double-submit pattern
    res.cookie('csrf_token', csrfToken, {
      httpOnly: false,
      secure: isSecure,
      sameSite,
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }
}
