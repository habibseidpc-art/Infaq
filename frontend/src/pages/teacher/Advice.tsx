import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import { teacherApi } from '../../api/teacher';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';

const adviceSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(1, 'Message is required'),
  type: z.enum(['course', 'student']),
  courseId: z.string().optional(),
  studentId: z.string().optional(),
}).refine((data) => {
  if (data.type === 'course') return !!data.courseId;
  if (data.type === 'student') return !!data.studentId;
  return false;
}, { message: 'Please select a recipient', path: ['courseId'] });

type AdviceForm = z.infer<typeof adviceSchema>;

export default function TeacherAdvice() {
  const queryClient = useQueryClient();
  const [deletingAdvice, setDeletingAdvice] = useState<any>(null);

  const { register, handleSubmit, formState: { errors }, watch, reset } = useForm<AdviceForm>({
    resolver: zodResolver(adviceSchema),
    defaultValues: { type: 'course' },
  });

  const adviceType = watch('type');
  const selectedCourseId = watch('courseId');

  const { data: courses } = useQuery({ queryKey: ['teacher', 'courses'], queryFn: teacherApi.getCourses });
  const { data: advices } = useQuery({ queryKey: ['teacher', 'advice'], queryFn: teacherApi.getAdvice });

  // Fetch students for the selected course (for individual student advice)
  const { data: courseStudents } = useQuery({
    queryKey: ['teacher', 'course', selectedCourseId, 'students'],
    queryFn: () => teacherApi.getCourseStudents(selectedCourseId!),
    enabled: adviceType === 'student' && !!selectedCourseId,
  });

  // For student advice, first pick a course, then pick a student from that course
  const [studentCourseId, setStudentCourseId] = useState('');

  const sendMutation = useMutation({
    mutationFn: (data: any) => teacherApi.sendAdvice(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher', 'advice'] });
      toast.success('Advice sent successfully');
      reset();
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed to send advice'),
  });

  const deleteMutation = useMutation({
    mutationFn: teacherApi.deleteAdvice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher', 'advice'] });
      toast.success('Advice deleted');
      setDeletingAdvice(null);
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed to delete'),
  });

  const onSubmit = (data: AdviceForm) => {
    const payload: any = { title: data.title, message: data.message };
    if (data.type === 'course') payload.courseId = data.courseId;
    else payload.studentId = data.studentId;
    sendMutation.mutate(payload);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Advice</h1>

      {/* Send Form */}
      <div className="card mb-6">
        <h2 className="text-lg font-semibold mb-4">Send New Advice</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input {...register('title')} className="input" placeholder="e.g. Reminder: Weekly Test" />
            {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <label className="label">Message</label>
            <textarea {...register('message')} className="input min-h-[100px]" placeholder="Enter your message..." />
            {errors.message && <p className="text-red-500 text-sm mt-1">{errors.message.message}</p>}
          </div>

          <div>
            <label className="label">Send To</label>
            <div className="flex gap-4 mb-2">
              <label className="flex items-center gap-2">
                <input type="radio" {...register('type')} value="course" />
                <span>Entire Course</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" {...register('type')} value="student" />
                <span>Individual Student</span>
              </label>
            </div>
          </div>

          {adviceType === 'course' && (
            <div>
              <label className="label">Select Course</label>
              <select {...register('courseId')} className="input">
                <option value="">Choose a course...</option>
                {courses?.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {errors.courseId && <p className="text-red-500 text-sm mt-1">{errors.courseId.message}</p>}
            </div>
          )}

          {adviceType === 'student' && (
            <>
              <div>
                <label className="label">Select Course First</label>
                <select value={studentCourseId} onChange={(e) => setStudentCourseId(e.target.value)} className="input">
                  <option value="">Choose a course...</option>
                  {courses?.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              
              {studentCourseId && (
                <div>
                  <label className="label">Select Student</label>
                  <select {...register('studentId')} className="input">
                    <option value="">Choose a student...</option>
                    {courseStudents?.map((s: any) => (
                      <option key={s.id} value={s.id}>{s.name} (@{s.username})</option>
                    ))}
                  </select>
                  {errors.studentId && <p className="text-red-500 text-sm mt-1">{errors.studentId.message}</p>}
                </div>
              )}
            </>
          )}

          <button type="submit" disabled={sendMutation.isPending} className="btn-primary">
            {sendMutation.isPending ? 'Sending...' : 'Send Advice'}
          </button>
        </form>
      </div>

      {/* History */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Sent Advice History</h2>
        {!advices?.length ? (
          <EmptyState message="No advice sent yet" icon="💬" />
        ) : (
          <div className="space-y-3">
            {advices.map((advice: any) => (
              <div key={advice.id} className="card">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{advice.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{advice.message}</p>
                    <div className="mt-2 text-xs text-gray-500">
                      <span>To: </span>
                      {advice.course && <span className="font-medium">Course "{advice.course.name}"</span>}
                      {advice.student && <span className="font-medium">Student "{advice.student.name}"</span>}
                      {!advice.course && !advice.student && <span className="italic">Recipient deleted</span>}
                      <span className="mx-2">•</span>
                      <span>{new Date(advice.createdAt).toLocaleString()}</span>
                      {advice.reads && advice.reads.length > 0 && (
                        <>
                          <span className="mx-2">•</span>
                          <span className="text-green-600">✓ Read by {advice.reads.length}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <button onClick={() => setDeletingAdvice(advice)} className="text-red-600 text-sm ml-4">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deletingAdvice}
        onClose={() => setDeletingAdvice(null)}
        onConfirm={() => deleteMutation.mutate(deletingAdvice.id)}
        title="Delete Advice"
        message="Are you sure you want to delete this advice?"
        isDanger
      />
    </div>
  );
}
