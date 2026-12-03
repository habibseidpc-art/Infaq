import { api } from './client';
import { User } from '../types';

export const authApi = {
  login: (username: string, password: string) =>
    api.post<User>('/auth/login', { username, password }).then((r) => r.data),
  
  logout: () =>
    api.post('/auth/logout').then((r) => r.data),
  
  me: () =>
    api.get<User>('/auth/me').then((r) => r.data),
};
