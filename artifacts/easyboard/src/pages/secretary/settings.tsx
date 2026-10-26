import { SecretarySidebar } from '@/components/SecretarySidebar';
import { useGetAiStatus } from '@workspace/api-client-react';
import { useOrganization } from '@/hooks/use-organization';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { brand } from '@/lib/brand';

export default function SecretarySettings() {
  const { data: aiStatus } = useGetAiStatus();
  const status = aiStatus as any;
  const { data: org } = useOrganization();
  const modelId = status?.model || 'the configured Claude model';

  return (
    <div className="flex h-screen bg-[#f5f7fc]">
      <SecretarySidebar />
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 overflow-y-auto">
        <div className="max-w-2xl mx-auto p-8 space-y-8">
          <div>
            <h1 className="text-2xl font-semibold text-[#03123e]">Settings</h1>
            <p className="text-sm text-[#667085] mt-1">System configuration for ZCHPC</p>
          </div>

          <div className="bg-white rounded-2xl border border-[#e4e8f0] p-6 space-y-4">
            <h2 className="font-semibold text-[#03123e]">Organization</h2>
            <div>
              <label className="text-xs font-medium text-[#667085] block mb-1">Organization Name</label>
              <div className="px-4 py-3 bg-[#f5f7fc] rounded-xl text-sm text-[#03123e]">{org?.name || '—'}</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#e4e8f0] p-6 space-y-4">
            <h2 className="font-semibold text-[#03123e]">AI Configuration</h2>
            <div className="flex items-center gap-3">
              {status?.configured ? (
                <><CheckCircle size={18} className="text-[#34c759]" />
                <span className="text-sm text-[#03123e] font-medium">AI is configured and active</span></>
              ) : (
                <><AlertCircle size={18} className="text-[#f78326]" />
                <span className="text-sm text-[#03123e] font-medium">AI is not configured</span></>
              )}
            </div>
            {!status?.configured && (
              <div className="text-sm text-[#667085] bg-[#f5f7fc] rounded-xl p-4">
                {status?.message && <p className="mb-3 text-[#03123e]">{status.message}</p>}
                <p className="mb-2">To enable AI features (document classification, AI search, smart insights) via Anthropic, set BOTH — the key AND the external-egress acknowledgement (this transmits document text to Anthropic):</p>
                <code className="font-mono text-xs bg-[#03123e] text-white px-2 py-0.5 rounded">ANTHROPIC_API_KEY=sk-ant-...</code>
                <br />
                <code className="font-mono text-xs bg-[#03123e] text-white px-2 py-0.5 rounded">AI_ALLOW_EXTERNAL_PROVIDER=true</code>
                <p className="mt-2">Or run a local / OpenAI-compatible model (Ollama, vLLM, LM Studio, …) to keep document text in-house — no acknowledgement needed:</p>
                <code className="font-mono text-xs bg-[#03123e] text-white px-2 py-0.5 rounded">AI_PROVIDER=openai-compatible AI_BASE_URL=http://localhost:11434/v1</code>
                <p className="mt-2">Set <code className="font-mono text-xs">AI_MODEL</code> to choose the model (defaults to Claude Opus 4.8 on Anthropic).</p>
              </div>
            )}
            {status?.configured && status?.model && (
              <div className="text-xs text-[#667085]">Model: <span className="font-mono text-[#03123e]">{status.model}</span></div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-[#e4e8f0] p-6 space-y-4">
            <h2 className="font-semibold text-[#03123e]">Email Notifications</h2>
            <div className="flex items-center justify-between py-2">
              <div>
                <div className="text-sm font-medium text-[#03123e]">Email notifications</div>
                <div className="text-xs text-[#667085]">Receive emails for pending actions and vote deadlines</div>
              </div>
              <span className="text-xs px-2 py-0.5 bg-[#f5f7fc] text-[#667085] rounded-full font-medium">Coming Soon</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#e4e8f0] p-6">
            <BrandLogo className="w-36 h-24 mb-4" />
            <h2 className="font-semibold text-[#03123e] mb-3">About ZCHPC</h2>
            <div className="space-y-1 text-sm text-[#667085]">
              <p className="font-medium text-[#03123e]">{brand.fullName}</p>
              <p>{brand.tagline}</p>
              <p><a href={brand.website} target="_blank" rel="noreferrer" className="text-[#1457e6] hover:underline">zchpc.ac.zw</a></p>
              <p>Version: {org?.version || '—'}</p>
              <p>License: MIT</p>
              <p>AI Model: {modelId}</p>
              <p>All data is stored in your PostgreSQL database.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
