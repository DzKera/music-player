import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ArtistService } from './artist.service.js';
import { CreateArtistDto } from './dto/create-artist.dto.js';
import { UpdateArtistDto } from './dto/update-artist.dto.js';
import { imageUpload } from '../common/image-upload.js';
import {
  AdminOnly,
  Authenticated,
  OptionalAuth
} from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { User } from '../users/entities/user.entity.js';

@Controller('artist')
export class ArtistController {
  constructor(private readonly artistService: ArtistService) {}

  @Post()
  @Authenticated()
  @UseInterceptors(FileInterceptor('photo', imageUpload()))
  create(
    @Body() dto: CreateArtistDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.artistService.create(dto, file);
  }

  @Get()
  @OptionalAuth()
  findAll(@CurrentUser() user?: User) {
    return this.artistService.findAll(user);
  }

  @Get(':id')
  @OptionalAuth()
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: User) {
    return this.artistService.findOne(id, user);
  }

  @Post(':id/publish')
  @AdminOnly()
  @HttpCode(HttpStatus.OK)
  publish(@Param('id', ParseIntPipe) id: number) {
    return this.artistService.publish(id);
  }

  @Patch(':id')
  @AdminOnly()
  @UseInterceptors(FileInterceptor('photo', imageUpload()))
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateArtistDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.artistService.update(id, dto, file);
  }

  @Delete(':id')
  @AdminOnly()
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.artistService.remove(id);
  }
}
