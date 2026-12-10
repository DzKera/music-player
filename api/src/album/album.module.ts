import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Artist } from '../artist/entities/artist.entity.js';
import { Track } from '../track/entities/track.entity.js';
import { AlbumService } from './album.service.js';
import { AlbumController } from './album.controller.js';
import { Album } from './entities/album.entity.js';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Album, Track, Artist])],
  controllers: [AlbumController],
  providers: [AlbumService],
})
export class AlbumModule {}
