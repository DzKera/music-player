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

  async create(createArtistDto: CreateArtistDto) {
    const artist = this.artistRepository.create(createArtistDto);
    return await this.artistRepository.save(artist);
  }

  async findAll() {
    return await this.artistRepository.find({
      relations: { albums: true },
    });
  }

  async findOne(id: number) {
    const artist = await this.artistRepository.findOne({
      where: { id },
      relations: { albums: true },
    });

    if (!artist) {
      throw new NotFoundException('Артист не найден');
    }
    return artist;
  }

  async update(id: number, updateArtistDto: UpdateArtistDto) {
    const artist = await this.findOne(id);
    Object.assign(artist, updateArtistDto);

    return await this.artistRepository.save(artist);
  }

  async remove(id: number) {
    const artist = await this.findOne(id);
    return await this.artistRepository.remove(artist);
  }
}
