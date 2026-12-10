import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { AlbumService } from './album.service.js';
import { CreateAlbumDto } from './dto/create-album.dto.js';
import { UpdateAlbumDto } from './dto/update-album.dto.js';
import { imageUpload } from '../common/image-upload.js';
import {
  AdminOnly,
  Authenticated,
  OptionalAuth,
} from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { User } from '../users/entities/user.entity.js';

@Controller('album')
export class AlbumController {
  constructor(private readonly albumService: AlbumService) {}

  @Post()
  @Authenticated()
  @UseInterceptors(FileInterceptor('img', imageUpload()))
  create(
    @Body() dto: CreateAlbumDto,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: User,
  ) {
    return this.albumService.create(dto, file, user);
  }

  @Get()
  @OptionalAuth()
  findAll(
    @Query('artistId', new ParseIntPipe({ optional: true })) artistId?: number,
    @CurrentUser() user?: User,
  ) {
    return this.albumService.findAll(artistId, user);
  }

  @Get(':id')
  @OptionalAuth()
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: User) {
    return this.albumService.findOne(id, user);
  }

  @Get(':id/tracks')
  @OptionalAuth()
  findTracks(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user?: User,
  ) {
    return this.albumService.findTracks(id, user);
  }

  @Post(':id/publish')
  @AdminOnly()
  @HttpCode(HttpStatus.OK)
  publish(@Param('id', ParseIntPipe) id: number) {
    return this.albumService.publish(id);
  }

  @Patch(':id')
  @AdminOnly()
  @UseInterceptors(FileInterceptor('img', imageUpload()))
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAlbumDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.albumService.update(id, dto, file);
  }

  @Delete(':id')
  @AdminOnly()
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.albumService.remove(id);
  }
}
