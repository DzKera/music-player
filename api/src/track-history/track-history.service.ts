import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from '../users/entities/user.entity.js';
import { Track } from '../track/entities/track.entity.js';
import { isAdmin, isTrackVisible, visibleTrack } from '../common/visibility.js';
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
      where: isAdmin(user)
        ? { id: trackId }
        : { id: trackId, ...visibleTrack() },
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
  async findMine(user: User) {
    const entries = await this.historyRepository.find({
      where: { userId: user.id },
      relations: { track: { album: { artist: true } } },
      order: { datetime: 'DESC', id: 'DESC' },
    });

    const admin = isAdmin(user);

    return entries.map(({ id, datetime, track }) =>
      admin || isTrackVisible(track)
        ? { id, datetime, hidden: false, track }
        : { id, datetime, hidden: true, track: null },
    );
  }
}
