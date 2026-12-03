import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { adminApi } from '../../api/admin';
import EmptyState from '../../components/EmptyState';
import { TableSkeleton } from '../../components/LoadingSkeleton';

export default function AllScores() {
  const [courseId, setCourseId] = useState('');
  const [teacherId, setTeacherId] = useState('');

  const { data: scores, isLoading, isError } = useQuery({
    queryKey: ['admin', 'scores', courseId, teacherId],
    queryFn: () => {
      const params: { courseId?: string; teacherId?: string } = {};
      if (courseId) params.courseId = courseId;
      if (teacherId) params.teacherId = teacherId;
      return adminApi.getScores(params);
    },
  });

  React.useEffect(() => {
    if (isError) {
      toast.error('Failed to load scores');
    }
  }, [isError]);

  const handleReset = () => {
    setCourseId('');
    setTeacherId('');
  };

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">All Scores</h1>
        <TableSkeleton />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">All Scores</h1>

      {/* Filters */}
      <div className="card mb-6">
        <h2 className="text-lg font-semibold mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="label">Course ID</label>
            <input
              type="text"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="input"
              placeholder="Enter course ID"
            />
          </div>
          <div>
            <label className="label">Teacher ID</label>
            <input
              type="text"
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              className="input"
              placeholder="Enter teacher ID"
            />
          </div>
          <div className="flex items-end">
            <button onClick={handleReset} className="btn-secondary w-full">
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {!scores || scores.length === 0 ? (
        <EmptyState message="No scores found" icon="📊" />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="block md:hidden space-y-3">
            {scores.map((score) => (
              <div key={score.id} className="card">
                <div className="mb-3">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-gray-900">
                      {score.student?.name || 'Unknown Student'}
                    </span>
                    <span className="text-lg font-bold text-primary-600">
                      {score.mark}/{score.assessment?.maxMark || 0}
                    </span>
                  </div>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>
                      <span className="font-medium">Course:</span>{' '}
                      {score.assessment?.course.name || 'Unknown'}
                    </p>
                    <p>
                      <span className="font-medium">Assessment:</span>{' '}
                      {score.assessment?.title || 'Unknown'}
                    </p>
                    <p>
                      <span className="font-medium">Teacher:</span>{' '}
                      {score.assessment?.course.teacher.name || 'Unknown'}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-gray-400">
                  Updated: {new Date(score.updatedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block card overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Student</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Course</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Assessment</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Teacher</th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700">Mark</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Updated</th>
                </tr>
              </thead>
              <tbody>
                {scores.map((score) => (
                  <tr key={score.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">{score.student?.name || 'Unknown'}</td>
                    <td className="py-3 px-4 text-gray-600">
                      {score.assessment?.course.name || 'Unknown'}
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {score.assessment?.title || 'Unknown'}
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {score.assessment?.course.teacher.name || 'Unknown'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-semibold text-primary-600">
                        {score.mark}/{score.assessment?.maxMark || 0}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500 text-sm">
                      {new Date(score.updatedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="mt-4 text-sm text-gray-600">
            Showing {scores.length} score{scores.length !== 1 ? 's' : ''}
          </div>
        </>
      )}
    </div>
  );
}
