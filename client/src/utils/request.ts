import axios from 'axios';

const req = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
});

req.interceptors.request.use(c => {
  const t = localStorage.getItem('token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

let refreshing = false;
let queue: Array<{ resolve: Function; reject: Function }> = [];

function drain(err: any, token?: string | null) {
  queue.forEach(({ resolve, reject }) => err ? reject(err) : resolve(token));
  queue = [];
}

req.interceptors.response.use(
  r => r,
  async e => {
    const orig = e.config;
    if (e.response?.status === 401 && !orig._retry) {
      if (refreshing) return new Promise((resolve, reject) => queue.push({ resolve, reject })).then(t => req({ ...orig, headers: { ...orig.headers, Authorization: `Bearer ${t}` } }));
      orig._retry = true; refreshing = true;
      const rt = localStorage.getItem('refreshToken');
      if (rt) {
        try {
          const { data } = await axios.post(`${import.meta.env.VITE_API_BASE_URL || '/api'}/auth/refresh`, { refreshToken: rt });
          if (data.success) {
            localStorage.setItem('token', data.data.accessToken);
            localStorage.setItem('refreshToken', data.data.refreshToken);
            drain(null, data.data.accessToken); refreshing = false;
            return req({ ...orig, headers: { ...orig.headers, Authorization: `Bearer ${data.data.accessToken}` } });
          }
        } catch {}
      }
      drain(new Error('expired'), null); refreshing = false;
      localStorage.removeItem('token'); localStorage.removeItem('refreshToken');
    }
    return Promise.reject(e);
  }
);

export const api = {
  get: <T = any>(u: string, c?: any) => req.get<T>(u, c).then(r => r.data),
  post: <T = any>(u: string, d?: any, c?: any) => req.post<T>(u, d, c).then(r => r.data),
  put: <T = any>(u: string, d?: any, c?: any) => req.put<T>(u, d, c).then(r => r.data),
  delete: <T = any>(u: string, c?: any) => req.delete<T>(u, c).then(r => r.data),
};
export default req;
