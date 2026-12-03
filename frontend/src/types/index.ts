export type Role = 'ADMIN' | 'TEACHER' | 'STUDENT';
export type MaterialType = 'PDF' | 'VIDEO';

export interface User {
  id: string;
  name: string;
  username: string;
  role: Role;
}

export interface Teacher {
  id: string;
  name: string;
  username: string;
  createdAt: string;
}

export interface Student {
  id: string;
  name: string;
  username: string;
  createdAt: string;
}

export interface Course {
  id: string;
  name: string;
  teacherId: string;
  createdAt: string;
  updatedAt: string;
  teacher?: { id: string; name: string };
  _count?: { enrollments: number; materials: number; assessments: number };
}

export interface Material {
  id: string;
  courseId: string;
  type: MaterialType;
  title: string;
  fileUrl: string;
  publicId?: string;
  createdAt: string;
}

export interface Assessment {
  id: string;
  courseId: string;
  title: string;
  maxMark: number;
  released: boolean;
  createdAt: string;
  updatedAt: string;
  scores?: Score[];
}

export interface Score {
  id: string;
  assessmentId: string;
  studentId: string;
  mark: number;
  createdAt: string;
  updatedAt: string;
  student?: { id: string; name: string };
  assessment?: {
    id: string;
    title: string;
    maxMark: number;
    course: {
      id: string;
      name: string;
      teacher: { id: string; name: string };
    };
  };
}

export interface Advice {
  id: string;
  teacherId: string;
  courseId?: string | null;
  studentId?: string | null;
  title: string;
  message: string;
  createdAt: string;
  teacher: { id: string; name: string };
  course?: { id: string; name: string } | null;
  student?: { id: string; name: string } | null;
  reads?: any[];
  isRead?: boolean;
}

export interface Stats {
  teachers: number;
  students: number;
  courses: number;
}

export interface Ranking {
  id: string;
  name: string;
  username: string;
  total: number;
  rank: number;
}
