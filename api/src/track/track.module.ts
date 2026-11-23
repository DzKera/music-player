import { Module } from '@nestjs/common';
import { TrackService } from './track.service.js';
import { TrackController } from './track.controller.js';
import { Track } from './entities/track.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Track])],
  controllers: [TrackController],
  providers: [TrackService],
})
export class TrackModule {}
