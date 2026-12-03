import { Module } from '@nestjs/common';
import { AlbumService } from './album.service.js';
import { AlbumController } from './album.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Album } from './entities/album.entity.js';
import { Track } from '../track/entities/track.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Album, Track])],
  controllers: [AlbumController],
  providers: [AlbumService],
})
export class AlbumModule {}
