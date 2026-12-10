import { hash } from 'argon2';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { EntityManager } from 'typeorm';

import { ARGON_OPTIONS } from '../src/auth/argon/argon.options.js';
import dataSource from './data-source.js';
import { Album } from './album/entities/album.entity.js';
import { Artist } from './artist/entities/artist.entity.js';
import { Track } from './track/entities/track.entity.js';
import { TrackHistory } from './track-history/entities/track-history.entity.js';
import { User } from './users/entities/user.entity.js';

export const SEED_USERNAME = 'student';

const SEED_IDS = {
  artist: 9001,
  album: 9001,
  trackFirst: 9001,
  trackSecond: 9002,
  user: 9001,
  history: 9001,
} as const;

const SEED_LISTENED_AT = new Date('2026-01-15T12:00:00.000Z');

const ARTIST_PHOTO = '/uploads/seed-artist.svg';
const ALBUM_COVER = '/uploads/seed-album.svg';

function assertTrainingDatabase(): void {
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Отказ: NODE_ENV=production. Начальные данные только для учебной базы.',
    );
  }

  const allowed = process.env.SEED_ALLOWED_DATABASE?.trim();
  const current = process.env.DATABASE_NAME?.trim();

  if (!allowed) {
    throw new Error(
      'Отказ: в .env не задан SEED_ALLOWED_DATABASE (имя учебной базы). ' +
        'Без него программа не знает, что эта база учебная.',
    );
  }

  if (!current || current !== allowed) {
    throw new Error(
      `Отказ: DATABASE_NAME="${current ?? ''}" не совпадает с SEED_ALLOWED_DATABASE="${allowed}". ` +
        'Программа работает только на учебной базе.',
    );
  }
}

function readPassword(): string {
  const password = process.env.SEED_USER_PASSWORD;

  if (!password || password.length < 8 || password.length > 128) {
    throw new Error(
      'Отказ: в .env задайте SEED_USER_PASSWORD — пароль учебного пользователя (от 8 до 128 символов).',
    );
  }

  return password;
}

function svg(label: string, color: string): string {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">' +
    `<rect width="400" height="400" fill="${color}"/>` +
    '<text x="200" y="220" font-family="sans-serif" font-size="140" fill="#fff" text-anchor="middle">' +
    `${label}</text></svg>`
  );
}

function ensureImages(): void {
  const dir = join(process.cwd(), 'uploads');
  mkdirSync(dir, { recursive: true });

  const files: Record<string, string> = {
    'seed-artist.svg': svg('S', '#1677ff'),
    'seed-album.svg': svg('A', '#722ed1'),
  };

  for (const [name, content] of Object.entries(files)) {
    const path = join(dir, name);
    if (!existsSync(path)) writeFileSync(path, content);
  }
}

const log = (created: boolean, what: string) =>
  console.log(`${created ? '  создано     ' : '  уже есть    '} ${what}`);

async function seed(manager: EntityManager): Promise<void> {
  const artistExists = await manager.existsBy(Artist, { id: SEED_IDS.artist });
  if (!artistExists) {
    await manager.insert(Artist, {
      id: SEED_IDS.artist,
      name: 'Учебный исполнитель',
      info: 'Исполнитель создан программой начальных данных для проверки каталога.',
      photo: ARTIST_PHOTO,
    });
  }
  log(!artistExists, `исполнитель #${SEED_IDS.artist}`);

  const albumExists = await manager.existsBy(Album, { id: SEED_IDS.album });
  if (!albumExists) {
    await manager.insert(Album, {
      id: SEED_IDS.album,
      name: 'Учебный альбом',
      img: ALBUM_COVER,
      year: 2024,
      artist: { id: SEED_IDS.artist },
    });
  }
  log(!albumExists, `альбом #${SEED_IDS.album}`);

  const tracks = [
    {
      id: SEED_IDS.trackFirst,
      number: 1,
      name: 'Первая песня',
      duration: '3:15',
    },
    {
      id: SEED_IDS.trackSecond,
      number: 2,
      name: 'Вторая песня',
      duration: '2:48',
    },
  ];

  for (const track of tracks) {
    const exists = await manager.existsBy(Track, { id: track.id });
    if (!exists) {
      await manager.insert(Track, { ...track, album: { id: SEED_IDS.album } });
    }
    log(!exists, `композиция #${track.id} (№${track.number})`);
  }

  let userId: number;
  const existingUser = await manager.findOne(User, {
    where: { username: SEED_USERNAME },
  });

  if (existingUser) {
    userId = existingUser.id;
    log(
      false,
      `пользователь «${SEED_USERNAME}» #${userId} (пароль не меняется)`,
    );
  } else {
    const passwordHash = await hash(readPassword(), ARGON_OPTIONS);
    const idTaken = await manager.existsBy(User, { id: SEED_IDS.user });

    const result = await manager.insert(User, {
      ...(idTaken ? {} : { id: SEED_IDS.user }),
      username: SEED_USERNAME,
      passwordHash,
    });

    userId = Number(result.identifiers[0].id);
    log(true, `пользователь «${SEED_USERNAME}» #${userId}`);
  }

  const historyExists = await manager.existsBy(TrackHistory, {
    id: SEED_IDS.history,
  });
  if (!historyExists) {
    await manager.insert(TrackHistory, {
      id: SEED_IDS.history,
      userId,
      trackId: SEED_IDS.trackFirst,
      datetime: SEED_LISTENED_AT,
    });
  }
  log(!historyExists, `запись истории #${SEED_IDS.history}`);
}

async function main(): Promise<void> {
  assertTrainingDatabase();

  await dataSource.initialize();

  try {
    ensureImages();

    console.log(`База: ${process.env.DATABASE_NAME}`);
    await dataSource.transaction(seed);
    console.log('Готово.');
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
