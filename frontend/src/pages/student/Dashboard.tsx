import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { studentApi } from '../../api/student';
import EmptyState from '../../components/EmptyState';
import { ListSkeleton } from '../../components/LoadingSkeleton';

export default function StudentDashboard() {
  const { data: courses, isLoading } = useQuery({
    queryKey: ['student', 'courses'],
    queryFn: studentApi.getCourses,
  });

  // Group courses by teacher
  const groupedByTeacher = React.useMemo(() => {
    if (!courses) return {};
    const groups: any = {};
    courses.forEach((course: any) => {
      const teacherName = course.teacher?.name || 'Unknown Teacher';
      if (!groups[teacherName]) groups[teacherName] = [];
      groups[teacherName].push(course);
    });
    return groups;
  }, [courses]);

  if (isLoading) {
    return (
      <div>
        <h1 className="text-2xl font-bold mb-6">My Courses</h1>
        <ListSkeleton />
      </div>
    );
  }

  if (!courses?.length) {
    return (
      <div>
        <h1 className="text-2xl font-bold mb-6">My Courses</h1>
        <EmptyState message="You are not enrolled in any courses yet" icon="📚" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Courses</h1>

      <div className="space-y-6">
        {Object.entries(groupedByTeacher).map(([teacherName, teacherCourses]: [string, any]) => (
          <div key={teacherName}>
            <h2 className="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <span className="text-2xl">👨‍🏫</span>
              {teacherName}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teacherCourses.map((course: any) => (
                <Link
                  key={course.id}
                  to={`/student/courses/${course.id}`}
                  className="card hover:shadow-md transition-shadow"
                >
                  <h3 className="font-semibold text-gray-900 mb-2">{course.name}</h3>
                  <div className="flex gap-3 text-sm text-gray-500">
                    <span>📄 {course._count?.materials ?? 0} materials</span>
                    <span>📝 {course._count?.assessments ?? 0} tests</span>
                  </div>
                  <div className="mt-3 text-primary-600 text-sm font-medium">
                    View Course →
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
