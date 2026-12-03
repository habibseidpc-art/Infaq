import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './lib/mongoose';
import { User } from './models/User';
import { Course } from './models/Course';
import { Enrollment } from './models/Enrollment';
import { Assessment } from './models/Assessment';
import { Score } from './models/Score';
import { Advice } from './models/Advice';

async function main() {
  await connectDB();
  console.log('🌱 Seeding database...');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}), Course.deleteMany({}), Enrollment.deleteMany({}),
    Assessment.deleteMany({}), Score.deleteMany({}), Advice.deleteMany({}),
  ]);

  // Admin
  const admin = await User.create({
    name: 'Administrator', username: 'admin',
    passwordHash: await bcrypt.hash('admin123', 12), role: 'ADMIN',
  });

  // Teachers
  const teacher1 = await User.create({
    name: 'Ustaz Ahmed Ali', username: 'ustaz.ahmed',
    passwordHash: await bcrypt.hash('teacher123', 12), role: 'TEACHER',
  });
  const teacher2 = await User.create({
    name: 'Ustaza Fatima Hassan', username: 'ustaza.fatima',
    passwordHash: await bcrypt.hash('teacher123', 12), role: 'TEACHER',
  });

  // Students
  const studentData = [
    { name: 'Bilal Mohammed', username: 'bilal.m' },
    { name: 'Aisha Omar', username: 'aisha.o' },
    { name: 'Yusuf Ibrahim', username: 'yusuf.i' },
    { name: 'Maryam Khalid', username: 'maryam.k' },
    { name: 'Hassan Abdi', username: 'hassan.a' },
  ];
  const students = await Promise.all(studentData.map(s =>
    User.create({ ...s, passwordHash: bcrypt.hashSync('student123', 12), role: 'STUDENT' })
  ));

  // Courses
  const course1 = await Course.create({ name: 'Quran Recitation', teacherId: teacher1._id });
  const course2 = await Course.create({ name: 'Islamic Fiqh', teacherId: teacher1._id });
  const course3 = await Course.create({ name: 'Arabic Language', teacherId: teacher2._id });
  const course4 = await Course.create({ name: 'Seerah (Prophet Biography)', teacherId: teacher2._id });

  // Enroll all students in courses 1-3
  for (const student of students) {
    for (const course of [course1, course2, course3]) {
      await Enrollment.create({ studentId: student._id, courseId: course._id });
    }
  }
  // Enroll first 3 in course4
  for (const student of students.slice(0, 3)) {
    await Enrollment.create({ studentId: student._id, courseId: course4._id });
  }

  // Assessments
  const a1 = await Assessment.create({ courseId: course1._id, title: 'Surah Al-Fatiha Test', maxMark: 100, released: true });
  const a2 = await Assessment.create({ courseId: course1._id, title: 'Surah Al-Baqarah (1-10)', maxMark: 50, released: true });
  const a3 = await Assessment.create({ courseId: course2._id, title: 'Pillars of Islam Quiz', maxMark: 100, released: true });
  await Assessment.create({ courseId: course3._id, title: 'Arabic Alphabet Test', maxMark: 100, released: false });

  // Scores
  const marks1 = [95, 88, 92, 78, 85];
  const marks2 = [45, 42, 48, 38, 44];
  const marks3 = [90, 75, 82, 88, 70];

  for (let i = 0; i < students.length; i++) {
    await Score.create({ assessmentId: a1._id, studentId: students[i]._id, mark: marks1[i] });
    await Score.create({ assessmentId: a2._id, studentId: students[i]._id, mark: marks2[i] });
    await Score.create({ assessmentId: a3._id, studentId: students[i]._id, mark: marks3[i] });
  }

  // Advice
  await Advice.create({
    teacherId: teacher1._id, courseId: course1._id,
    title: 'Reminder: Daily Quran Practice',
    message: 'Dear students, please ensure you practice Quran recitation for at least 15 minutes every day.',
  });
  await Advice.create({
    teacherId: teacher1._id, studentId: students[0]._id,
    title: 'Excellent Progress!',
    message: 'Bilal, your recitation has improved significantly. Keep up the great work!',
  });
  await Advice.create({
    teacherId: teacher2._id, courseId: course3._id,
    title: 'Upcoming Test Preparation',
    message: 'Please review chapters 1-5 of the Arabic textbook for the upcoming test.',
  });

  console.log('✅ Seed completed!');
  console.log('');
  console.log('Login credentials:');
  console.log('  Admin:    admin / admin123');
  console.log('  Teacher1: ustaz.ahmed / teacher123');
  console.log('  Teacher2: ustaza.fatima / teacher123');
  console.log('  Students: bilal.m, aisha.o, yusuf.i, maryam.k, hassan.a / student123');

  await mongoose.disconnect();
}

main().catch(console.error);
