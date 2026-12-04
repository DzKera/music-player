import { create } from 'zustand';

import { api } from '../lib/api';
import type { User } from '../lib/types';

type AuthStatus = 'checking' | 'authenticated' | 'guest' | 'server_error';

interface AuthState {
  status: AuthStatus;
  user: User | null;

  checkSession: () => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  status: 'checking',
  user: null,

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
    const { data } = await api.post<User>('/auth/login', {
      username,
      password,
    });

    set({
      status: 'authenticated',
      user: data,
    });
  },

  register: async (username, password) => {
    await api.post('/auth/register', {
      username,
      password,
    });
  },
}));
