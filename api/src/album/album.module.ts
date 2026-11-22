import { Module } from '@nestjs/common';
import { AlbumService } from './album.service.js';
import { AlbumController } from './album.controller.js';

@Module({
  controllers: [AlbumController],
  providers: [AlbumService],
})
export class AlbumModule {}
