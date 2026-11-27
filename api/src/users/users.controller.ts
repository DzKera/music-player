import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard.js';
import { toUserResponse } from './dto/user-response.dto.js';
import { User } from './entities/user.entity.js';
import { UsersService } from './users.service.js';

const MAX_INT = 2_147_483_647;

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  me(@CurrentUser() user: User) {
    return toUserResponse(user);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const user = id > 0 && id <= MAX_INT ? await this.users.findById(id) : null;
    if (!user) throw new NotFoundException(`Пользователь ${id} не найден`);
    return toUserResponse(user);
  }
}