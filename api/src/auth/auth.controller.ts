import { Body, Controller, Post, UsePipes } from '@nestjs/common';
import { RegisterDto } from './dto/registor-auth.dto.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register') 
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }
}