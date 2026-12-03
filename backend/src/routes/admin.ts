import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import mongoose from 'mongoose';
import { User } from '../models/User';
import { Course } from '../models/Course';
import { Enrollment } from '../models/Enrollment';
import { Material } from '../models/Material';
import { Assessment } from '../models/Assessment';
import { Score } from '../models/Score';
import { Advice } from '../models/Advice';
import { requireAuth, requireRole } from '../middleware/auth';

const router = Router();
router.use(requireAuth, requireRole('ADMIN'));

const createUserSchema = z.object({
  name: z.string().min(1),
  username: z.string().min(3).max(50),
  password: z.string().min(6),
});
const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  username: z.string().min(3).max(50).optional(),
  password: z.string().min(6).optional(),
});

// ── Stats ─────────────────────────────────────────────────
router.get('/stats', async (_req, res) => {
  try {
    const [teachers, students, courses] = await Promise.all([
      User.countDocuments({ role: 'TEACHER' }),
      User.countDocuments({ role: 'STUDENT' }),
      Course.countDocuments(),
    ]);
    res.json({ teachers, students, courses });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

// ── Teachers CRUD ─────────────────────────────────────────
router.get('/teachers', async (_req, res) => {
  try {
    const teachers = await User.find({ role: 'TEACHER' })
      .select('name username createdAt').sort({ name: 1 }).lean();
    res.json(teachers.map(t => ({ ...t, id: t._id })));
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/teachers', async (req, res) => {
  try {
    const { name, username, password } = createUserSchema.parse(req.body);
    const existing = await User.findOne({ username: username.toLowerCase() });
    if (existing) return res.status(409).json({ error: 'Username already taken' });
    const passwordHash = await bcrypt.hash(password, 12);
    const teacher = await User.create({ name, username: username.toLowerCase(), passwordHash, role: 'TEACHER' });
    res.status(201).json({ id: teacher._id, name: teacher.name, username: teacher.username, createdAt: teacher.createdAt });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/teachers/:id', async (req, res) => {
  try {
    const { name, username, password } = updateUserSchema.parse(req.body);
    const update: any = {};
    if (name) update.name = name;
    if (username) {
      const existing = await User.findOne({ username: username.toLowerCase(), _id: { $ne: req.params.id } });
      if (existing) return res.status(409).json({ error: 'Username already taken' });
      update.username = username.toLowerCase();
    }
    if (password) update.passwordHash = await bcrypt.hash(password, 12);
    const teacher = await User.findOneAndUpdate({ _id: req.params.id, role: 'TEACHER' }, update, { new: true })
      .select('name username createdAt').lean();
    if (!teacher) return res.status(404).json({ error: 'Teacher not found' });
    res.json({ ...teacher, id: teacher._id });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/teachers/:id', async (req, res) => {
  try {
    const teacher = await User.findOneAndDelete({ _id: req.params.id, role: 'TEACHER' });
    if (!teacher) return res.status(404).json({ error: 'Teacher not found' });
    // cascade: delete all their courses and related data
    const courses = await Course.find({ teacherId: req.params.id }).select('_id').lean();
    const courseIds = courses.map(c => c._id);
    await Promise.all([
      Course.deleteMany({ teacherId: req.params.id }),
      Enrollment.deleteMany({ courseId: { $in: courseIds } }),
      Material.deleteMany({ courseId: { $in: courseIds } }),
      Assessment.deleteMany({ courseId: { $in: courseIds } }),
      Advice.deleteMany({ teacherId: req.params.id }),
    ]);
    res.json({ message: 'Teacher and all their courses deleted' });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

// ── Students CRUD ─────────────────────────────────────────
router.get('/students', async (_req, res) => {
  try {
    const students = await User.find({ role: 'STUDENT' })
      .select('name username createdAt').sort({ name: 1 }).lean();
    res.json(students.map(s => ({ ...s, id: s._id })));
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/students', async (req, res) => {
  try {
    const { name, username, password } = createUserSchema.parse(req.body);
    const existing = await User.findOne({ username: username.toLowerCase() });
    if (existing) return res.status(409).json({ error: 'Username already taken' });
    const passwordHash = await bcrypt.hash(password, 12);
    const student = await User.create({ name, username: username.toLowerCase(), passwordHash, role: 'STUDENT' });
    res.status(201).json({ id: student._id, name: student.name, username: student.username, createdAt: student.createdAt });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/students/:id', async (req, res) => {
  try {
    const { name, username, password } = updateUserSchema.parse(req.body);
    const update: any = {};
    if (name) update.name = name;
    if (username) {
      const existing = await User.findOne({ username: username.toLowerCase(), _id: { $ne: req.params.id } });
      if (existing) return res.status(409).json({ error: 'Username already taken' });
      update.username = username.toLowerCase();
    }
    if (password) update.passwordHash = await bcrypt.hash(password, 12);
    const student = await User.findOneAndUpdate({ _id: req.params.id, role: 'STUDENT' }, update, { new: true })
      .select('name username createdAt').lean();
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json({ ...student, id: student._id });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/students/:id', async (req, res) => {
  try {
    const student = await User.findOneAndDelete({ _id: req.params.id, role: 'STUDENT' });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    await Enrollment.deleteMany({ studentId: req.params.id });
    res.json({ message: 'Student deleted' });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

// ── Courses CRUD (Admin controls all courses) ─────────────
router.get('/courses', async (_req, res) => {
  try {
    const courses = await Course.find().populate('teacherId', 'name username').sort({ createdAt: -1 }).lean();
    const withCounts = await Promise.all(courses.map(async (c: any) => {
      const [enrollments, materials, assessments] = await Promise.all([
        Enrollment.countDocuments({ courseId: c._id }),
        Material.countDocuments({ courseId: c._id }),
        Assessment.countDocuments({ courseId: c._id }),
      ]);
      return {
        id: c._id, name: c.name, createdAt: c.createdAt,
        teacher: c.teacherId ? { id: c.teacherId._id, name: c.teacherId.name, username: c.teacherId.username } : null,
        _count: { enrollments, materials, assessments },
      };
    }));
    res.json(withCounts);
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/courses', async (req, res) => {
  try {
    const { name, teacherId } = z.object({
      name: z.string().min(1),
      teacherId: z.string().min(1),
    }).parse(req.body);
    const teacher = await User.findOne({ _id: teacherId, role: 'TEACHER' });
    if (!teacher) return res.status(404).json({ error: 'Teacher not found' });
    const course = await Course.create({ name, teacherId });
    res.status(201).json({ ...course.toObject(), id: course._id });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/courses/:id', async (req, res) => {
  try {
    const { name, teacherId } = z.object({
      name: z.string().min(1).optional(),
      teacherId: z.string().optional(),
    }).parse(req.body);
    const update: any = {};
    if (name) update.name = name;
    if (teacherId) {
      const teacher = await User.findOne({ _id: teacherId, role: 'TEACHER' });
      if (!teacher) return res.status(404).json({ error: 'Teacher not found' });
      update.teacherId = teacherId;
    }
    const course = await Course.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('teacherId', 'name username').lean() as any;
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json({ ...course, id: course._id });
  } catch (err: any) {
    if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/courses/:id', async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    await Promise.all([
      Enrollment.deleteMany({ courseId: req.params.id }),
      Material.deleteMany({ courseId: req.params.id }),
      Assessment.deleteMany({ courseId: req.params.id }),
      Advice.deleteMany({ courseId: req.params.id }),
    ]);
    res.json({ message: 'Course deleted' });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

// ── Course Enrollments (Admin assigns students to courses) ─
router.get('/courses/:id/students', async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ courseId: req.params.id })
      .populate('studentId', 'name username').lean();
    res.json(enrollments.map((e: any) => ({
      id: e.studentId._id, name: e.studentId.name, username: e.studentId.username,
    })));
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.post('/courses/:id/students', async (req, res) => {
  try {
    const { studentId } = z.object({ studentId: z.string() }).parse(req.body);
    const student = await User.findOne({ _id: studentId, role: 'STUDENT' });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    const enrollment = await Enrollment.create({ studentId, courseId: req.params.id });
    res.status(201).json(enrollment);
  } catch (err: any) {
    if (err.code === 11000) return res.status(409).json({ error: 'Student already enrolled' });
    if (err.name === 'ZodError') return res.status(400).json({ error: 'Validation failed', details: err.errors });
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/courses/:id/students/:studentId', async (req, res) => {
  try {
    await Enrollment.deleteOne({ courseId: req.params.id, studentId: req.params.studentId });
    res.json({ message: 'Student removed from course' });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

// ── All Scores ────────────────────────────────────────────
router.get('/scores', async (req, res) => {
  try {
    const { courseId, teacherId } = req.query;
    let assessmentIds: mongoose.Types.ObjectId[] | undefined;
    if (courseId || teacherId) {
      const courseFilter: any = {};
      if (courseId) courseFilter._id = courseId;
      if (teacherId) courseFilter.teacherId = teacherId;
      const courses = await Course.find(courseFilter).select('_id').lean();
      const cIds = courses.map(c => c._id);
      const assessments = await Assessment.find({ courseId: { $in: cIds } }).select('_id').lean();
      assessmentIds = assessments.map(a => a._id as mongoose.Types.ObjectId);
    }
    const scoreFilter: any = {};
    if (assessmentIds) scoreFilter.assessmentId = { $in: assessmentIds };
    const scores = await Score.find(scoreFilter)
      .populate('studentId', 'name username')
      .populate({ path: 'assessmentId', populate: { path: 'courseId', populate: { path: 'teacherId', select: 'name' } } })
      .sort({ createdAt: -1 }).lean();
    const mapped = scores.map((s: any) => ({
      id: s._id, mark: s.mark, updatedAt: s.updatedAt,
      student: s.studentId ? { id: s.studentId._id, name: s.studentId.name, username: s.studentId.username } : null,
      assessment: s.assessmentId ? {
        id: s.assessmentId._id, title: s.assessmentId.title, maxMark: s.assessmentId.maxMark,
        course: s.assessmentId.courseId ? {
          id: s.assessmentId.courseId._id, name: s.assessmentId.courseId.name,
          teacher: s.assessmentId.courseId.teacherId
            ? { id: s.assessmentId.courseId.teacherId._id, name: s.assessmentId.courseId.teacherId.name } : null,
        } : null,
      } : null,
    }));
    res.json(mapped);
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

// ── Ranking ───────────────────────────────────────────────
async function buildRanking() {
  const students = await User.find({ role: 'STUDENT' }).select('name username').lean();
  const releasedAssessments = await Assessment.find({ released: true }).select('_id').lean();
  const releasedIds = releasedAssessments.map(a => a._id);
  const rankings = await Promise.all(students.map(async (student) => {
    const scores = await Score.find({ studentId: student._id, assessmentId: { $in: releasedIds } }).lean();
    const total = scores.reduce((sum, s) => sum + s.mark, 0);
    return { id: (student._id as any).toString(), name: student.name, username: student.username, total };
  }));
  rankings.sort((a, b) => b.total - a.total);
  let rank = 1;
  return rankings.map((s, i) => {
    if (i > 0 && s.total < rankings[i - 1].total) rank = i + 1;
    return { ...s, rank };
  });
}

router.get('/ranking', async (_req, res) => {
  try { res.json(await buildRanking()); }
  catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.get('/ranking/export', async (_req, res) => {
  try {
    const ranked = await buildRanking();
    const rows = ranked.map(s => `${s.rank},"${s.name}",${s.username},${s.total}`);
    const csv = `Rank,Name,Username,Total Score\n${rows.join('\n')}`;
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="ranking.csv"');
    res.send(csv);
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

export default router;
