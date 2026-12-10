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
import { User, type UserRole } from './users/entities/user.entity.js';

export const SEED_USERNAME = 'student';
export const SEED_ADMIN_USERNAME = 'admin';

const SEED_IDS = {
  artist: 9001,
  artistHidden: 9002,
  album: 9001,
  albumHidden: 9002,
  trackFirst: 9001,
  trackSecond: 9002,
  trackInHiddenAlbum: 9003,
  trackHidden: 9004,
  user: 9001,
  admin: 9002,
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

function readPassword(envName: string, whose: string): string {
  const password = process.env[envName];

  if (!password || password.length < 8 || password.length > 128) {
    throw new Error(
      `Отказ: в .env задайте ${envName} — пароль ${whose} (от 8 до 128 символов).`,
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

/**
 * Создаёт пользователя, только если такого логина ещё нет.
 * Существующему пользователю не меняются ни пароль, ни роль:
 * повторный запуск не повышает права.
 */
async function ensureUser(
  manager: EntityManager,
  options: {
    username: string;
    role: UserRole;
    preferredId: number;
    passwordEnv: string;
    whose: string;
  },
): Promise<number> {
  const existing = await manager.findOne(User, {
    where: { username: options.username },
  });

  if (existing) {
    log(
      false,
      `пользователь «${options.username}» #${existing.id}, роль ${existing.role} (пароль и роль не меняются)`,
    );
    return existing.id;
  }

  const passwordHash = await hash(
    readPassword(options.passwordEnv, options.whose),
    ARGON_OPTIONS,
  );
  const idTaken = await manager.existsBy(User, { id: options.preferredId });

  const result = await manager.insert(User, {
    ...(idTaken ? {} : { id: options.preferredId }),
    username: options.username,
    passwordHash,
    role: options.role,
  });

  const id = Number(result.identifiers[0].id);
  log(true, `пользователь «${options.username}» #${id}, роль ${options.role}`);
  return id;
}

async function seed(manager: EntityManager): Promise<void> {
  // Набор нарочно смешанный, чтобы проверить отбор:
  //  - исполнитель 9001, альбом 9001, композиции 9001–9002 — опубликованы;
  //  - альбом 9002 скрыт, а его композиция 9003 опубликована —
  //    в каталоге её нет из-за альбома;
  //  - композиция 9004 скрыта в опубликованном альбоме;
  //  - исполнитель 9002 ждёт модерации.
  const artists = [
    {
      id: SEED_IDS.artist,
      name: 'Учебный исполнитель',
      info: 'Исполнитель создан программой начальных данных для проверки каталога.',
      photo: ARTIST_PHOTO,
      isPublished: true,
    },
    {
      id: SEED_IDS.artistHidden,
      name: 'Исполнитель на модерации',
      info: 'Не опубликован: виден только администратору.',
      photo: null,
      isPublished: false,
    },
  ];

  for (const artist of artists) {
    const exists = await manager.existsBy(Artist, { id: artist.id });
    if (!exists) await manager.insert(Artist, artist);
    log(
      !exists,
      `исполнитель #${artist.id} (${artist.isPublished ? 'опубликован' : 'не опубликован'})`,
    );
  }

  const albums = [
    {
      id: SEED_IDS.album,
      name: 'Учебный альбом',
      year: 2024,
      isPublished: true,
    },
    {
      id: SEED_IDS.albumHidden,
      name: 'Альбом на модерации',
      year: 2025,
      isPublished: false,
    },
  ];

  for (const album of albums) {
    const exists = await manager.existsBy(Album, { id: album.id });
    if (!exists) {
      await manager.insert(Album, {
        ...album,
        img: ALBUM_COVER,
        artist: { id: SEED_IDS.artist },
      });
    }
    log(
      !exists,
      `альбом #${album.id} (${album.isPublished ? 'опубликован' : 'не опубликован'})`,
    );
  }

  const tracks = [
    {
      id: SEED_IDS.trackFirst,
      albumId: SEED_IDS.album,
      number: 1,
      name: 'Первая песня',
      duration: '3:15',
      isPublished: true,
    },
    {
      id: SEED_IDS.trackSecond,
      albumId: SEED_IDS.album,
      number: 2,
      name: 'Вторая песня',
      duration: '2:48',
      isPublished: true,
    },
    {
      id: SEED_IDS.trackHidden,
      albumId: SEED_IDS.album,
      number: 3,
      name: 'Песня на модерации',
      duration: '4:02',
      isPublished: false,
    },
    {
      id: SEED_IDS.trackInHiddenAlbum,
      albumId: SEED_IDS.albumHidden,
      number: 1,
      name: 'Опубликована, но альбом скрыт',
      duration: '3:30',
      isPublished: true,
    },
  ];

  for (const { albumId, ...track } of tracks) {
    const exists = await manager.existsBy(Track, { id: track.id });
    if (!exists) {
      await manager.insert(Track, { ...track, album: { id: albumId } });
    }
    log(
      !exists,
      `композиция #${track.id} (№${track.number}, ${track.isPublished ? 'опубликована' : 'не опубликована'})`,
    );
  }

  const userId = await ensureUser(manager, {
    username: SEED_USERNAME,
    role: 'user',
    preferredId: SEED_IDS.user,
    passwordEnv: 'SEED_USER_PASSWORD',
    whose: 'учебного пользователя',
  });

  await ensureUser(manager, {
    username: SEED_ADMIN_USERNAME,
    role: 'admin',
    preferredId: SEED_IDS.admin,
    passwordEnv: 'SEED_ADMIN_PASSWORD',
    whose: 'учебного администратора',
  });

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
