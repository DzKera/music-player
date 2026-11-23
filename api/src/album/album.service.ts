import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAlbumDto } from './dto/create-album.dto.js';
import { UpdateAlbumDto } from './dto/update-album.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Album } from './entities/album.entity.js';
import { Repository } from 'typeorm';
import { BadRequestException } from '@nestjs/common';
@Injectable()
export class AlbumService {
  constructor(
    @InjectRepository(Album)
    private albumRepository: Repository<Album>,
  ) {}
  async create(dto: CreateAlbumDto, file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Обложка альбома обязательна');
    }

    const album = this.albumRepository.create({
      name: dto.name,
      img: `/uploads/${file.filename}`,
      artist: { id: dto.artistId },
    });

    return this.albumRepository.save(album);
  }

  async findAll() {
    return await this.albumRepository.find({
      relations: { artist: true, tracks: true },
    });
  }

  async findOne(id: number) {
    const album = await this.albumRepository.findOne({
      where: { id },
      relations: { artist: true, tracks: true },
    });
    if (!album) throw new NotFoundException('альбом не найден');
    return album;
  }

  async update(id: number, dto: UpdateAlbumDto, file?: Express.Multer.File) {
    const album = await this.albumRepository.findOneBy({ id });

    if (!album) {
      throw new NotFoundException('Альбом не найден');
    }

    Object.assign(album, dto);

    if (file) {
      album.img = `/uploads/${file.filename}`;
    }

    return this.albumRepository.save(album);
  }

  async remove(id: number) {
    const album = await this.findOne(id);
    return await this.albumRepository.remove(album);
  }
}
