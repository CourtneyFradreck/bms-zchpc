import { useGetAiStatus } from '@workspace/api-client-react';
import { Info, X } from 'lucide-react';
import { useState } from 'react';

export function AiBanner() {
  const { data: aiStatus } = useGetAiStatus();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || !aiStatus || (aiStatus as any).configured) return null;

  return (
    <div className="bg-[#e7eefd] border border-[#1457e6]/20 rounded-xl px-4 py-3 flex items-center gap-3 text-sm text-[#1457e6]">
      <Info size={16} className="flex-shrink-0" />
      <span className="flex-1">
        {(aiStatus as any).message ??
          'AI features require configuration. Set an AI provider to enable document classification, AI search, and smart insights.'}
      </span>
      <button onClick={() => setDismissed(true)} className="text-[#1457e6]/60 hover:text-[#1457e6] flex-shrink-0">
        <X size={14} />
      </button>
    </div>
  );
}
