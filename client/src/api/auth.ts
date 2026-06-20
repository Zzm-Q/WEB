import { api } from '../utils/request';
import type { AuthResult, User } from '@greenly/shared';

export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ success: boolean; data: AuthResult }>('/auth/login', { email, password }).then(r => r.data!),
  register: (data: { email: string; password: string; name: string; phone?: string }) =>
    api.post<{ success: boolean; data: AuthResult }>('/auth/register', data).then(r => r.data!),
  me: () => api.get<{ success: boolean; data: User }>('/auth/me').then(r => r.data!),
  refresh: (token: string) =>
    api.post<{ success: boolean; data: { accessToken: string; refreshToken: string } }>('/auth/refresh', { refreshToken: token }).then(r => r.data!),
  logout: () => api.post('/auth/logout', { refreshToken: localStorage.getItem('refreshToken') }),
};
