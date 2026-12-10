import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { CookieOptions, Response } from 'express';

import { toUserResponse } from '../users/dto/user-response.dto.js';
import { User } from '../users/entities/user.entity.js';
import { LoginDto } from '../users/dto/login-user.dto.js';
import { RegisterDto } from './dto/registor-auth.dto.js';
import {
  CurrentSession,
  CurrentUser,
} from './decorators/current-user.decorator.js';
import { Session } from './entities/session.entity.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './guard/jwt-auth.guard.js';

const COOKIE_NAME = 'access_token';

const cookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === 'true',
  sameSite: 'lax',
  path: '/',
});

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { user, token } = await this.auth.login(dto);

    response.cookie(COOKIE_NAME, token, {
      ...cookieOptions(),
      maxAge: Number(process.env.JWT_EXPIRES_IN_SECONDS ?? 3600) * 1000,
    });

    return user;
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @CurrentSession() session: Session,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.auth.logout(session.id);

    response.clearCookie(COOKIE_NAME, cookieOptions());
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: User) {
    return toUserResponse(user);
  }
}