import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  BadRequestException,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { randomUUID } from 'crypto';

import { TrackService } from './track.service.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';
import {
  AdminOnly,
  Authenticated,
  OptionalAuth,
} from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { User } from '../users/entities/user.entity.js';

@Controller('track')
export class TrackController {
  constructor(private readonly trackService: TrackService) {}

  @Post()
  @Authenticated()
  @UseInterceptors(
    FileInterceptor('audio', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req, file, callback) => {
          callback(null, `${randomUUID()}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (_req, file, callback) => {
        const isMp3 =
          file.mimetype === 'audio/mpeg' &&
          extname(file.originalname).toLowerCase() === '.mp3';

        if (!isMp3) {
          return callback(
            new BadRequestException('Разрешены только MP3-файлы'),
            false,
          );
        }

        callback(null, true);
      },
      limits: { fileSize: 20 * 1024 * 1024 },
    }),
  )
  create(
    @Body() dto: CreateTrackDto,
    @CurrentUser() user: User,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.trackService.create(dto, file, user);
  }

  @Get()
  @OptionalAuth()
  findAll(@CurrentUser() user?: User) {
    return this.trackService.findAll(user);
  }

  @Get(':id')
  @OptionalAuth()
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: User) {
    return this.trackService.findOne(id, user);
  }

  @Post(':id/publish')
  @AdminOnly()
  @HttpCode(HttpStatus.OK)
  publish(@Param('id', ParseIntPipe) id: number) {
    return this.trackService.publish(id);
  }

  @Patch(':id')
  @AdminOnly()
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTrackDto: UpdateTrackDto,
  ) {
    return this.trackService.update(id, updateTrackDto);
  }

  @Delete(':id')
  @AdminOnly()
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.trackService.remove(id);
  }
}
