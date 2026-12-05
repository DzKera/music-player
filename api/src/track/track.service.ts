import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Track } from './entities/track.entity.js';
import { CreateTrackDto } from './dto/create-track.dto.js';
import { UpdateTrackDto } from './dto/update-track.dto.js';

@Injectable()
export class TrackService {
  constructor(
    @InjectRepository(Track)
    private trackRepository: Repository<Track>,
  ) {}

  async create(dto: CreateTrackDto, audio?: string) {
    const lastTrack = await this.trackRepository.findOne({
      where: { album: { id: dto.albumId } },
      order: { number: 'DESC' },
    });

    const number = lastTrack ? lastTrack.number + 1 : 1;

    const track = this.trackRepository.create({
      name: dto.name,
      duration: dto.duration,
      audio: audio ?? null,
      number,
      album: { id: dto.albumId },
    });

    return await this.trackRepository.save(track);
  }

  async findAll() {
    return await this.trackRepository.find({
      relations: {
        album: true,
      },
    });
  }

  async findOne(id: number) {
    const track = await this.trackRepository.findOne({
      where: { id },
      relations: {
        album: {
          artist: true,
        },
      },
    });

    if (!track) throw new NotFoundException('трек не найден');

    return track;
  }

  async update(id: number, dto: UpdateTrackDto) {
    const track = await this.findOne(id);

    Object.assign(track, {
      name: dto.name ?? track.name,
      duration: dto.duration ?? track.duration,
    });

    return await this.trackRepository.save(track);
  }

  async remove(id: number) {
    const track = await this.findOne(id);
    return await this.trackRepository.remove(track);
  }
}
