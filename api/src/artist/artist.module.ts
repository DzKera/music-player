import { Module } from '@nestjs/common';
import { ArtistService } from './artist.service.js';
import { ArtistController } from './artist.controller.js';
import { Artist } from './entities/artist.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Artist])],
  controllers: [ArtistController],
  providers: [ArtistService],
})
export class ArtistModule {}
