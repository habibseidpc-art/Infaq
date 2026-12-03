import { Router } from 'express';
import { z } from 'zod';
import { Course } from '../models/Course';
import { Enrollment } from '../models/Enrollment';
import { Material } from '../models/Material';
import { Assessment } from '../models/Assessment';
import { Score } from '../models/Score';
import { Advice } from '../models/Advice';
import { requireAuth, requireRole, AuthRequest } from '../middleware/auth';
import { upload, cloudinary } from '../lib/cloudinary';

const router = Router();
router.use(requireAuth, requireRole('TEACHER'));

// helper: verify teacher owns the course
async function ownsCourse(teacherId: string, courseId: string) {
  return !!(await Course.findOne({ _id: courseId, teacherId }));
}

// ── View own courses (read-only, admin creates them) ──────
router.get('/courses', async (req: AuthRequest, res) => {
  try {
    const courses = await Course.find({ teacherId: req.user!.id }).sort({ createdAt: -1 }).lean();
    const withCounts = await Promise.all(courses.map(async (c) => {
      const [enrollments, materials, assessments] = await Promise.all([
        Enrollment.countDocuments({ courseId: c._id }),
        Material.countDocuments({ courseId: c._id }),
        Assessment.countDocuments({ courseId: c._id }),
      ]);
      return { ...c, id: c._id, _count: { enrollments, materials, assessments } };
    }));
    res.json(withCounts);
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

// ── View students enrolled in course ─────────────────────
router.get('/courses/:id/students', async (req: AuthRequest, res) => {
  try {
    if (!(await ownsCourse(req.user!.id, req.params.id))) return res.status(403).json({ error: 'Forbidden' });
    const enrollments = await Enrollment.find({ courseId: req.params.id })
      .populate('studentId', 'name username').lean();
    res.json(enrollments.map((e: any) => ({
      id: e.studentId._id, name: e.studentId.name, username: e.studentId.username,
    })));
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

// ── Materials ─────────────────────────────────────────────
router.get('/courses/:id/materials', async (req: AuthRequest, res) => {
  try {
    if (!(await ownsCourse(req.user!.id, req.params.id))) return res.status(403).json({ error: 'Forbidden' });
    const materials = await Material.find({ courseId: req.params.id }).sort({ createdAt: -1 }).lean();
    res.json(materials.map(m => ({ ...m, id: m._id })));
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/courses/:id/materials', upload.single('file'), async (req: AuthRequest, res) => {
  try {
    if (!(await ownsCourse(req.user!.id, req.params.id))) return res.status(403).json({ error: 'Forbidden' });
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const { title, type } = z.object({ title: z.string().min(1), type: z.enum(['PDF', 'VIDEO']) }).parse(req.body);
    const file = req.file as any;
    const material = await Material.create({
      courseId: req.params.id, type, title,
      fileUrl: file.path || file.secure_url,
      publicId: file.filename || file.public_id,
    });
    res.status(201).json({ ...material.toObject(), id: material._id });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/courses/:courseId/materials/:materialId', async (req: AuthRequest, res) => {
  try {
    if (!(await ownsCourse(req.user!.id, req.params.courseId))) return res.status(403).json({ error: 'Forbidden' });
    const material = await Material.findById(req.params.materialId);
    if (!material) return res.status(404).json({ error: 'Material not found' });
    if (material.publicId) {
      await cloudinary.uploader.destroy(material.publicId, { resource_type: material.type === 'PDF' ? 'raw' : 'video' });
    }
    await material.deleteOne();
    res.json({ message: 'Material deleted' });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

// ── Assessments ───────────────────────────────────────────
router.get('/courses/:id/assessments', async (req: AuthRequest, res) => {
  try {
    if (!(await ownsCourse(req.user!.id, req.params.id))) return res.status(403).json({ error: 'Forbidden' });
    const assessments = await Assessment.find({ courseId: req.params.id }).sort({ createdAt: -1 }).lean();
    const withScores = await Promise.all(assessments.map(async (a) => {
      const scores = await Score.find({ assessmentId: a._id }).populate('studentId', 'name').lean();
      return {
        ...a, id: a._id,
        scores: scores.map((s: any) => ({ ...s, id: s._id, student: { id: s.studentId._id, name: s.studentId.name } })),
      };
    }));
    res.json(withScores);
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/courses/:id/assessments', async (req: AuthRequest, res) => {
  try {
    if (!(await ownsCourse(req.user!.id, req.params.id))) return res.status(403).json({ error: 'Forbidden' });
    const { title, maxMark } = z.object({ title: z.string().min(1), maxMark: z.number().positive() }).parse(req.body);
    const assessment = await Assessment.create({ courseId: req.params.id, title, maxMark });
    res.status(201).json({ ...assessment.toObject(), id: assessment._id });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/courses/:courseId/assessments/:id', async (req: AuthRequest, res) => {
  try {
    if (!(await ownsCourse(req.user!.id, req.params.courseId))) return res.status(403).json({ error: 'Forbidden' });
    const { title, maxMark } = z.object({ title: z.string().min(1), maxMark: z.number().positive() }).parse(req.body);
    const assessment = await Assessment.findByIdAndUpdate(req.params.id, { title, maxMark }, { new: true }).lean();
    res.json({ ...assessment, id: (assessment as any)._id });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/courses/:courseId/assessments/:id', async (req: AuthRequest, res) => {
  try {
    if (!(await ownsCourse(req.user!.id, req.params.courseId))) return res.status(403).json({ error: 'Forbidden' });
    await Assessment.findByIdAndDelete(req.params.id);
    await Score.deleteMany({ assessmentId: req.params.id });
    res.json({ message: 'Assessment deleted' });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

// ── Scores ────────────────────────────────────────────────
router.put('/assessments/:id/scores', async (req: AuthRequest, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id).populate('courseId').lean() as any;
    if (!assessment) return res.status(404).json({ error: 'Assessment not found' });
    if (assessment.courseId.teacherId.toString() !== req.user!.id) return res.status(403).json({ error: 'Forbidden' });
    const { scores } = z.object({
      scores: z.array(z.object({ studentId: z.string(), mark: z.number().min(0) })),
    }).parse(req.body);
    await Promise.all(scores.map(s =>
      Score.findOneAndUpdate(
        { assessmentId: req.params.id, studentId: s.studentId },
        { mark: s.mark },
        { upsert: true, new: true }
      )
    ));
    res.json({ message: 'Scores updated' });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.patch('/assessments/:id/release', async (req: AuthRequest, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id).populate('courseId').lean() as any;
    if (!assessment) return res.status(404).json({ error: 'Assessment not found' });
    if (assessment.courseId.teacherId.toString() !== req.user!.id) return res.status(403).json({ error: 'Forbidden' });
    const { released } = z.object({ released: z.boolean() }).parse(req.body);
    const updated = await Assessment.findByIdAndUpdate(req.params.id, { released }, { new: true }).lean();
    res.json({ ...updated, id: (updated as any)._id });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── Advice ────────────────────────────────────────────────
router.get('/advice', async (req: AuthRequest, res) => {
  try {
    const advices = await Advice.find({ teacherId: req.user!.id })
      .populate('courseId', 'name').populate('studentId', 'name')
      .sort({ createdAt: -1 }).lean();
    res.json(advices.map((a: any) => ({
      id: a._id, title: a.title, message: a.message, createdAt: a.createdAt,
      course: a.courseId ? { id: a.courseId._id, name: a.courseId.name } : null,
      student: a.studentId ? { id: a.studentId._id, name: a.studentId.name } : null,
    })));
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/advice', async (req: AuthRequest, res) => {
  try {
    const { title, message, courseId, studentId } = z.object({
      title: z.string().min(1),
      message: z.string().min(1),
      courseId: z.string().optional(),
      studentId: z.string().optional(),
    }).parse(req.body);
    // Verify teacher owns the course if courseId provided
    if (courseId && !(await ownsCourse(req.user!.id, courseId))) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const advice = await Advice.create({
      teacherId: req.user!.id, title, message,
      courseId: courseId || null, studentId: studentId || null,
    });
    res.status(201).json({ ...advice.toObject(), id: advice._id });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/advice/:id', async (req: AuthRequest, res) => {
  try {
    const advice = await Advice.findOne({ _id: req.params.id, teacherId: req.user!.id });
    if (!advice) return res.status(404).json({ error: 'Advice not found' });
    await advice.deleteOne();
    res.json({ message: 'Advice deleted' });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

export default router;
