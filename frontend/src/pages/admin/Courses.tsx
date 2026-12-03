import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import { adminApi } from '../../api/admin';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import { ListSkeleton } from '../../components/LoadingSkeleton';

const courseSchema = z.object({
  name: z.string().min(1, 'Course name is required'),
  teacherId: z.string().min(1, 'Please select a teacher'),
});
type CourseForm = z.infer<typeof courseSchema>;

export default function AdminCourses() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any>(null);
  const [deletingCourse, setDeletingCourse] = useState<any>(null);
  const [managingCourse, setManagingCourse] = useState<any>(null);
  const [selectedStudentId, setSelectedStudentId] = useState('');

  const { data: courses, isLoading } = useQuery({ queryKey: ['admin', 'courses'], queryFn: adminApi.getCourses });
  const { data: teachers } = useQuery({ queryKey: ['admin', 'teachers'], queryFn: adminApi.getTeachers });
  const { data: allStudents } = useQuery({ queryKey: ['admin', 'students'], queryFn: adminApi.getStudents });
  const { data: courseStudents } = useQuery({
    queryKey: ['admin', 'course', managingCourse?.id, 'students'],
    queryFn: () => adminApi.getCourseStudents(managingCourse.id),
    enabled: !!managingCourse,
  });

  const createForm = useForm<CourseForm>({ resolver: zodResolver(courseSchema) });
  const editForm = useForm<CourseForm>({ resolver: zodResolver(courseSchema) });

  React.useEffect(() => {
    if (editingCourse) editForm.reset({ name: editingCourse.name, teacherId: editingCourse.teacher?.id || '' });
  }, [editingCourse, editForm]);

  const createMutation = useMutation({
    mutationFn: adminApi.createCourse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
      toast.success('Course created');
      setIsCreateOpen(false);
      createForm.reset();
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => adminApi.updateCourse(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
      toast.success('Course updated');
      setEditingCourse(null);
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteCourse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
      toast.success('Course deleted');
      setDeletingCourse(null);
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed'),
  });

  const enrollMutation = useMutation({
    mutationFn: ({ courseId, studentId }: any) => adminApi.enrollStudent(courseId, studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'course', managingCourse?.id, 'students'] });
      toast.success('Student enrolled');
      setSelectedStudentId('');
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Already enrolled'),
  });

  const removeMutation = useMutation({
    mutationFn: ({ courseId, studentId }: any) => adminApi.removeStudent(courseId, studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'course', managingCourse?.id, 'students'] });
      toast.success('Student removed');
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed'),
  });

  const availableStudents = allStudents?.filter(
    s => !courseStudents?.some((e: any) => e.id === s.id)
  ) || [];

  if (isLoading) return <div><h1 className="text-2xl font-bold mb-6">Courses</h1><ListSkeleton /></div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Courses</h1>
        <button onClick={() => setIsCreateOpen(true)} className="btn-primary">+ New Course</button>
      </div>

      {!courses?.length ? (
        <EmptyState message="No courses yet. Create the first one!" icon="📚" />
      ) : (
        <>
          {/* Mobile cards */}
          <div className="block md:hidden space-y-3">
            {courses.map((course: any) => (
              <div key={course.id} className="card">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold">{course.name}</h3>
                    <p className="text-sm text-gray-500">👨‍🏫 {course.teacher?.name || 'No teacher'}</p>
                    <div className="flex gap-3 text-xs text-gray-400 mt-1">
                      <span>👨‍🎓 {course._count?.enrollments ?? 0}</span>
                      <span>📄 {course._count?.materials ?? 0}</span>
                      <span>📝 {course._count?.assessments ?? 0}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 text-sm">
                    <button onClick={() => setManagingCourse(course)} className="text-green-600">Students</button>
                    <button onClick={() => setEditingCourse(course)} className="text-blue-600">Edit</button>
                    <button onClick={() => setDeletingCourse(course)} className="text-red-600">Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block card overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Course</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Teacher</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Students</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Materials</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Assessments</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((course: any) => (
                  <tr key={course.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{course.name}</td>
                    <td className="py-3 px-4 text-gray-600">{course.teacher?.name || <span className="text-gray-400 italic">None</span>}</td>
                    <td className="py-3 px-4 text-center">{course._count?.enrollments ?? 0}</td>
                    <td className="py-3 px-4 text-center">{course._count?.materials ?? 0}</td>
                    <td className="py-3 px-4 text-center">{course._count?.assessments ?? 0}</td>
                    <td className="py-3 px-4 text-right space-x-3">
                      <button onClick={() => setManagingCourse(course)} className="text-green-600 hover:underline text-sm">Students</button>
                      <button onClick={() => setEditingCourse(course)} className="text-blue-600 hover:underline text-sm">Edit</button>
                      <button onClick={() => setDeletingCourse(course)} className="text-red-600 hover:underline text-sm">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Create Course Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => { setIsCreateOpen(false); createForm.reset(); }} title="New Course">
        <form onSubmit={createForm.handleSubmit(d => createMutation.mutate(d))} className="space-y-4">
          <div>
            <label className="label">Course Name</label>
            <input {...createForm.register('name')} className="input" placeholder="e.g. Quran Recitation" />
            {createForm.formState.errors.name && <p className="text-red-500 text-sm">{String(createForm.formState.errors.name.message)}</p>}
          </div>
          <div>
            <label className="label">Assign Teacher</label>
            <select {...createForm.register('teacherId')} className="input">
              <option value="">Select a teacher...</option>
              {teachers?.map(t => <option key={t.id} value={t.id}>{t.name} (@{t.username})</option>)}
            </select>
            {createForm.formState.errors.teacherId && <p className="text-red-500 text-sm">{String(createForm.formState.errors.teacherId.message)}</p>}
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => { setIsCreateOpen(false); createForm.reset(); }} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">{createMutation.isPending ? 'Creating...' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      {/* Edit Course Modal */}
      <Modal isOpen={!!editingCourse} onClose={() => setEditingCourse(null)} title="Edit Course">
        <form onSubmit={editForm.handleSubmit(d => updateMutation.mutate({ id: editingCourse.id, data: d }))} className="space-y-4">
          <div>
            <label className="label">Course Name</label>
            <input {...editForm.register('name')} className="input" />
            {editForm.formState.errors.name && <p className="text-red-500 text-sm">{String(editForm.formState.errors.name.message)}</p>}
          </div>
          <div>
            <label className="label">Assign Teacher</label>
            <select {...editForm.register('teacherId')} className="input">
              <option value="">Select a teacher...</option>
              {teachers?.map(t => <option key={t.id} value={t.id}>{t.name} (@{t.username})</option>)}
            </select>
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => setEditingCourse(null)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={updateMutation.isPending} className="btn-primary">{updateMutation.isPending ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </Modal>

      {/* Manage Students Modal */}
      <Modal isOpen={!!managingCourse} onClose={() => { setManagingCourse(null); setSelectedStudentId(''); }} title={`Students — ${managingCourse?.name}`}>
        <div className="space-y-4">
          {/* Enroll new */}
          <div className="flex gap-2">
            <select value={selectedStudentId} onChange={e => setSelectedStudentId(e.target.value)} className="input flex-1">
              <option value="">Add a student...</option>
              {availableStudents.map(s => <option key={s.id} value={s.id}>{s.name} (@{s.username})</option>)}
            </select>
            <button
              onClick={() => enrollMutation.mutate({ courseId: managingCourse.id, studentId: selectedStudentId })}
              disabled={!selectedStudentId || enrollMutation.isPending}
              className="btn-primary px-4"
            >
              Add
            </button>
          </div>

          {/* Enrolled list */}
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {!courseStudents?.length ? (
              <p className="text-center text-gray-400 py-4 text-sm">No students enrolled</p>
            ) : courseStudents.map((s: any) => (
              <div key={s.id} className="flex justify-between items-center p-2 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="text-xs text-gray-500">@{s.username}</p>
                </div>
                <button
                  onClick={() => removeMutation.mutate({ courseId: managingCourse.id, studentId: s.id })}
                  className="text-red-500 text-sm hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-2 border-t">
            <button onClick={() => { setManagingCourse(null); setSelectedStudentId(''); }} className="btn-secondary">Close</button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingCourse}
        onClose={() => setDeletingCourse(null)}
        onConfirm={() => deleteMutation.mutate(deletingCourse.id)}
        title="Delete Course"
        message={`Delete "${deletingCourse?.name}"? All materials, assessments, and enrollments will be removed.`}
        confirmLabel="Delete"
        isDanger
      />
    </div>
  );
}
