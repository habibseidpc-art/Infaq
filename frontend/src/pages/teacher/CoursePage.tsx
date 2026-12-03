import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-toastify';
import { teacherApi } from '../../api/teacher';
import { adminApi } from '../../api/admin';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';

type TabType = 'students' | 'materials' | 'assessments';

export default function CoursePage() {
  const { id: courseId } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<TabType>('students');

  const { data: courses } = useQuery({ queryKey: ['teacher', 'courses'], queryFn: teacherApi.getCourses });
  const course = courses?.find((c) => c.id === courseId);

  const tabs = [
    { key: 'students' as const, label: '👨‍🎓 Students' },
    { key: 'materials' as const, label: '📄 Materials' },
    { key: 'assessments' as const, label: '📝 Assessments' },
  ];

  return (
    <div>
      <Link to="/teacher" className="text-primary-600 hover:underline mb-4 inline-block">← Back to Courses</Link>
      <h1 className="text-2xl font-bold mb-6">{course?.name || 'Course'}</h1>

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 md:flex-none px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === tab.key ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'students' && <StudentsTab courseId={courseId!} />}
      {activeTab === 'materials' && <MaterialsTab courseId={courseId!} />}
      {activeTab === 'assessments' && <AssessmentsTab courseId={courseId!} />}
    </div>
  );
}

