import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { User } from '../users/entities/user.entity.js';

import { TrackHistoryService } from './track-history.service.js';
import { CreateTrackHistoryDto } from './dto/create-track-history.dto.js';

@Controller('track-history')
@UseGuards(JwtAuthGuard)
export class TrackHistoryController {
  constructor(private readonly trackHistoryService: TrackHistoryService) {}

  @Post()
  create(@CurrentUser() user: User, @Body() dto: CreateTrackHistoryDto) {
    return this.trackHistoryService.create(user, dto.trackId);
  }

  @Get()
  findMine(@CurrentUser() user: User) {
    return this.trackHistoryService.findMine(user);
  }
}
