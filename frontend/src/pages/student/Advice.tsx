import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { studentApi } from '../../api/student';
import EmptyState from '../../components/EmptyState';
import { ListSkeleton } from '../../components/LoadingSkeleton';

export default function StudentAdvice() {
  const queryClient = useQueryClient();

  const { data: advices, isLoading } = useQuery({
    queryKey: ['student', 'advice'],
    queryFn: studentApi.getAdvice,
  });

  const { data: unreadData } = useQuery({
    queryKey: ['student', 'advice', 'unread-count'],
    queryFn: studentApi.getUnreadCount,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const markReadMutation = useMutation({
    mutationFn: studentApi.markAdviceRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student', 'advice'] });
      queryClient.invalidateQueries({ queryKey: ['student', 'advice', 'unread-count'] });
    },
  });

  const handleMarkRead = (adviceId: string, isRead: boolean) => {
    if (!isRead) {
      markReadMutation.mutate(adviceId);
    }
  };

  if (isLoading) {
    return (
      <div>
        <h1 className="text-2xl font-bold mb-6">Advice</h1>
        <ListSkeleton />
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Advice</h1>
        {unreadData && unreadData.count > 0 && (
          <span className="bg-red-500 text-white text-xs px-3 py-1 rounded-full font-semibold">
            {unreadData.count} unread
          </span>
        )}
      </div>

      {!advices?.length ? (
        <EmptyState message="No advice messages yet" icon="💬" />
      ) : (
        <div className="space-y-3">
          {advices.map((advice: any) => (
            <div
              key={advice.id}
              className={`card cursor-pointer transition-all ${
                !advice.isRead
                  ? 'border-l-4 border-primary-500 bg-primary-50/50'
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => handleMarkRead(advice.id, advice.isRead)}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{advice.title}</h3>
                    {!advice.isRead && (
                      <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-gray-700 text-sm mb-2">{advice.message}</p>
                  <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <span>👨‍🏫</span>
                      {advice.teacher?.name}
                    </span>
                    {advice.course && (
                      <span className="flex items-center gap-1">
                        <span>📚</span>
                        {advice.course.name}
                      </span>
                    )}
                    <span>•</span>
                    <span>{new Date(advice.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
