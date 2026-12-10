import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import { Session } from './entities/session.entity.js';

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(Session)
    private readonly sessions: Repository<Session>,
  ) {}

  async create(userId: number, ttlSeconds: number): Promise<Session> {
    await this.sessions.delete({ userId, expiresAt: LessThan(new Date()) });

    return this.sessions.save(
      this.sessions.create({
        userId,
        expiresAt: new Date(Date.now() + ttlSeconds * 1000),
      }),
    );
  }

  find(id: string, userId: number): Promise<Session | null> {
    return this.sessions.findOne({ where: { id, userId } });
  }

  async end(id: string): Promise<void> {
    await this.sessions.delete({ id });
  }
}
