import { api } from './client';
import { Course, Advice } from '../types';

export const studentApi = {
  getCourses: () =>
    api.get<Course[]>('/student/courses').then((r) => r.data),
  
  getCourse: (id: string) =>
    api.get<any>(`/student/courses/${id}`).then((r) => r.data),
  
  getSummary: () =>
    api.get<{ total: number; rank: number; scores: any[] }>('/student/summary').then((r) => r.data),
  
  getAdvice: () =>
    api.get<Advice[]>('/student/advice').then((r) => r.data),
  
  markAdviceRead: (id: string) =>
    api.patch(`/student/advice/${id}/read`).then((r) => r.data),
  
  getUnreadCount: () =>
    api.get<{ count: number }>('/student/advice/unread-count').then((r) => r.data),
};
