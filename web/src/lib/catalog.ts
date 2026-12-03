import { api } from './api';
import type { Album, Artist, Track } from './types';

export const getArtists = () => api.get<Artist[]>('/artist').then((r) => r.data);

export const getArtist = (id: string) => api.get<Artist>(`/artist/${id}`).then((r) => r.data);

export const getAlbumsByArtist = (artistId: string) =>
  api.get<Album[]>('/album', { params: { artistId } }).then((r) => r.data);

export const getAlbum = (id: string) => api.get<Album>(`/album/${id}`).then((r) => r.data);

export const getTracksByAlbum = (id: string) =>
  api.get<Track[]>(`/album/${id}/tracks`).then((r) => r.data);