// ─── Students Tab ────────────────────────────────────────────────────────────
function StudentsTab({ courseId }: { courseId: string }) {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [removingStudent, setRemovingStudent] = useState<any>(null);
  const [selectedStudentId, setSelectedStudentId] = useState('');

  const { data: students } = useQuery({
    queryKey: ['teacher', 'course', courseId, 'students'],
    queryFn: () => teacherApi.getCourseStudents(courseId),
  });
  const { data: allStudents } = useQuery({
    queryKey: ['admin', 'students'],
    queryFn: adminApi.getStudents,
  });

  const enrollMutation = useMutation({
    mutationFn: (studentId: string) => teacherApi.enrollStudent(courseId, studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher', 'course', courseId, 'students'] });
      queryClient.invalidateQueries({ queryKey: ['teacher', 'courses'] });
      toast.success('Student enrolled');
      setIsAddOpen(false);
      setSelectedStudentId('');
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed to enroll student'),
  });

  const removeMutation = useMutation({
    mutationFn: (studentId: string) => teacherApi.removeStudent(courseId, studentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher', 'course', courseId, 'students'] });
      queryClient.invalidateQueries({ queryKey: ['teacher', 'courses'] });
      toast.success('Student removed');
      setRemovingStudent(null);
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed to remove student'),
  });

  const availableStudents = allStudents?.filter((s) => !students?.some((e: any) => e.id === s.id)) || [];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Enrolled Students</h2>
        <button onClick={() => setIsAddOpen(true)} className="btn-primary">+ Add Student</button>
      </div>

      {!students?.length ? (
        <EmptyState message="No students enrolled" icon="👨‍🎓" />
      ) : (
        <div className="space-y-2">
          {students.map((student: any) => (
            <div key={student.id} className="card flex justify-between items-center">
              <div>
                <p className="font-medium">{student.name}</p>
                <p className="text-sm text-gray-500">@{student.username}</p>
              </div>
              <button onClick={() => setRemovingStudent(student)} className="text-red-600 text-sm">Remove</button>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add Student">
        <div className="space-y-4">
          <div>
            <label className="label">Select Student</label>
            <select value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)} className="input">
              <option value="">Choose a student...</option>
              {availableStudents.map((s) => (
                <option key={s.id} value={s.id}>{s.name} (@{s.username})</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setIsAddOpen(false)} className="btn-secondary">Cancel</button>
            <button
              onClick={() => enrollMutation.mutate(selectedStudentId)}
              disabled={!selectedStudentId || enrollMutation.isPending}
              className="btn-primary"
            >
              {enrollMutation.isPending ? 'Adding...' : 'Add'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!removingStudent}
        onClose={() => setRemovingStudent(null)}
        onConfirm={() => removeMutation.mutate(removingStudent.id)}
        title="Remove Student"
        message={`Remove ${removingStudent?.name} from this course?`}
        isDanger
      />
    </div>
  );
}

// ─── Materials Tab ────────────────────────────────────────────────────────────
const materialSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  type: z.enum(['PDF', 'VIDEO']),
});
type MaterialForm = z.infer<typeof materialSchema>;

function MaterialsTab({ courseId }: { courseId: string }) {
  const queryClient = useQueryClient();
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [deletingMaterial, setDeletingMaterial] = useState<any>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [file, setFile] = useState<File | null>(null);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<MaterialForm>({
    resolver: zodResolver(materialSchema),
    defaultValues: { type: 'PDF' },
  });

  const { data: materials } = useQuery({
    queryKey: ['teacher', 'course', courseId, 'materials'],
    queryFn: () => teacherApi.getMaterials(courseId),
  });

  const uploadMutation = useMutation({
    mutationFn: (formData: FormData) => teacherApi.uploadMaterial(courseId, formData, setUploadProgress),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher', 'course', courseId, 'materials'] });
      queryClient.invalidateQueries({ queryKey: ['teacher', 'courses'] });
      toast.success('Material uploaded');
      setIsUploadOpen(false);
      reset();
      setFile(null);
      setUploadProgress(0);
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Upload failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: (materialId: string) => teacherApi.deleteMaterial(courseId, materialId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher', 'course', courseId, 'materials'] });
      queryClient.invalidateQueries({ queryKey: ['teacher', 'courses'] });
      toast.success('Material deleted');
      setDeletingMaterial(null);
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Delete failed'),
  });

  const onUpload = (data: MaterialForm) => {
    if (!file) return toast.error('Please select a file');
    const fd = new FormData();
    fd.append('title', data.title);
    fd.append('type', data.type);
    fd.append('file', file);
    uploadMutation.mutate(fd);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Course Materials</h2>
        <button onClick={() => setIsUploadOpen(true)} className="btn-primary">📤 Upload</button>
      </div>

      {!materials?.length ? (
        <EmptyState message="No materials uploaded" icon="📄" />
      ) : (
        <div className="space-y-2">
          {materials.map((m: any) => (
            <div key={m.id} className="card flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{m.type === 'PDF' ? '📄' : '🎥'}</span>
                <div>
                  <p className="font-medium">{m.title}</p>
                  <p className="text-xs text-gray-500">{new Date(m.createdAt).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <a href={m.fileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-sm">View</a>
                <button onClick={() => setDeletingMaterial(m)} className="text-red-600 text-sm">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={isUploadOpen}
        onClose={() => { setIsUploadOpen(false); reset(); setFile(null); setUploadProgress(0); }}
        title="Upload Material"
      >
        <form onSubmit={handleSubmit(onUpload)} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input {...register('title')} className="input" placeholder="e.g. Lecture 1" />
            {errors.title && <p className="text-red-500 text-sm">{String(errors.title.message)}</p>}
          </div>
          <div>
            <label className="label">Type</label>
            <select {...register('type')} className="input">
              <option value="PDF">PDF</option>
              <option value="VIDEO">Video</option>
            </select>
          </div>
          <div>
            <label className="label">File</label>
            <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className="input" />
          </div>
          {uploadProgress > 0 && (
            <div>
              <div className="bg-gray-200 rounded-full h-2 overflow-hidden">
                <div className="bg-primary-600 h-full transition-all" style={{ width: `${uploadProgress}%` }} />
              </div>
              <p className="text-sm text-gray-600 mt-1">{uploadProgress}%</p>
            </div>
          )}
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => { setIsUploadOpen(false); reset(); setFile(null); }} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={uploadMutation.isPending} className="btn-primary">
              {uploadMutation.isPending ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deletingMaterial}
        onClose={() => setDeletingMaterial(null)}
        onConfirm={() => deleteMutation.mutate(deletingMaterial.id)}
        title="Delete Material"
        message={`Delete "${deletingMaterial?.title}"?`}
        isDanger
      />
    </div>
  );
}

// ─── Assessments Tab ──────────────────────────────────────────────────────────
const assessmentSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  maxMark: z.number({ invalid_type_error: 'Enter a number' }).positive('Must be positive'),
});
type AssessmentForm = z.infer<typeof assessmentSchema>;

function AssessmentsTab({ courseId }: { courseId: string }) {
  const queryClient = useQueryClient();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deletingAssessment, setDeletingAssessment] = useState<any>(null);
  const [marksAssessment, setMarksAssessment] = useState<any>(null);
  const [marks, setMarks] = useState<{ [studentId: string]: string }>({});

  const { register, handleSubmit, formState: { errors }, reset } = useForm<AssessmentForm>({
    resolver: zodResolver(assessmentSchema),
  });

  const { data: assessments } = useQuery({
    queryKey: ['teacher', 'course', courseId, 'assessments'],
    queryFn: () => teacherApi.getAssessments(courseId),
  });
  const { data: students } = useQuery({
    queryKey: ['teacher', 'course', courseId, 'students'],
    queryFn: () => teacherApi.getCourseStudents(courseId),
  });

  const createMutation = useMutation({
    mutationFn: (data: AssessmentForm) => teacherApi.createAssessment(courseId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher', 'course', courseId, 'assessments'] });
      queryClient.invalidateQueries({ queryKey: ['teacher', 'courses'] });
      toast.success('Assessment created');
      setIsCreateOpen(false);
      reset();
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed'),
  });

  const updateScoresMutation = useMutation({
    mutationFn: ({ assessmentId, scores }: { assessmentId: string; scores: { studentId: string; mark: number }[] }) =>
      teacherApi.updateScores(assessmentId, scores),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher', 'course', courseId, 'assessments'] });
      toast.success('Marks saved');
      setMarksAssessment(null);
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed'),
  });

  const releaseMutation = useMutation({
    mutationFn: ({ assessmentId, released }: { assessmentId: string; released: boolean }) =>
      teacherApi.releaseScores(assessmentId, released),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher', 'course', courseId, 'assessments'] });
      toast.success('Scores updated');
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => teacherApi.deleteAssessment(courseId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher', 'course', courseId, 'assessments'] });
      queryClient.invalidateQueries({ queryKey: ['teacher', 'courses'] });
      toast.success('Assessment deleted');
      setDeletingAssessment(null);
    },
    onError: (e: any) => toast.error(e.response?.data?.error || 'Failed'),
  });

  const handleSaveMarks = () => {
    const scores = Object.entries(marks).map(([studentId, mark]) => ({
      studentId,
      mark: parseFloat(mark) || 0,
    }));
    updateScoresMutation.mutate({ assessmentId: marksAssessment.id, scores });
  };

  // Pre-populate marks when opening
  const openMarks = (a: any) => {
    const initial: { [k: string]: string } = {};
    students?.forEach((s: any) => {
      const existing = a.scores?.find((sc: any) => sc.studentId === s.id);
      initial[s.id] = existing?.mark?.toString() ?? '0';
    });
    setMarks(initial);
    setMarksAssessment(a);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Assessments & Marks</h2>
        <button onClick={() => setIsCreateOpen(true)} className="btn-primary">+ New Assessment</button>
      </div>

      {!assessments?.length ? (
        <EmptyState message="No assessments created" icon="📝" />
      ) : (
        <div className="space-y-3">
          {assessments.map((a: any) => (
            <div key={a.id} className="card">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold">{a.title}</h3>
                  <p className="text-sm text-gray-500">Max: {a.maxMark} marks</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs ${a.released ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  {a.released ? 'Released' : 'Not Released'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                <button onClick={() => openMarks(a)} className="btn-primary text-sm py-1">Enter Marks</button>
                <button
                  onClick={() => releaseMutation.mutate({ assessmentId: a.id, released: !a.released })}
                  className="btn-secondary text-sm py-1"
                >
                  {a.released ? 'Hide' : 'Release'} Scores
                </button>
                <button onClick={() => setDeletingAssessment(a)} className="text-red-600 text-sm">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isCreateOpen} onClose={() => { setIsCreateOpen(false); reset(); }} title="New Assessment">
        <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input {...register('title')} className="input" placeholder="e.g. Midterm Exam" />
            {errors.title && <p className="text-red-500 text-sm">{String(errors.title.message)}</p>}
          </div>
          <div>
            <label className="label">Max Mark</label>
            <input type="number" {...register('maxMark', { valueAsNumber: true })} className="input" placeholder="100" />
            {errors.maxMark && <p className="text-red-500 text-sm">{String(errors.maxMark.message)}</p>}
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => { setIsCreateOpen(false); reset(); }} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              {createMutation.isPending ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!marksAssessment} onClose={() => setMarksAssessment(null)} title="Enter Marks">
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {students?.map((s: any) => (
            <div key={s.id} className="flex items-center gap-3">
              <span className="flex-1 text-sm">{s.name}</span>
              <input
                type="number"
                value={marks[s.id] ?? '0'}
                onChange={(e) => setMarks((prev) => ({ ...prev, [s.id]: e.target.value }))}
                className="input w-24"
                placeholder="0"
              />
              <span className="text-sm text-gray-500">/ {marksAssessment?.maxMark}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-3 justify-end mt-4 pt-4 border-t">
          <button onClick={() => setMarksAssessment(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleSaveMarks} disabled={updateScoresMutation.isPending} className="btn-primary">
            {updateScoresMutation.isPending ? 'Saving...' : 'Save Marks'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deletingAssessment}
        onClose={() => setDeletingAssessment(null)}
        onConfirm={() => deleteMutation.mutate(deletingAssessment.id)}
        title="Delete Assessment"
        message={`Delete "${deletingAssessment?.title}"?`}
        isDanger
      />
    </div>
  );
}
