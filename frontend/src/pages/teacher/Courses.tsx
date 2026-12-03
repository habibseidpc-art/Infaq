import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { teacherApi } from '../../api/teacher';
import EmptyState from '../../components/EmptyState';
import { ListSkeleton } from '../../components/LoadingSkeleton';

export default function TeacherCourses() {
  const { data: courses, isLoading } = useQuery({
    queryKey: ['teacher', 'courses'],
    queryFn: teacherApi.getCourses,
  });

  if (isLoading) return <div><h1 className="text-2xl font-bold mb-6">My Courses</h1><ListSkeleton /></div>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">My Courses</h1>
        <p className="text-sm text-gray-500 mt-1">
          Courses are assigned to you by the Admin. You can manage materials, assessments, and advice for each course.
        </p>
      </div>

      {!courses?.length ? (
        <EmptyState message="No courses assigned to you yet. Contact the admin." icon="📚" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((course: any) => (
            <div key={course.id} className="card hover:shadow-md transition-shadow">
              <h3 className="font-semibold text-lg text-gray-900 mb-3">{course.name}</h3>
              <div className="flex gap-3 text-sm text-gray-500 mb-4">
                <span>👨‍🎓 {course._count?.enrollments ?? 0} students</span>
                <span>📄 {course._count?.materials ?? 0} materials</span>
                <span>📝 {course._count?.assessments ?? 0} assessments</span>
              </div>
              <Link
                to={`/teacher/courses/${course.id}`}
                className="btn-primary block text-center text-sm py-2"
              >
                Manage Course →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
