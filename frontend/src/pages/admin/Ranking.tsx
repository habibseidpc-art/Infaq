import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { adminApi } from '../../api/admin';
import EmptyState from '../../components/EmptyState';
import { TableSkeleton } from '../../components/LoadingSkeleton';

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <span className="text-2xl">🥇</span>;
  if (rank === 2) return <span className="text-2xl">🥈</span>;
  if (rank === 3) return <span className="text-2xl">🥉</span>;
  return (
    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-700 font-semibold text-sm">
      {rank}
    </span>
  );
}

export default function Ranking() {
  const [isExporting, setIsExporting] = useState(false);

  const { data: ranking, isLoading, isError } = useQuery({
    queryKey: ['admin', 'ranking'],
    queryFn: adminApi.getRanking,
  });

  React.useEffect(() => {
    if (isError) {
      toast.error('Failed to load ranking');
    }
  }, [isError]);

  const handleExportCSV = async () => {
    setIsExporting(true);
    try {
      const blob = await adminApi.exportRanking();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ranking-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success('Ranking exported successfully');
    } catch {
      toast.error('Failed to export ranking');
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Student Ranking</h1>
        <TableSkeleton />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Student Ranking</h1>
        <button
          onClick={handleExportCSV}
          disabled={isExporting || !ranking || ranking.length === 0}
          className="btn-primary flex items-center gap-2"
        >
          {isExporting ? (
            <>
              <span className="animate-spin">⏳</span>
              Exporting...
            </>
          ) : (
            <>
              📥 Export CSV
            </>
          )}
        </button>
      </div>

      {!ranking || ranking.length === 0 ? (
        <EmptyState message="No ranking data available" icon="🏆" />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="block md:hidden space-y-3">
            {ranking.map((entry) => (
              <div
                key={entry.id}
                className={`card flex items-center gap-4 ${
                  entry.rank <= 3 ? 'border-l-4 border-yellow-400' : ''
                }`}
              >
                <div className="flex-shrink-0">
                  <RankBadge rank={entry.rank} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{entry.name}</p>
                  <p className="text-sm text-gray-500">@{entry.username}</p>
                </div>
                <div className="flex-shrink-0 text-right">
                  <p className="font-bold text-primary-600 text-lg">{entry.total}</p>
                  <p className="text-xs text-gray-400">points</p>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block card overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 w-16">Rank</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Username</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Total Score</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((entry) => (
                  <tr
                    key={entry.id}
                    className={`border-b border-gray-100 hover:bg-gray-50 ${
                      entry.rank <= 3 ? 'bg-yellow-50 hover:bg-yellow-100' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <RankBadge rank={entry.rank} />
                    </td>
                    <td className="py-3 px-4 font-medium">{entry.name}</td>
                    <td className="py-3 px-4 text-gray-600">@{entry.username}</td>
                    <td className="py-3 px-4 text-right font-bold text-primary-600 text-lg">
                      {entry.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="mt-4 text-sm text-gray-600">
            {ranking.length} student{ranking.length !== 1 ? 's' : ''} ranked
          </div>
        </>
      )}
    </div>
  );
}
