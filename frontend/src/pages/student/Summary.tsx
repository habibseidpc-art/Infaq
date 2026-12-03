import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { studentApi } from '../../api/student';
import { CardSkeleton } from '../../components/LoadingSkeleton';

export default function StudentSummary() {
  const { data: summary, isLoading } = useQuery({
    queryKey: ['student', 'summary'],
    queryFn: studentApi.getSummary,
  });

  if (isLoading) {
    return (
      <div>
        <h1 className="text-2xl font-bold mb-6">Summary</h1>
        <CardSkeleton />
      </div>
    );
  }

  const getRankBadge = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Academic Summary</h1>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="card text-center py-8 bg-gradient-to-br from-primary-50 to-primary-100">
          <p className="text-sm text-gray-600 mb-2">Total Score</p>
          <p className="text-5xl font-bold text-primary-600">{summary?.total || 0}</p>
          <p className="text-sm text-gray-500 mt-2">marks</p>
        </div>
        
        <div className="card text-center py-8 bg-gradient-to-br from-yellow-50 to-yellow-100">
          <p className="text-sm text-gray-600 mb-2">Class Rank</p>
          <p className="text-5xl font-bold text-yellow-600">{getRankBadge(summary?.rank || 0)}</p>
          <p className="text-sm text-gray-500 mt-2">out of all students</p>
        </div>
      </div>

      {/* Detailed Breakdown */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Score Breakdown</h2>
        {!summary?.scores?.length ? (
          <div className="card text-center py-8 text-gray-500">
            No scores available yet
          </div>
        ) : (
          <div className="space-y-2">
            {summary.scores.map((score: any) => (
              <div key={score.id} className="card">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium text-gray-900">{score.assessment?.title}</p>
                    <p className="text-sm text-gray-600">
                      {score.assessment?.course?.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      Teacher: {score.assessment?.course?.teacher?.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-primary-600">
                      {score.mark}/{score.assessment?.maxMark}
                    </p>
                    <p className="text-xs text-gray-500">
                      {((score.mark / score.assessment?.maxMark) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
