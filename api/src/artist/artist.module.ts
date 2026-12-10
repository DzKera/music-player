import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Album } from '../album/entities/album.entity.js';
import { ArtistService } from './artist.service.js';
import { ArtistController } from './artist.controller.js';
import { Artist } from './entities/artist.entity.js';

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Artist, Album])],
  controllers: [ArtistController],
  providers: [ArtistService],
})
export class ArtistModule {}
