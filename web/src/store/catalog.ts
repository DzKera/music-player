import { create } from 'zustand';
import {
  getAlbum,
  getAlbumsByArtist,
  getArtist,
  getArtists,
  getTracksByAlbum,
} from '../lib/catalog';
import type { Album, Artist, Track } from '../lib/types';

export interface Req<T> {
  key: string | null;
  status: 'loading' | 'success' | 'error';
  data: T | null;
  error: string | null;
}

type Slice = 'artists' | 'artist' | 'albums' | 'album' | 'tracks';

interface State {
  artists: Req<Artist[]>;
  artist: Req<Artist>;
  albums: Req<Album[]>;
  album: Req<Album>;
  tracks: Req<Track[]>;
  loadArtists: () => Promise<void>;
  loadArtist: (id: string) => Promise<void>;
  loadAlbums: (artistId: string) => Promise<void>;
  loadAlbum: (id: string) => Promise<void>;
  loadTracks: (albumId: string) => Promise<void>;
}

const initial = <T>(): Req<T> => ({ key: null, status: 'loading', data: null, error: null });

const errorText = (e: any) => {
  const code = e?.response?.status;
  if (!e?.response) return 'Сервер не отвечает. Проверьте, что он запущен, и попробуйте ещё раз.';
  if (code === 404) return 'Такой записи нет в каталоге.';
  return `Сервер вернул ошибку ${code}.`;
};

const tickets: Record<string, number> = {};

export const useCatalog = create<State>()((set) => {
  const run = async (slice: Slice, key: string, fn: () => Promise<unknown>) => {
    const ticket = (tickets[slice] = (tickets[slice] ?? 0) + 1);
    set({ [slice]: { key, status: 'loading', data: null, error: null } } as Partial<State>);
    try {
      const data = await fn();
      if (tickets[slice] === ticket) {
        set({ [slice]: { key, status: 'success', data, error: null } } as Partial<State>);
      }
    } catch (e) {
      if (tickets[slice] === ticket) {
        set({
          [slice]: { key, status: 'error', data: null, error: errorText(e) },
        } as Partial<State>);
      }
    }
  };

  return {
    artists: initial(),
    artist: initial(),
    albums: initial(),
    album: initial(),
    tracks: initial(),
    loadArtists: () => run('artists', 'all', getArtists),
    loadArtist: (id) => run('artist', id, () => getArtist(id)),
    loadAlbums: (artistId) => run('albums', artistId, () => getAlbumsByArtist(artistId)),
    loadAlbum: (id) => run('album', id, () => getAlbum(id)),
    loadTracks: (albumId) => run('tracks', albumId, () => getTracksByAlbum(albumId)),
  };
});
