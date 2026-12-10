import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { parseFile } from 'music-metadata';

import { Album } from '../album/entities/album.entity.js';
import { isAdmin, visibleAlbum, visibleTrack } from '../common/visibility.js';
import type { User } from '../users/entities/user.entity.js';
import { Track } from './entities/track.entity.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';

@Injectable()
export class TrackService {
  constructor(
    @InjectRepository(Track)
    private trackRepository: Repository<Track>,
    @InjectRepository(Album)
    private albumRepository: Repository<Album>,
  ) {}

  async create(
    dto: CreateTrackDto,
    file: Express.Multer.File | undefined,
    user: User,
  ) {
    const albumExists = await this.albumRepository.existsBy(
      isAdmin(user)
        ? { id: dto.albumId }
        : { id: dto.albumId, ...visibleAlbum() },
    );
    if (!albumExists) {
      throw new NotFoundException('Альбом не найден или ещё не опубликован');
    }

    let duration = dto.duration;

    if (!duration && file) {
      const metadata = await parseFile(file.path);
      const seconds = Math.floor(metadata.format.duration ?? 0);

      if (seconds <= 0) {
        throw new BadRequestException('Не удалось определить длительность MP3');
      }

      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;

      duration = `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
    }

    if (!duration) {
      throw new BadRequestException('Не указана длительность композиции');
    }

    const lastTrack = await this.trackRepository.findOne({
      where: { album: { id: dto.albumId } },
      order: { number: 'DESC' },
    });

    const number = dto.number ?? (lastTrack ? lastTrack.number + 1 : 1);

    const track = this.trackRepository.create({
      name: dto.name,
      duration,
      audio: file ? `/uploads/${file.filename}` : null,
      number,
      album: { id: dto.albumId },
      isPublished: false,
    });

    return await this.trackRepository.save(track);
  }

  async findAll(user?: User) {
    return await this.trackRepository.find({
      where: isAdmin(user) ? {} : visibleTrack(),
      relations: { album: true },
    });
  }

  async findOne(id: number, user?: User) {
    const track = await this.trackRepository.findOne({
      where: isAdmin(user) ? { id } : { id, ...visibleTrack() },
      relations: { album: { artist: true } },
    });

    if (!track) throw new NotFoundException('Композиция не найдена');

    return track;
  }

  async update(id: number, dto: UpdateTrackDto) {
    const track = await this.findExisting(id);

    Object.assign(track, {
      name: dto.name ?? track.name,
      duration: dto.duration ?? track.duration,
    });

    return await this.trackRepository.save(track);
  }

  async publish(id: number) {
    const track = await this.findExisting(id);
    track.isPublished = true;
    return await this.trackRepository.save(track);
  }

  async remove(id: number) {
    await this.findExisting(id);
    await this.trackRepository.delete({ id });
    return { id };
  }

  private async findExisting(id: number) {
    const track = await this.trackRepository.findOneBy({ id });
    if (!track) throw new NotFoundException('Композиция не найдена');
    return track;
  }
}
