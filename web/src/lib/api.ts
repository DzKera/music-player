import axios from 'axios';

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 10000,
});

export const fileUrl = (path: string | null) =>
  !path ? null : path.startsWith('http') ? path : `${API_URL}${path}`;

export const getApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;

    if (Array.isArray(message)) {
      return message.join('; ');
    }

    if (typeof message === 'string') {
      return message;
    }

    if (!error.response) {
      return 'Сервер недоступен. Проверьте подключение.';
    }
  }

  return 'Произошла неизвестная ошибка';
};
