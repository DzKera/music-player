import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Album } from '../album/entities/album.entity.js';
import { isForeignKeyViolation } from '../common/db-errors.js';
import { isAdmin, visibleArtist } from '../common/visibility.js';
import type { User } from '../users/entities/user.entity.js';
import { CreateArtistDto } from './dto/create-artist.dto.js';
import { UpdateArtistDto } from './dto/update-artist.dto.js';
import { Artist } from './entities/artist.entity.js';

const HAS_ALBUMS =
  'Нельзя удалить исполнителя: у него есть альбомы. Сначала удалите их.';

@Injectable()
export class ArtistService {
  constructor(
    @InjectRepository(Artist)
    private artistRepository: Repository<Artist>,
    @InjectRepository(Album)
    private albumRepository: Repository<Album>,
  ) {}

  async create(dto: CreateArtistDto, file?: Express.Multer.File) {
    const artist = this.artistRepository.create({
      name: dto.name,
      info: dto.info,
      photo: file ? `/uploads/${file.filename}` : null,
      isPublished: false,
    });
    return await this.artistRepository.save(artist);
  }

  async findAll(user?: User) {
    return await this.artistRepository.find({
      where: isAdmin(user) ? {} : visibleArtist(),
      order: { name: 'ASC' },
    });
  }

  async findOne(id: number, user?: User) {
    const artist = await this.artistRepository.findOne({
      where: isAdmin(user) ? { id } : { id, ...visibleArtist() },
    });
    if (!artist) throw new NotFoundException('Артист не найден');
    return artist;
  }

  async update(id: number, dto: UpdateArtistDto, file?: Express.Multer.File) {
    const artist = await this.findExisting(id);
    Object.assign(artist, dto);
    if (file) artist.photo = `/uploads/${file.filename}`;
    return await this.artistRepository.save(artist);
  }

  async publish(id: number) {
    const artist = await this.findExisting(id);
    artist.isPublished = true;
    return await this.artistRepository.save(artist);
  }

  async remove(id: number) {
    await this.findExisting(id);

    if (await this.albumRepository.existsBy({ artist: { id } })) {
      throw new ConflictException(HAS_ALBUMS);
    }

    try {
      await this.artistRepository.delete({ id });
    } catch (error) {
      if (isForeignKeyViolation(error)) throw new ConflictException(HAS_ALBUMS);
      throw error;
    }

    return { id };
  }

  private async findExisting(id: number) {
    const artist = await this.artistRepository.findOneBy({ id });
    if (!artist) throw new NotFoundException('Артист не найден');
    return artist;
  }
}
