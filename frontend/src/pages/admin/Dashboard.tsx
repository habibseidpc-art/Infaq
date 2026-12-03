import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/admin';

function StatCardSkeleton() {
  return <div className="card"><div className="skeleton h-4 w-1/2 mb-3" /><div className="skeleton h-10 w-1/3" /></div>;
}

function StatCard({ label, value, icon, color, to }: { label: string; value: number; icon: string; color: string; to: string }) {
  return (
    <Link to={to} className="card flex items-center gap-4 hover:shadow-md transition-shadow">
      <div className={`text-4xl p-3 rounded-lg ${color}`}>{icon}</div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
      </div>
      <span className="ml-auto text-gray-400 text-lg">→</span>
    </Link>
  );
}

export default function AdminDashboard() {
  const { data: stats, isLoading, isError } = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: adminApi.getStats,
  });

  React.useEffect(() => {
    if (isError) console.error('Failed to load stats');
  }, [isError]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Admin Dashboard</h1>
      <p className="text-gray-500 mb-6 text-sm">Manage the school — click any card to go to that section.</p>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCardSkeleton /><StatCardSkeleton /><StatCardSkeleton />
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="Teachers" value={stats.teachers} icon="👨‍🏫" color="bg-blue-50" to="/admin/teachers" />
          <StatCard label="Students" value={stats.students} icon="🎓" color="bg-green-50" to="/admin/students" />
          <StatCard label="Courses" value={stats.courses} icon="📚" color="bg-purple-50" to="/admin/courses" />
        </div>
      ) : null}

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link to="/admin/teachers" className="card text-center hover:shadow-md transition-shadow py-4">
            <div className="text-3xl mb-2">👨‍🏫</div>
            <p className="text-sm font-medium">Manage Teachers</p>
          </Link>
          <Link to="/admin/students" className="card text-center hover:shadow-md transition-shadow py-4">
            <div className="text-3xl mb-2">🎓</div>
            <p className="text-sm font-medium">Manage Students</p>
          </Link>
          <Link to="/admin/courses" className="card text-center hover:shadow-md transition-shadow py-4">
            <div className="text-3xl mb-2">📚</div>
            <p className="text-sm font-medium">Manage Courses</p>
          </Link>
          <Link to="/admin/ranking" className="card text-center hover:shadow-md transition-shadow py-4">
            <div className="text-3xl mb-2">🏆</div>
            <p className="text-sm font-medium">View Ranking</p>
          </Link>
          <Link to="/admin/scores" className="card text-center hover:shadow-md transition-shadow py-4">
            <div className="text-3xl mb-2">📊</div>
            <p className="text-sm font-medium">All Scores</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
