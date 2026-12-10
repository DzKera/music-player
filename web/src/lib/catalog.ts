import { api } from './api';
import type { Album, Artist, CatalogKind, Track } from './types';

export const getArtists = () => api.get<Artist[]>('/artist').then((r) => r.data);

export const getArtist = (id: string) => api.get<Artist>(`/artist/${id}`).then((r) => r.data);

export const getAlbumsByArtist = (artistId: string) =>
  api.get<Album[]>('/album', { params: { artistId } }).then((r) => r.data);

export const getAlbum = (id: string) => api.get<Album>(`/album/${id}`).then((r) => r.data);

export const getTracksByAlbum = (id: string) =>
  api.get<Track[]>(`/album/${id}/tracks`).then((r) => r.data);

export const createArtist = (data: FormData) =>
  api.post<Artist>('/artist', data).then((r) => r.data);

export const createAlbum = (data: FormData) => api.post<Album>('/album', data).then((r) => r.data);

export const publishItem = (kind: CatalogKind, id: number) =>
  api.post(`/${kind}/${id}/publish`).then((r) => r.data);

export const deleteItem = (kind: CatalogKind, id: number) =>
  api.delete(`/${kind}/${id}`).then((r) => r.data);

export const createdNotice = (isAdmin: boolean, what: string) =>
  isAdmin
    ? `${what}: запись создана, но не опубликована. Опубликуйте её, чтобы она появилась в каталоге.`
    : `${what}: запись отправлена на модерацию и появится в каталоге после проверки администратором.`;
