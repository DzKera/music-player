import { create } from 'zustand';

import { api } from '../lib/api';
import type { User } from '../lib/types';

type AuthStatus = 'checking' | 'authenticated' | 'guest' | 'server_error';

interface LoginResponse {
  user: User;
  token?: string;
}

interface AuthState {
  status: AuthStatus;
  user: User | null;
  isLoggingOut: boolean;

  checkSession: () => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuth = create<AuthState>((set, get) => ({
  status: 'checking',
  user: null,
  isLoggingOut: false,

  checkSession: async () => {
    set({ status: 'checking' });

    try {
      const { data } = await api.get<User>('/auth/me');

      set({
        status: 'authenticated',
        user: data,
      });
    } catch (error: any) {
      if (error?.response?.status === 401) {
        set({
          status: 'guest',
          user: null,
        });
      } else {
        set({
          status: 'server_error',
          user: null,
        });
      }
    }
  },

  login: async (username, password) => {
    const { data } = await api.post<User | LoginResponse>('/auth/login', {
      username,
      password,
    });

    const user = 'user' in data ? data.user : data;

    set({
      status: 'authenticated',
      user,
    });
  },

  register: async (username, password) => {
    await api.post('/auth/register', {
      username,
      password,
    });
  },

  logout: async () => {
    if (get().isLoggingOut) return;

    set({ isLoggingOut: true });

    try {
      await api.post('/auth/logout');

      set({
        status: 'guest',
        user: null,
      });
    } finally {
      set({ isLoggingOut: false });
    }
  },
}));
