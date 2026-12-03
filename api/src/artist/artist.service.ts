import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateArtistDto } from './dto/create-artist.dto.js';
import { UpdateArtistDto } from './dto/update-artist.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Artist } from './entities/artist.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class ArtistService {
  constructor(
    @InjectRepository(Artist)
    private artistRepository: Repository<Artist>,
  ) {}

  async create(dto: CreateArtistDto, file?: Express.Multer.File) {
    const artist = this.artistRepository.create({
      ...dto,
      photo: file ? `/uploads/${file.filename}` : null,
    });
    return await this.artistRepository.save(artist);
  }

  async findAll() {
    return await this.artistRepository.find({
      relations: { albums: true },
      order: { name: 'ASC', albums: { year: 'ASC' } },
    });
  }

  async findOne(id: number) {
    const artist = await this.artistRepository.findOne({
      where: { id },
      relations: { albums: true },
      order: { albums: { year: 'ASC' } },
    });
    if (!artist) throw new NotFoundException('Артист не найден');
    return artist;
  }

  async update(id: number, dto: UpdateArtistDto, file?: Express.Multer.File) {
    const artist = await this.findOne(id);
    Object.assign(artist, dto);
    if (file) artist.photo = `/uploads/${file.filename}`;
    return await this.artistRepository.save(artist);
  }

  async remove(id: number) {
    const artist = await this.findOne(id);
    return await this.artistRepository.remove(artist);
  }
}
