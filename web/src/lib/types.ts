export type Role = 'user' | 'admin';

export type CatalogKind = 'artist' | 'album' | 'track';

export interface Artist {
  id: number;
  name: string;
  info: string;
  photo: string | null;
  isPublished: boolean;
}
export interface Album {
  id: number;
  name: string;
  img: string | null;
  year: number | null;
  isPublished: boolean;
  artist?: Artist;
}
export interface Track {
  id: number;
  number: number;
  name: string;
  duration: string;
  audio: string | null;
  isPublished: boolean;
}

export interface User {
  id: number;
  username: string;
  role: Role;
}

export interface TrackHistory {
  id: number;
  datetime: string;
  hidden: boolean;
  track: {
    id: number;
    name: string;
    album?: {
      name: string;
      artist?: {
        name: string;
      };
    };
  } | null;
}
export const formatDuration = (duration: string) => duration;