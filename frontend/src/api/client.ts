import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Only redirect on 401 for non-auth endpoints.
// Never redirect for /auth/me — that's the initial session check
// and it's expected to return 401 when logged out.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url: string = error.config?.url || '';
    const is401 = error.response?.status === 401;
    const isAuthCheck = url.includes('/auth/me') || url.includes('/auth/login');
    const alreadyOnLogin = window.location.pathname === '/login';

    if (is401 && !isAuthCheck && !alreadyOnLogin) {
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
