import { useLocation } from 'wouter';
import { TopNav } from '@/components/TopNav';
import { useListMinutes } from '@workspace/api-client-react';
import { FileText, ArrowLeft } from 'lucide-react';

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  draft:   { label: 'Draft',     color: '#667085' },
  review:  { label: 'In Review', color: '#f78326' },
  signing: { label: 'Signing',   color: '#1457e6' },
  signed:  { label: 'Signed',    color: '#34c759' },
};

export default function ManagementMinutes() {
  const [, setLocation] = useLocation();
  const { data: minutesList, isLoading } = useListMinutes({});

  const visible = ((minutesList as any[]) || []).filter((m: any) => m.status !== 'draft');

  return (
    <div className="min-h-screen bg-[#f5f7fc]">
      <TopNav showBoardSelector={false} />
      <main className="pt-20 px-8 pb-8 max-w-3xl mx-auto space-y-6">
        <div>
          <button onClick={() => setLocation('/management')}
            className="flex items-center gap-1.5 text-sm text-[#667085] hover:text-[#03123e] mb-4 transition-colors">
            <ArrowLeft size={14} /> Dashboard
          </button>
          <h1 className="text-2xl font-semibold text-[#03123e]">Board Minutes</h1>
          <p className="text-sm text-[#667085] mt-1">Published minutes from board and committee meetings.</p>
        </div>

        {isLoading && <div className="text-center py-16 text-[#667085] text-sm">Loading minutes...</div>}

        {!isLoading && visible.length === 0 && (
          <div className="text-center py-16">
            <FileText size={40} className="text-[#667085] mx-auto mb-4" />
            <div className="text-[#03123e] font-medium">No minutes available</div>
            <div className="text-[#667085] text-sm mt-1">Published minutes will appear here.</div>
          </div>
        )}

        <div className="space-y-3">
          {visible.map((m: any) => {
            const statusInfo = STATUS_CONFIG[m.status] || { label: m.status, color: '#667085' };
            return (
              <button
                key={m.id}
                onClick={() => setLocation(`/board/minutes/${m.id}`)}
                className="w-full bg-white rounded-2xl border border-[#e4e8f0] p-5 text-left hover:border-[#1457e6]/30 hover:shadow-sm transition-all flex items-center gap-4"
                data-testid={`minutes-${m.id}`}
              >
                <FileText size={18} className="text-[#667085] flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ backgroundColor: statusInfo.color + '20', color: statusInfo.color }}>
                      {statusInfo.label}
                    </span>
                    {m.boardName && (
                      <span className="text-xs text-[#667085] font-mono">{m.boardName}</span>
                    )}
                  </div>
                  <div className="font-medium text-[#03123e] truncate">{m.meetingTitle || 'Board Minutes'}</div>
                  {m.meetingDate && (
                    <div className="text-xs text-[#667085] mt-0.5">
                      {new Date(m.meetingDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                  )}
                </div>
                {m.signaturesCount > 0 && (
                  <div className="text-xs text-[#34c759] font-medium flex-shrink-0">
                    {m.signaturesCount} signed
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
