import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';

// Admin
import AdminDashboard from './pages/admin/Dashboard';
import Teachers from './pages/admin/Teachers';
import Students from './pages/admin/Students';
import AllScores from './pages/admin/AllScores';
import Ranking from './pages/admin/Ranking';
import AdminCourses from './pages/admin/Courses';

// Teacher
import TeacherCourses from './pages/teacher/Courses';
import CoursePage from './pages/teacher/CoursePage';
import TeacherAdvice from './pages/teacher/Advice';

// Student
import StudentDashboard from './pages/student/Dashboard';
import StudentCourse from './pages/student/Course';
import StudentSummary from './pages/student/Summary';
import StudentAdvice from './pages/student/Advice';

function HomeRedirect() {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" replace />;
  
  if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (user.role === 'TEACHER') return <Navigate to="/teacher" replace />;
  if (user.role === 'STUDENT') return <Navigate to="/student" replace />;
  
  return <Navigate to="/login" replace />;
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route element={<Layout />}>
          <Route path="/" element={<HomeRedirect />} />
          
          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/teachers"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <Teachers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/students"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <Students />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/scores"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AllScores />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/ranking"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <Ranking />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminCourses />
              </ProtectedRoute>
            }
          />
          
          {/* Teacher Routes */}
          <Route
            path="/teacher"
            element={
              <ProtectedRoute allowedRoles={['TEACHER']}>
                <TeacherCourses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/courses/:id"
            element={
              <ProtectedRoute allowedRoles={['TEACHER']}>
                <CoursePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/advice"
            element={
              <ProtectedRoute allowedRoles={['TEACHER']}>
                <TeacherAdvice />
              </ProtectedRoute>
            }
          />
          
          {/* Student Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/courses/:id"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentCourse />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/summary"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentSummary />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/advice"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <StudentAdvice />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default App;
