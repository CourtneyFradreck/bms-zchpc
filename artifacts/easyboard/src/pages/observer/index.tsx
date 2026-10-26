import { useLocation } from 'wouter';
import { TopNav } from '@/components/TopNav';
import { StatCard } from '@/components/StatCard';
import { AiBanner } from '@/components/AiBanner';
import { useListBoards, useGetDashboardSummary } from '@workspace/api-client-react';
import { QueryState } from '@/components/QueryState';
import { ArrowRight } from 'lucide-react';

export default function ObserverDashboard() {
  const [, setLocation] = useLocation();
  const { data: boards } = useListBoards();
  const { data: summary, isError: summaryError, refetch: refetchSummary } = useGetDashboardSummary();
  const s = summary as any;
  const boardList = (boards as any[]) || [];

  return (
    <div className="min-h-screen bg-[#f5f7fc]">
      <TopNav />
      <main className="pt-20 px-8 pb-8 max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-semibold text-[#03123e]">Observer Dashboard</h1>
          <p className="text-sm text-[#667085] mt-1">Board activity you have read access to.</p>
        </div>

        <AiBanner />

        {summaryError ? (
          <QueryState isError onRetry={() => refetchSummary()} label="your dashboard" />
        ) : (
          <div className="grid grid-cols-3 gap-4">
            <StatCard label="Minutes in Review" value={s?.minutesInReviewCount ?? 0} color="#f78326" testId="stat-minutes-review" />
            <StatCard label="Open Votes" value={s?.openVotesCount ?? 0} color="#1457e6" testId="stat-open-votes" />
            <StatCard label="Next Meeting" value={s?.nextMeeting?.title || 'None'} color="#34c759" testId="stat-next-meeting" />
          </div>
        )}

        <div>
          <h2 className="font-semibold text-[#03123e] mb-4">Boards</h2>
          <div className="grid grid-cols-2 gap-4">
            {boardList.map((board: any) => (
              <button
                key={board.id}
                onClick={() => setLocation(`/observer/room/${board.id}`)}
                className="bg-white rounded-2xl border border-[#e4e8f0] p-6 text-left hover:border-[#1457e6]/40 hover:shadow-sm transition-all"
                data-testid={`board-card-${board.id}`}
              >
                <div className="text-xs font-mono text-[#667085] mb-1">{board.abbreviation}</div>
                <div className="font-semibold text-[#03123e]">{board.name}</div>
                <div className="text-xs text-[#667085] mt-1 capitalize">{board.type}</div>
                <div className="mt-4 flex items-center gap-1 text-[#667085] text-xs">
                  View <ArrowRight size={12} />
                </div>
              </button>
            ))}
            {boardList.length === 0 && (
              <div className="col-span-2 text-center py-12 text-[#667085] text-sm bg-white rounded-2xl border border-[#e4e8f0]">
                No boards available to observe.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
