import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import { adminApi } from '../../api/admin';
import { Teacher } from '../../types';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import { ListSkeleton } from '../../components/LoadingSkeleton';

const teacherSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type TeacherForm = z.infer<typeof teacherSchema>;

export default function Teachers() {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [deletingTeacher, setDeletingTeacher] = useState<Teacher | null>(null);

  const { data: teachers, isLoading } = useQuery({
    queryKey: ['admin', 'teachers'],
    queryFn: adminApi.getTeachers,
  });

  const createForm = useForm<TeacherForm>({
    resolver: zodResolver(teacherSchema),
  });

  const editForm = useForm<TeacherForm>({
    resolver: zodResolver(teacherSchema),
  });

  const createMutation = useMutation({
    mutationFn: adminApi.createTeacher,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'teachers'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
      toast.success('Teacher created successfully');
      setIsCreateOpen(false);
      createForm.reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to create teacher');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TeacherForm> }) =>
      adminApi.updateTeacher(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'teachers'] });
      toast.success('Teacher updated successfully');
      setEditingTeacher(null);
      editForm.reset();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to update teacher');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteTeacher,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'teachers'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
      toast.success('Teacher deleted successfully');
      setDeletingTeacher(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to delete teacher');
    },
  });

  React.useEffect(() => {
    if (editingTeacher) {
      editForm.reset({
        name: editingTeacher.name,
        username: editingTeacher.username,
        password: '',
      });
    }
  }, [editingTeacher, editForm]);

  const handleCreate = (data: TeacherForm) => {
    createMutation.mutate(data);
  };

  const handleEdit = (data: TeacherForm) => {
    if (editingTeacher) {
      const updateData: Partial<TeacherForm> = {
        name: data.name,
        username: data.username,
      };
      if (data.password) {
        updateData.password = data.password;
      }
      updateMutation.mutate({ id: editingTeacher.id, data: updateData });
    }
  };

  const handleDelete = () => {
    if (deletingTeacher) {
      deleteMutation.mutate(deletingTeacher.id);
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Teachers</h1>
        <ListSkeleton />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Teachers</h1>
        <button onClick={() => setIsCreateOpen(true)} className="btn-primary">
          + Add Teacher
        </button>
      </div>

      {!teachers || teachers.length === 0 ? (
        <EmptyState message="No teachers found" icon="👨‍🏫" />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="block md:hidden space-y-3">
            {teachers.map((teacher) => (
              <div key={teacher.id} className="card">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">{teacher.name}</h3>
                    <p className="text-sm text-gray-500">@{teacher.username}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingTeacher(teacher)}
                      className="text-blue-600 hover:text-blue-700 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeletingTeacher(teacher)}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p className="text-xs text-gray-400">
                  Created: {new Date(teacher.createdAt).toLocaleDateString()}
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
                {teachers.map((teacher) => (
                  <tr key={teacher.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">{teacher.name}</td>
                    <td className="py-3 px-4 text-gray-600">@{teacher.username}</td>
                    <td className="py-3 px-4 text-gray-500 text-sm">
                      {new Date(teacher.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setEditingTeacher(teacher)}
                        className="text-blue-600 hover:text-blue-700 mr-4"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeletingTeacher(teacher)}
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
        title="Create Teacher"
      >
        <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input
              type="text"
              {...createForm.register('name')}
              className="input"
              placeholder="Enter teacher name"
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
        isOpen={!!editingTeacher}
        onClose={() => {
          setEditingTeacher(null);
          editForm.reset();
        }}
        title="Edit Teacher"
      >
        <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input
              type="text"
              {...editForm.register('name')}
              className="input"
              placeholder="Enter teacher name"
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
                setEditingTeacher(null);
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
        isOpen={!!deletingTeacher}
        onClose={() => setDeletingTeacher(null)}
        onConfirm={handleDelete}
        title="Delete Teacher"
        message={`Are you sure you want to delete ${deletingTeacher?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        isDanger
      />
    </div>
  );
}
