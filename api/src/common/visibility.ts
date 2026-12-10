import type { FindOptionsWhere } from 'typeorm';

import type { Album } from '../album/entities/album.entity.js';
import type { Artist } from '../artist/entities/artist.entity.js';
import type { Track } from '../track/entities/track.entity.js';
import type { User } from '../users/entities/user.entity.js';

export const isAdmin = (user?: User | null): boolean => user?.role === 'admin';

export const visibleArtist = (): FindOptionsWhere<Artist> => ({
  isPublished: true,
});

export const visibleAlbum = (): FindOptionsWhere<Album> => ({
  isPublished: true,
  artist: { isPublished: true },
});

export const visibleTrack = (): FindOptionsWhere<Track> => ({
  isPublished: true,
  album: { isPublished: true, artist: { isPublished: true } },
});

export const isTrackVisible = (track: Track | null | undefined): boolean =>
  !!track?.isPublished &&
  !!track.album?.isPublished &&
  !!track.album.artist?.isPublished;
