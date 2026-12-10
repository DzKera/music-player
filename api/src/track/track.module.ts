import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Album } from '../album/entities/album.entity.js';
import { TrackService } from './track.service.js';
import { TrackController } from './track.controller.js';
import { Track } from './entities/track.entity.js';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Track, Album])],
  controllers: [TrackController],
  providers: [TrackService],
})
export class TrackModule {}
