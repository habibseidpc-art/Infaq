import { api } from './client';
import { Teacher, Student, Stats, Score, Ranking } from '../types';

export const adminApi = {
  getStats: () =>
    api.get<Stats>('/admin/stats').then(r => r.data),

  // Teachers
  getTeachers: () =>
    api.get<Teacher[]>('/admin/teachers').then(r => r.data),
  createTeacher: (data: { name: string; username: string; password: string }) =>
    api.post<Teacher>('/admin/teachers', data).then(r => r.data),
  updateTeacher: (id: string, data: { name?: string; username?: string; password?: string }) =>
    api.put<Teacher>(`/admin/teachers/${id}`, data).then(r => r.data),
  deleteTeacher: (id: string) =>
    api.delete(`/admin/teachers/${id}`).then(r => r.data),

  // Students
  getStudents: () =>
    api.get<Student[]>('/admin/students').then(r => r.data),
  createStudent: (data: { name: string; username: string; password: string }) =>
    api.post<Student>('/admin/students', data).then(r => r.data),
  updateStudent: (id: string, data: { name?: string; username?: string; password?: string }) =>
    api.put<Student>(`/admin/students/${id}`, data).then(r => r.data),
  deleteStudent: (id: string) =>
    api.delete(`/admin/students/${id}`).then(r => r.data),

  // Courses (Admin manages all)
  getCourses: () =>
    api.get<any[]>('/admin/courses').then(r => r.data),
  createCourse: (data: { name: string; teacherId: string }) =>
    api.post<any>('/admin/courses', data).then(r => r.data),
  updateCourse: (id: string, data: { name?: string; teacherId?: string }) =>
    api.put<any>(`/admin/courses/${id}`, data).then(r => r.data),
  deleteCourse: (id: string) =>
    api.delete(`/admin/courses/${id}`).then(r => r.data),

  // Course Enrollments
  getCourseStudents: (courseId: string) =>
    api.get<any[]>(`/admin/courses/${courseId}/students`).then(r => r.data),
  enrollStudent: (courseId: string, studentId: string) =>
    api.post(`/admin/courses/${courseId}/students`, { studentId }).then(r => r.data),
  removeStudent: (courseId: string, studentId: string) =>
    api.delete(`/admin/courses/${courseId}/students/${studentId}`).then(r => r.data),

  // Scores & Ranking
  getScores: (params?: { courseId?: string; teacherId?: string }) =>
    api.get<Score[]>('/admin/scores', { params }).then(r => r.data),
  getRanking: () =>
    api.get<Ranking[]>('/admin/ranking').then(r => r.data),
  exportRanking: () =>
    api.get('/admin/ranking/export', { responseType: 'blob' }).then(r => r.data),
};
