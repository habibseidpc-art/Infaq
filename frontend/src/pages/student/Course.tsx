import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { studentApi } from '../../api/student';
import EmptyState from '../../components/EmptyState';
import { CardSkeleton } from '../../components/LoadingSkeleton';

export default function StudentCourse() {
  const { id: courseId } = useParams<{ id: string }>();

  const { data: course, isLoading } = useQuery({
    queryKey: ['student', 'course', courseId],
    queryFn: () => studentApi.getCourse(courseId!),
  });

  if (isLoading) {
    return (
      <div>
        <Link to="/student" className="text-primary-600 hover:underline mb-4 inline-block">← Back to Courses</Link>
        <CardSkeleton />
      </div>
    );
  }

  if (!course) {
    return (
      <div>
        <Link to="/student" className="text-primary-600 hover:underline mb-4 inline-block">← Back to Courses</Link>
        <EmptyState message="Course not found" icon="❌" />
      </div>
    );
  }

  const courseTotal = course.assessments
    ?.filter((a: any) => a.scores?.length > 0)
    .reduce((sum: number, a: any) => sum + (a.scores[0]?.mark || 0), 0) || 0;

  return (
    <div>
      <Link to="/student" className="text-primary-600 hover:underline mb-4 inline-block">← Back to Courses</Link>
      
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{course.name}</h1>
        <p className="text-gray-600">Teacher: {course.teacher?.name}</p>
      </div>

      {/* Materials */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <span>📄</span> Course Materials
        </h2>
        {!course.materials?.length ? (
          <EmptyState message="No materials available" icon="📄" />
        ) : (
          <div className="space-y-2">
            {course.materials.map((material: any) => (
              <div key={material.id} className="card flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{material.type === 'PDF' ? '📄' : '🎥'}</span>
                  <div>
                    <p className="font-medium">{material.title}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(material.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {material.type === 'PDF' ? (
                    <>
                      <a
                        href={material.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 text-sm hover:underline"
                      >
                        View
                      </a>
                      <a
                        href={material.fileUrl}
                        download
                        className="text-blue-600 text-sm hover:underline"
                      >
                        Download
                      </a>
                    </>
                  ) : (
                    <a
                      href={material.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 text-sm hover:underline"
                    >
                      Watch
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Test Scores */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <span>📝</span> Test Scores
        </h2>
        {!course.assessments?.length ? (
          <EmptyState message="No assessments yet" icon="📝" />
        ) : (
          <div className="space-y-2">
            {course.assessments.map((assessment: any) => {
              const myScore = assessment.scores?.[0];
              return (
                <div key={assessment.id} className="card">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-gray-900">{assessment.title}</h3>
                      <p className="text-sm text-gray-500">Max: {assessment.maxMark} marks</p>
                    </div>
                    {myScore ? (
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary-600">
                          {myScore.mark}/{assessment.maxMark}
                        </p>
                        <p className="text-xs text-gray-500">
                          {((myScore.mark / assessment.maxMark) * 100).toFixed(1)}%
                        </p>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400 italic">Not graded yet</span>
                    )}
                  </div>
                </div>
              );
            })}
            
            {/* Course Total */}
            <div className="card bg-primary-50 border-2 border-primary-200">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-900">Course Total</span>
                <span className="text-2xl font-bold text-primary-600">{courseTotal} marks</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
