import { Router } from 'express';
import { Enrollment } from '../models/Enrollment';
import { Course } from '../models/Course';
import { Assessment } from '../models/Assessment';
import { Score } from '../models/Score';
import { Advice } from '../models/Advice';
import { AdviceRead } from '../models/AdviceRead';
import { User } from '../models/User';
import { requireAuth, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(requireAuth, requireRole('STUDENT'));

// ── Courses ───────────────────────────────────────────────
router.get('/courses', async (req: AuthRequest, res) => {
  try {
    const enrollments = await Enrollment.find({ studentId: req.user!.id })
      .populate({ path: 'courseId', populate: { path: 'teacherId', select: 'name' } }).lean();
    const courses = enrollments.map((e: any) => {
      const c = e.courseId;
      return { id: c._id, name: c.name, teacher: { id: c.teacherId._id, name: c.teacherId.name }, createdAt: c.createdAt };
    });
    // Add counts
    const withCounts = await Promise.all(courses.map(async (c) => {
      const [materials, assessments] = await Promise.all([
        (await import('../models/Material')).Material.countDocuments({ courseId: c.id }),
        Assessment.countDocuments({ courseId: c.id }),
      ]);
      return { ...c, _count: { materials, assessments } };
    }));
    res.json(withCounts);
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.get('/courses/:id', async (req: AuthRequest, res) => {
  try {
    const enrollment = await Enrollment.findOne({ studentId: req.user!.id, courseId: req.params.id });
    if (!enrollment) return res.status(403).json({ error: 'Not enrolled in this course' });

    const course = await Course.findById(req.params.id).populate('teacherId', 'name').lean() as any;
    if (!course) return res.status(404).json({ error: 'Course not found' });

    const { Material } = await import('../models/Material');
    const materials = await Material.find({ courseId: req.params.id }).sort({ createdAt: -1 }).lean();
    const assessments = await Assessment.find({ courseId: req.params.id, released: true }).sort({ createdAt: -1 }).lean();
    const assessmentsWithScores = await Promise.all(assessments.map(async (a) => {
      const score = await Score.findOne({ assessmentId: a._id, studentId: req.user!.id }).lean();
      return { ...a, id: a._id, scores: score ? [{ mark: score.mark }] : [] };
    }));

    res.json({
      id: course._id, name: course.name,
      teacher: { id: course.teacherId._id, name: course.teacherId.name },
      materials: materials.map(m => ({ ...m, id: m._id })),
      assessments: assessmentsWithScores,
    });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

// ── Summary ───────────────────────────────────────────────
router.get('/summary', async (req: AuthRequest, res) => {
  try {
    const releasedAssessments = await Assessment.find({ released: true })
      .populate({ path: 'courseId', populate: { path: 'teacherId', select: 'name' } }).lean();
    const releasedIds = releasedAssessments.map(a => a._id);

    const myScores = await Score.find({ studentId: req.user!.id, assessmentId: { $in: releasedIds } }).lean();
    const myTotal = myScores.reduce((sum, s) => sum + s.mark, 0);

    // Build rank
    const allStudents = await User.find({ role: 'STUDENT' }).lean();
    const totals = await Promise.all(allStudents.map(async (student) => {
      const scores = await Score.find({ studentId: student._id, assessmentId: { $in: releasedIds } }).lean();
      return { id: (student._id as any).toString(), total: scores.reduce((sum, s) => sum + s.mark, 0) };
    }));
    totals.sort((a, b) => b.total - a.total);
    let rank = 1;
    for (let i = 0; i < totals.length; i++) {
      if (i > 0 && totals[i].total < totals[i - 1].total) rank = i + 1;
      if (totals[i].id === req.user!.id) break;
    }

    // Enrich my scores with assessment/course info
    const enriched = myScores.map(s => {
      const assessment = releasedAssessments.find(a => (a._id as any).toString() === s.assessmentId.toString()) as any;
      return {
        id: s._id,
        mark: s.mark,
        assessment: assessment ? {
          id: assessment._id,
          title: assessment.title,
          maxMark: assessment.maxMark,
          course: assessment.courseId ? {
            name: assessment.courseId.name,
            teacher: assessment.courseId.teacherId ? { name: assessment.courseId.teacherId.name } : null,
          } : null,
        } : null,
      };
    });

    res.json({ total: myTotal, rank, scores: enriched });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

// ── Advice ────────────────────────────────────────────────
router.get('/advice/unread-count', async (req: AuthRequest, res) => {
  try {
    const enrollments = await Enrollment.find({ studentId: req.user!.id }).lean();
    const courseIds = enrollments.map(e => e.courseId);
    const advices = await Advice.find({
      $or: [{ studentId: req.user!.id }, { courseId: { $in: courseIds }, studentId: null }],
    }).lean();
    const readDocs = await AdviceRead.find({ studentId: req.user!.id }).lean();
    const readIds = new Set(readDocs.map(r => r.adviceId.toString()));
    const unread = advices.filter(a => !readIds.has((a._id as any).toString())).length;
    res.json({ count: unread });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.get('/advice', async (req: AuthRequest, res) => {
  try {
    const enrollments = await Enrollment.find({ studentId: req.user!.id }).lean();
    const courseIds = enrollments.map(e => e.courseId);
    const advices = await Advice.find({
      $or: [{ studentId: req.user!.id }, { courseId: { $in: courseIds }, studentId: null }],
    })
      .populate('teacherId', 'name')
      .populate('courseId', 'name')
      .sort({ createdAt: -1 }).lean();

    const readDocs = await AdviceRead.find({ studentId: req.user!.id }).lean();
    const readIds = new Set(readDocs.map(r => r.adviceId.toString()));

    const result = advices.map((a: any) => ({
      id: a._id, title: a.title, message: a.message, createdAt: a.createdAt,
      teacher: a.teacherId ? { id: a.teacherId._id, name: a.teacherId.name } : null,
      course: a.courseId ? { id: a.courseId._id, name: a.courseId.name } : null,
      isRead: readIds.has((a._id as any).toString()),
    }));
    res.json(result);
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

router.patch('/advice/:id/read', async (req: AuthRequest, res) => {
  try {
    await AdviceRead.findOneAndUpdate(
      { adviceId: req.params.id, studentId: req.user!.id },
      { adviceId: req.params.id, studentId: req.user!.id, readAt: new Date() },
      { upsert: true }
    );
    res.json({ message: 'Marked as read' });
  } catch { res.status(500).json({ error: 'Internal server error' }); }
});

export default router;
