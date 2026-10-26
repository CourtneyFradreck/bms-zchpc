import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string | number | null | undefined;
  subvalue?: string;
  color?: string;
  testId?: string;
}

export function StatCard({ label, value, subvalue, color = '#1457e6', testId }: StatCardProps) {
  return (
    <div
      className="min-w-0 bg-white rounded-2xl p-4 sm:p-6 border border-[#e4e8f0]"
      data-testid={testId}
    >
      <div className="text-xs font-medium text-[#667085] uppercase tracking-wide mb-2">{label}</div>
      <div className={cn('font-semibold break-words', typeof value === 'string' && value.length > 8 ? 'text-xl' : 'text-3xl')} style={{ color }}>
        {value ?? '—'}
      </div>
      {subvalue && <div className="text-xs text-[#667085] mt-1">{subvalue}</div>}
    </div>
  );
}
