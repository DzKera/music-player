import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { toUserResponse } from '../users/dto/user-response.dto.js';
import { User } from '../users/entities/user.entity.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { LoginDto } from '../users/dto/login-user.dto.js';
import { RegisterDto } from './dto/registor-auth.dto.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './guard/jwt-auth.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register') 
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK) 
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: User) {
    return toUserResponse(user);
  }
}
