import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import { adminApi } from '../../api/admin';
import { Student } from '../../types';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import { ListSkeleton } from '../../components/LoadingSkeleton';

const studentSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type StudentForm = z.infer<typeof studentSchema>;

export default function Students() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

  const { data: students, isLoading } = useQuery({
    queryKey: ['admin', 'students'],
    queryFn: adminApi.getStudents,
  });

  const createForm = useForm<StudentForm>({
    resolver: zodResolver(studentSchema),
  });

  const editForm = useForm<StudentForm>({
    resolver: zodResolver(studentSchema),
  });

  const createMutation = useMutation({
    mutationFn: adminApi.createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'students'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
      toast.success('Student created successfully');
      setIsCreateOpen(false);
      createForm.reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to create student');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<StudentForm> }) =>
      adminApi.updateStudent(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'students'] });
      toast.success('Student updated successfully');
      setEditingStudent(null);
      editForm.reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to update student');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'students'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
      toast.success('Student deleted successfully');
      setDeletingStudent(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to delete student');
    },
  });

  React.useEffect(() => {
    if (editingStudent) {
      editForm.reset({
        name: editingStudent.name,
        username: editingStudent.username,
        password: '',
      });
    }
  }, [editingStudent, editForm]);

  const handleCreate = (data: StudentForm) => {
    createMutation.mutate(data);
  };

  const handleEdit = (data: StudentForm) => {
    if (editingStudent) {
      const updateData: Partial<StudentForm> = {
        name: data.name,
        username: data.username,
      };
      if (data.password) {
        updateData.password = data.password;
      }
      updateMutation.mutate({ id: editingStudent.id, data: updateData });
    }
  };

  const handleDelete = () => {
    if (deletingStudent) {
      deleteMutation.mutate(deletingStudent.id);
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Students</h1>
        <ListSkeleton />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Students</h1>
        <button onClick={() => setIsCreateOpen(true)} className="btn-primary">
          + Add Student
        </button>
      </div>

      {!students || students.length === 0 ? (
        <EmptyState message="No students found" icon="🎓" />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="block md:hidden space-y-3">
            {students.map((student) => (
              <div key={student.id} className="card">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">{student.name}</h3>
                    <p className="text-sm text-gray-500">@{student.username}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingStudent(student)}
                      className="text-blue-600 hover:text-blue-700 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeletingStudent(student)}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p className="text-xs text-gray-400">
                  Created: {new Date(student.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block card overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Username</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Created</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">{student.name}</td>
                    <td className="py-3 px-4 text-gray-600">@{student.username}</td>
                    <td className="py-3 px-4 text-gray-500 text-sm">
                      {new Date(student.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setEditingStudent(student)}
                        className="text-blue-600 hover:text-blue-700 mr-4"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeletingStudent(student)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          createForm.reset();
        }}
        title="Create Student"
      >
        <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input
              type="text"
              {...createForm.register('name')}
              className="input"
              placeholder="Enter student name"
            />
            {createForm.formState.errors.name && (
              <p className="text-red-500 text-sm mt-1">
                {createForm.formState.errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label className="label">Username</label>
            <input
              type="text"
              {...createForm.register('username')}
              className="input"
              placeholder="Enter username"
            />
            {createForm.formState.errors.username && (
              <p className="text-red-500 text-sm mt-1">
                {createForm.formState.errors.username.message}
              </p>
            )}
          </div>

          <div>
            <label className="label">Password</label>
            <input
              type="password"
              {...createForm.register('password')}
              className="input"
              placeholder="Enter password"
            />
            {createForm.formState.errors.password && (
              <p className="text-red-500 text-sm mt-1">
                {createForm.formState.errors.password.message}
              </p>
            )}
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={() => {
                setIsCreateOpen(false);
                createForm.reset();
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="btn-primary"
            >
              {createMutation.isPending ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingStudent}
        onClose={() => {
          setEditingStudent(null);
          editForm.reset();
        }}
        title="Edit Student"
      >
        <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input
              type="text"
              {...editForm.register('name')}
              className="input"
              placeholder="Enter student name"
            />
            {editForm.formState.errors.name && (
              <p className="text-red-500 text-sm mt-1">
                {editForm.formState.errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label className="label">Username</label>
            <input
              type="text"
              {...editForm.register('username')}
              className="input"
              placeholder="Enter username"
            />
            {editForm.formState.errors.username && (
              <p className="text-red-500 text-sm mt-1">
                {editForm.formState.errors.username.message}
              </p>
            )}
          </div>

          <div>
            <label className="label">Password (leave blank to keep current)</label>
            <input
              type="password"
              {...editForm.register('password')}
              className="input"
              placeholder="Enter new password (optional)"
            />
            {editForm.formState.errors.password && (
              <p className="text-red-500 text-sm mt-1">
                {editForm.formState.errors.password.message}
              </p>
            )}
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={() => {
                setEditingStudent(null);
                editForm.reset();
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="btn-primary"
            >
              {updateMutation.isPending ? 'Updating...' : 'Update'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingStudent}
        onClose={() => setDeletingStudent(null)}
        onConfirm={handleDelete}
        title="Delete Student"
        message={`Are you sure you want to delete ${deletingStudent?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        isDanger
      />
    </div>
  );
}
