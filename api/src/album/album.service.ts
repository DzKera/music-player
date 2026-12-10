import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Artist } from '../artist/entities/artist.entity.js';
import { isForeignKeyViolation } from '../common/db-errors.js';
import { isAdmin, visibleAlbum, visibleArtist } from '../common/visibility.js';
import { Track } from '../track/entities/track.entity.js';
import type { User } from '../users/entities/user.entity.js';
import { CreateAlbumDto } from './dto/create-album.dto.js';
import { UpdateAlbumDto } from './dto/update-album.dto.js';
import { Album } from './entities/album.entity.js';

const HAS_TRACKS =
  'Нельзя удалить альбом: в нём есть композиции. Сначала удалите их.';

@Injectable()
export class AlbumService {
  constructor(
    @InjectRepository(Album)
    private albumRepository: Repository<Album>,
    @InjectRepository(Track) private trackRepository: Repository<Track>,
    @InjectRepository(Artist) private artistRepository: Repository<Artist>,
  ) {}

  async create(dto: CreateAlbumDto, file: Express.Multer.File, user: User) {
    if (!file) throw new BadRequestException('Обложка альбома обязательна');

    const artistExists = await this.artistRepository.existsBy(
      isAdmin(user)
        ? { id: dto.artistId }
        : { id: dto.artistId, ...visibleArtist() },
    );
    if (!artistExists) {
      throw new NotFoundException(
        'Исполнитель не найден или ещё не опубликован',
      );
    }

    const album = this.albumRepository.create({
      name: dto.name,
      year: dto.year,
      img: `/uploads/${file.filename}`,
      artist: { id: dto.artistId },
      isPublished: false,
    });
    return this.albumRepository.save(album);
  }

  async findAll(artistId: number | undefined, user?: User) {
    const byArtist = artistId ? { artist: { id: artistId } } : {};

    return await this.albumRepository.find({
      where: isAdmin(user)
        ? byArtist
        : {
            isPublished: true,
            artist: {
              isPublished: true,
              ...(artistId ? { id: artistId } : {}),
            },
          },
      relations: { artist: true },
      order: { year: 'ASC' },
    });
  }

  async findOne(id: number, user?: User) {
    const album = await this.albumRepository.findOne({
      where: isAdmin(user) ? { id } : { id, ...visibleAlbum() },
      relations: { artist: true },
    });
    if (!album) throw new NotFoundException('Альбом не найден');
    return album;
  }

  async findTracks(id: number, user?: User) {
    await this.findOne(id, user);

    return await this.trackRepository.find({
      where: isAdmin(user)
        ? { album: { id } }
        : { album: { id }, isPublished: true },
      order: { number: 'ASC' },
    });
  }

  async update(id: number, dto: UpdateAlbumDto, file?: Express.Multer.File) {
    const album = await this.findExisting(id);

    const { artistId, ...rest } = dto;
    Object.assign(album, rest);
    if (artistId) album.artist = { id: artistId } as Artist;

    if (file) {
      album.img = `/uploads/${file.filename}`;
    }

    return this.albumRepository.save(album);
  }

  async publish(id: number) {
    const album = await this.findExisting(id);
    album.isPublished = true;
    return await this.albumRepository.save(album);
  }

  async remove(id: number) {
    await this.findExisting(id);

    if (await this.trackRepository.existsBy({ album: { id } })) {
      throw new ConflictException(HAS_TRACKS);
    }

    try {
      await this.albumRepository.delete({ id });
    } catch (error) {
      if (isForeignKeyViolation(error)) throw new ConflictException(HAS_TRACKS);
      throw error;
    }

    return { id };
  }

  private async findExisting(id: number) {
    const album = await this.albumRepository.findOneBy({ id });
    if (!album) throw new NotFoundException('Альбом не найден');
    return album;
  }
}
