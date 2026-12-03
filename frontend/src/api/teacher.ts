import { api } from './client';
import { Course, Material, Assessment, Advice } from '../types';

export const teacherApi = {
  getCourses: () =>
    api.get<Course[]>('/teacher/courses').then((r) => r.data),
  
  createCourse: (data: { name: string }) =>
    api.post<Course>('/teacher/courses', data).then((r) => r.data),
  
  updateCourse: (id: string, data: { name: string }) =>
    api.put<Course>(`/teacher/courses/${id}`, data).then((r) => r.data),
  
  deleteCourse: (id: string) =>
    api.delete(`/teacher/courses/${id}`).then((r) => r.data),
  
  getCourseStudents: (courseId: string) =>
    api.get<any[]>(`/teacher/courses/${courseId}/students`).then((r) => r.data),
  
  enrollStudent: (courseId: string, studentId: string) =>
    api.post(`/teacher/courses/${courseId}/students`, { studentId }).then((r) => r.data),
  
  removeStudent: (courseId: string, studentId: string) =>
    api.delete(`/teacher/courses/${courseId}/students/${studentId}`).then((r) => r.data),
  
  getMaterials: (courseId: string) =>
    api.get<Material[]>(`/teacher/courses/${courseId}/materials`).then((r) => r.data),
  
  uploadMaterial: (courseId: string, formData: FormData, onProgress?: (progress: number) => void) =>
    api.post<Material>(`/teacher/courses/${courseId}/materials`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded * 100) / e.total));
        }
      },
    }).then((r) => r.data),
  
  deleteMaterial: (courseId: string, materialId: string) =>
    api.delete(`/teacher/courses/${courseId}/materials/${materialId}`).then((r) => r.data),
  
  getAssessments: (courseId: string) =>
    api.get<Assessment[]>(`/teacher/courses/${courseId}/assessments`).then((r) => r.data),
  
  createAssessment: (courseId: string, data: { title: string; maxMark: number }) =>
    api.post<Assessment>(`/teacher/courses/${courseId}/assessments`, data).then((r) => r.data),
  
  updateAssessment: (courseId: string, id: string, data: { title: string; maxMark: number }) =>
    api.put<Assessment>(`/teacher/courses/${courseId}/assessments/${id}`, data).then((r) => r.data),
  
  deleteAssessment: (courseId: string, id: string) =>
    api.delete(`/teacher/courses/${courseId}/assessments/${id}`).then((r) => r.data),
  
  updateScores: (assessmentId: string, scores: { studentId: string; mark: number }[]) =>
    api.put(`/teacher/assessments/${assessmentId}/scores`, { scores }).then((r) => r.data),
  
  releaseScores: (assessmentId: string, released: boolean) =>
    api.patch(`/teacher/assessments/${assessmentId}/release`, { released }).then((r) => r.data),
  
  getAdvice: () =>
    api.get<Advice[]>('/teacher/advice').then((r) => r.data),
  
  sendAdvice: (data: { title: string; message: string; courseId?: string; studentId?: string }) =>
    api.post<Advice>('/teacher/advice', data).then((r) => r.data),
  
  deleteAdvice: (id: string) =>
    api.delete(`/teacher/advice/${id}`).then((r) => r.data),
};
