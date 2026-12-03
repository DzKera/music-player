import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateAlbumDto } from './dto/create-album.dto.js';
import { UpdateAlbumDto } from './dto/update-album.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Album } from './entities/album.entity.js';
import { Repository } from 'typeorm';
import { BadRequestException } from '@nestjs/common';
import { Track } from '../track/entities/track.entity.js';

@Injectable()
export class AlbumService {
  constructor(
    @InjectRepository(Album)
    private albumRepository: Repository<Album>,
    @InjectRepository(Track) private trackRepository: Repository<Track>,
  ) {}

  async create(dto: CreateAlbumDto, file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Обложка альбома обязательна');
    const album = this.albumRepository.create({
      name: dto.name,
      year: dto.year,
      img: `/uploads/${file.filename}`,
      artist: { id: dto.artistId },
    });
    return this.albumRepository.save(album);
  }

  async findAll(artistId?: number) {
    return await this.albumRepository.find({
      where: artistId ? { artist: { id: artistId } } : {},
      relations: { artist: true, tracks: true },
      order: { year: 'ASC', tracks: { number: 'ASC' } },
    });
  }

  async findOne(id: number) {
    const album = await this.albumRepository.findOne({
      where: { id },
      relations: { artist: true, tracks: true },
      order: { tracks: { number: 'ASC' } },
    });
    if (!album) throw new NotFoundException('Альбом не найден');
    return album;
  }

  async findTracks(id: number) {
    if (!(await this.albumRepository.existsBy({ id }))) {
      throw new NotFoundException('Альбом не найден');
    }
    return await this.trackRepository.find({
      where: { album: { id } },
      order: { number: 'ASC' },
    });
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
