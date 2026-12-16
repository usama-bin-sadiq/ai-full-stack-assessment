import { Injectable, Inject, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { USER_REPOSITORY } from '../database.providers';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { Messages } from '../common/constants/messages.constant';
import { App } from '../common/constants/app.constant';

@Injectable()
export class AuthService {
  constructor(
    @Inject(USER_REPOSITORY)
    private userModel: any,
    private jwtService: JwtService,
  ) {}

  async signup(dto: SignupDto) {
    const passwordHash = await bcrypt.hash(dto.password, App.BCRYPT_SALT_ROUNDS);
    const existing = await this.userModel.findOne({ where: { email: dto.email } });

    if (existing) {
      const payload = { sub: existing.id, email: existing.email };
      const token = this.jwtService.sign(payload, { expiresIn: App.JWT_EXPIRES_IN });
      return {
        message: Messages.AUTH_LOGIN_SUCCESS,
        data: {
          accessToken: token,
          user: { id: existing.id, email: existing.email, credits: existing.credits },
        },
      };
    }

    const user = await this.userModel.create({ email: dto.email, passwordHash });

    const payload = { sub: user.id, email: user.email };
    const token = this.jwtService.sign(payload, { expiresIn: App.JWT_EXPIRES_IN });

    return {
      message: Messages.AUTH_USER_CREATED,
      data: {
        accessToken: token,
        user: { id: user.id, email: user.email, credits: user.credits },
      },
    };
  }

  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({ where: { email: dto.email } });

    if (!user) {
      await bcrypt.compare(dto.password, '$2a$10$dummyhashfortimingattackprevention');
      throw new UnauthorizedException(Messages.AUTH_INVALID_CREDENTIALS);
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException(Messages.AUTH_INVALID_CREDENTIALS);
    }

    const payload = { sub: user.id, email: user.email };
    const token = this.jwtService.sign(payload, { expiresIn: App.JWT_EXPIRES_IN });

    return {
      message: Messages.AUTH_LOGIN_SUCCESS,
      data: {
        accessToken: token,
        user: { id: user.id, email: user.email, credits: user.credits },
      },
    };
  }
}
