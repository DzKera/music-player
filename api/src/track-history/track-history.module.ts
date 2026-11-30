import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Track } from '../track/entities/track.entity.js';
import { TrackHistory } from './entities/track-history.entity.js';
import { TrackHistoryController } from './track-history.controller.js';
import { TrackHistoryService } from './track-history.service.js';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([TrackHistory, Track])],
  controllers: [TrackHistoryController],
  providers: [TrackHistoryService],
})
export class TrackHistoryModule {}
