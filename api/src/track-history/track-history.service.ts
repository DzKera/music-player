import { Injectable, NotFoundException } from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../users/entities/user.entity.js';
import { Track } from '../track/entities/track.entity.js';
import { TrackHistory } from './entities/track-history.entity.js';

@Injectable()
export class TrackHistoryService {
  constructor(
    @InjectRepository(TrackHistory)
    private readonly historyRepository: Repository<TrackHistory>,

    @InjectRepository(Track)
    private readonly trackRepository: Repository<Track>,
  ) {}

  async create(user: User, trackId: number) {
    const track = await this.trackRepository.findOne({
      where: { id: trackId },
    });

    if (!track) {
      throw new NotFoundException('Композиция не найдена');
    }

    const history = this.historyRepository.create({
      userId: user.id,
      trackId,
    });

    return this.historyRepository.save(history);
  }

  findMine(user: User) {
    return this.historyRepository.find({
      where: {
        userId: user.id,
      },
      relations: {
        track: {
          album: {
            artist: true,
          },
        },
      },
      order: {
        datetime: 'DESC',
        id: 'DESC',
      },
    });
  }
}
