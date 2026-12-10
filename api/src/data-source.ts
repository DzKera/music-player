import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { Artist } from './artist/entities/artist.entity.js';
import { Album } from './album/entities/album.entity.js';
import { Track } from './track/entities/track.entity.js';
import { User } from './users/entities/user.entity.js';
import { Auth } from './auth/entities/auth.entity.js';
import { TrackHistory } from './track-history/entities/track-history.entity.js';
import { Session } from '../src/auth/entities/session.entity.js';
config();

export default new DataSource({
  type: 'mysql' as const,
  host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT),
  username: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASS,
  database: process.env.DATABASE_NAME,
  entities: [Artist, Album, Track, User, Auth, TrackHistory, Session],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
});
