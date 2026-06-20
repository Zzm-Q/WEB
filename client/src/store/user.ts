import { authApi } from '../api/auth';
import type { User } from '@greenly/shared';

export const userStore = (set: any, _get: any) => ({
  user: null as User | null,
  isAuth: false,
  loading: false,

  login: async (email: string, password: string) => {
    set({ loading: true });
    try {
      const r = await authApi.login(email, password);
      localStorage.setItem('token', r.accessToken);
      localStorage.setItem('refreshToken', r.refreshToken);
      set({ user: r.user, isAuth: true, loading: false });
    } catch (e) { set({ loading: false }); throw e; }
  },

  register: async (data: { email: string; password: string; name: string; phone?: string }) => {
    set({ loading: true });
    try {
      const r = await authApi.register(data);
      localStorage.setItem('token', r.accessToken);
      localStorage.setItem('refreshToken', r.refreshToken);
      set({ user: r.user, isAuth: true, loading: false });
    } catch (e) { set({ loading: false }); throw e; }
  },

  checkAuth: async () => {
    const t = localStorage.getItem('token');
    if (!t) return set({ isAuth: false, user: null });
    try { set({ user: await authApi.me(), isAuth: true }); } catch { set({ isAuth: false, user: null }); }
  },

  logout: async () => {
    try { await authApi.logout(); } catch {}
    localStorage.removeItem('token'); localStorage.removeItem('refreshToken');
    set({ user: null, isAuth: false });
  },

  updateProfile: async (profile: any) => {
    const u = await authApi.me(); // simplified
    set({ user: u });
    return u;
  },
});
