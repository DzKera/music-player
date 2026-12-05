export interface Artist {
  id: number;
  name: string;
  info: string;
  photo: string | null;
}
export interface Album {
  id: number;
  name: string;
  img: string | null;
  year: number | null;
  artist?: Artist;
}
export interface Track {
  id: number;
  number: number;
  name: string;
  duration: string;
  audio: string | null;
}

export interface User {
  id: number;
  username: string;
}

export interface TrackHistory {
  id: number;
  track: {
    id: number;
    name: string;
    album?: {
      name: string;
      artist?: {
        name: string;
      };
    };
  };
  datetime: string;
}
export const formatDuration = (duration: string) => duration;
