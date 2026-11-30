import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Track } from '../track/entities/track.entity.js';
import { TrackHistory } from './entities/track-history.entity.js';

@Injectable()
export class TrackHistoryService {
  constructor(
    @InjectRepository(TrackHistory)
    private readonly history: Repository<TrackHistory>,
    @InjectRepository(Track)
    private readonly tracks: Repository<Track>,
  ) {}

  async create(userId: number, trackId: number): Promise<TrackHistory> {
    if (!(await this.tracks.existsBy({ id: trackId }))) {
      throw new NotFoundException(`Трек ${trackId} не найден`);
    }

      return await this.history.save(this.history.create({ userId, trackId }));
  }
}
