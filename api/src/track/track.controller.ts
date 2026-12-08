import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  BadRequestException,
} from '@nestjs/common';
import { TrackService } from './track.service.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';
import { UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { randomUUID } from 'crypto';
@Controller('track')
export class TrackController {
  constructor(private readonly trackService: TrackService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('audio', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req, file, callback) => {
          const filename = `${randomUUID()}${extname(file.originalname)}`;
          callback(null, filename);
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
      limits: {
        fileSize: 20 * 1024 * 1024,
      },
    }),
  )
  create(
    @Body() dto: CreateTrackDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.trackService.create(dto, file);
  }

  @Get()
  findAll() {
    return this.trackService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.trackService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTrackDto: UpdateTrackDto) {
    return this.trackService.update(+id, updateTrackDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.trackService.remove(+id);
  }
}
