import { Body, Controller, Post, UseGuards, UsePipes } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard.js';
import { User } from '../users/entities/user.entity.js';
import { CreateTrackHistoryDto } from './dto/create-track-history.dto.js';
import { TrackHistoryService } from './track-history.service.js';

@Controller('track-history')
@UseGuards(JwtAuthGuard)
export class TrackHistoryController {
  constructor(private readonly service: TrackHistoryService) {}

  @Post()
  create(@CurrentUser() user: User, @Body() dto: CreateTrackHistoryDto) {
    return this.service.create(user.id, dto.trackId);
  }
}
