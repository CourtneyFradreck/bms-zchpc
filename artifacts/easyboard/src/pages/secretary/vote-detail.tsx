import { useState, useRef } from 'react';
import { useLocation, useParams } from 'wouter';
import { SecretarySidebar } from '@/components/SecretarySidebar';
import { useGetVote, useUpdateVote, getListVotesQueryKey, getGetVoteQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { VoteProgressBar } from '@/components/VoteProgressBar';
import { brand, brandAssets } from '@/lib/brand';
import {
  ArrowLeft, Clock, CheckCircle, XCircle, MinusCircle, Download, Upload, Trash2, FileText, Users, Shield, Calendar, Paperclip, X, Ban,
  GitBranch, ChevronRight, CheckCircle2
} from 'lucide-react';

function formatDate(d: string | null | undefined) {
  if (!d) return '—';
  // For date-only strings (YYYY-MM-DD), parse as local date to avoid UTC midnight timezone shifts
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.exec(d);
  if (dateOnly) {
    const [yr, mo, dy] = d.split('-').map(Number);
    return new Date(yr, mo - 1, dy).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  return new Date(d).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDateTime(d: string | null | undefined) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function StatusBadge({ status }: { status: string }) {
  const cfg: Record<string, { color: string; label: string; icon: React.ReactNode }> = {
    open:      { color: '#1457e6', label: 'Open',      icon: <Clock size={12} /> },
    approved:  { color: '#34c759', label: 'Approved',  icon: <CheckCircle size={12} /> },
    rejected:  { color: '#ff3b30', label: 'Rejected',  icon: <XCircle size={12} /> },
    lapsed:    { color: '#667085', label: 'Lapsed',    icon: <MinusCircle size={12} /> },
    cancelled: { color: '#f78326', label: 'Cancelled', icon: <Ban size={12} /> },
  };
  const { color, label, icon } = cfg[status] || cfg.lapsed;
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-white" style={{ backgroundColor: color }}>
      {icon} {label}
    </span>
  );
}

function WeightBadge({ weight }: { weight?: number | null }) {
  if (!weight || weight === 1) return null;
  return (
    <span className="text-xs px-1.5 py-0.5 rounded-full bg-[#5856d6]/10 text-[#5856d6] font-medium" title={`Voting weight ${weight}`}>
      ×{weight}
    </span>
  );
}

function MemberRow({ record, member, isRecused, isRequired, weight }: { record?: any; member?: any; isRecused?: boolean; isRequired?: boolean; weight?: number | null }) {
  const name = record?.person?.name || member?.personName || member?.name || 'Unknown';
  const title = record?.person?.title || member?.personTitle || member?.title || '';

  if (isRecused) {
    return (
      <div className="flex items-center gap-3 py-2.5 border-b border-[#f5f7fc] last:border-0">
        <div className="w-8 h-8 rounded-full bg-[#f5f7fc] flex items-center justify-center">
          <span className="text-xs font-medium text-[#667085]">{name.charAt(0)}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-[#667085]">{name}</p>
          {title && <p className="text-xs text-[#667085]">{title}</p>}
        </div>
        <span className="text-xs text-[#667085] bg-[#f5f7fc] px-2 py-0.5 rounded-full">Recused</span>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="flex items-center gap-3 py-2.5 border-b border-[#f5f7fc] last:border-0">
        <div className="w-8 h-8 rounded-full bg-[#f5f7fc] flex items-center justify-center">
          <span className="text-xs font-medium text-[#667085]">{name.charAt(0)}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-[#03123e]">{name}</p>
          {title && <p className="text-xs text-[#667085]">{title}</p>}
        </div>
        <div className="flex items-center gap-1.5">
          <WeightBadge weight={weight} />
          {isRequired && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#1457e6]/10 text-[#1457e6] font-medium">Key Approver</span>
          )}
          <span className="text-xs text-[#667085]">Pending</span>
        </div>
      </div>
    );
  }

  const isApproved = record.decision.startsWith('approved');
  const isAbstain = record.decision === 'abstained';
  // Abstain is a CAST ballot, neither for nor against — neutral, not "rejected".
  const color = isApproved ? '#34c759' : isAbstain ? '#667085' : '#ff3b30';
  const decisionLabel = ({
    approved: 'Approved',
    approved_with_comments: 'Approved with Comments',
    not_approved: 'Not Approved',
    not_approved_with_comments: 'Not Approved with Comments',
    abstained: 'Abstained',
  } as Record<string, string>)[record.decision] || record.decision;

  return (
    <div className="py-2.5 border-b border-[#f5f7fc] last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold" style={{ backgroundColor: color }}>
          {name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-[#03123e] flex items-center gap-1.5">{name} <WeightBadge weight={record.weight} /></p>
          {title && <p className="text-xs text-[#667085]">{title}</p>}
        </div>
        <div className="text-right">
          {isRequired && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#1457e6]/10 text-[#1457e6] font-medium block mb-0.5">Key Approver</span>
          )}
          <p className="text-xs font-medium" style={{ color }}>{decisionLabel}</p>
          {record.castBy && (
            <p className="text-xs text-[#5856d6]">by proxy: {record.castByName || 'proxy holder'}</p>
          )}
          <p className="text-xs text-[#667085]">{formatDateTime(record.votedAt)}</p>
        </div>
      </div>
      {record.comment && (
        <div className="ml-11 mt-1.5 p-2.5 bg-[#f5f7fc] rounded-lg">
          <p className="text-xs text-[#03123e] italic">"{record.comment}"</p>
        </div>
      )}
    </div>
  );
}

export default function SecretaryVoteDetail() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showClose, setShowClose] = useState(false);
  const [showExtend, setShowExtend] = useState(false);
  const [newDeadline, setNewDeadline] = useState('');
  const [uploading, setUploading] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [proxyForm, setProxyForm] = useState({ principalId: '', holderId: '' });
  const [savingProxy, setSavingProxy] = useState(false);

  const { data: vote, isLoading } = useGetVote(id);
  const updateVote = useUpdateVote();

  const voteData = vote as any;

  const handleClose = () => {
    // Manual close only lapses the vote — approved/rejected come from the ballot.
    updateVote.mutate(
      { id, data: { status: 'lapsed' } },
      {
        onSuccess: () => {
          toast({ title: 'Vote lapsed', description: 'Closed with no result (deadline passed).' });
          queryClient.invalidateQueries({ queryKey: getGetVoteQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getListVotesQueryKey() });
          setShowClose(false);
        },
        onError: (err: any) => {
          toast({ title: 'Failed', description: err.data?.error || 'Please try again.', variant: 'destructive' });
        },
      }
    );
  };

  const handleExtend = () => {
    if (!newDeadline) {
      toast({ title: 'Select a date', variant: 'destructive' });
      return;
    }
    updateVote.mutate(
      { id, data: { deadline: newDeadline } },
      {
        onSuccess: () => {
          toast({ title: 'Deadline extended' });
          queryClient.invalidateQueries({ queryKey: getGetVoteQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getListVotesQueryKey() });
          setShowExtend(false);
          setNewDeadline('');
        },
        onError: (err: any) => {
          toast({ title: 'Failed', description: err.data?.error || 'Please try again.', variant: 'destructive' });
        },
      }
    );
  };

  const handleDelete = async () => {
    const resp = await fetch(`/api/votes/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (resp.status === 409) {
      toast({ title: 'Cannot delete', description: 'This vote has cast votes. Use Cancel Vote instead.', variant: 'destructive' });
      setShowDelete(false);
      return;
    }
    if (!resp.ok) {
      toast({ title: 'Delete failed', variant: 'destructive' });
      return;
    }
    toast({ title: 'Vote deleted' });
    queryClient.invalidateQueries({ queryKey: getListVotesQueryKey() });
    setLocation('/secretary/votes');
  };

  const handleCancel = () => {
    updateVote.mutate(
      { id, data: { status: 'cancelled' as any } },
      {
        onSuccess: () => {
          toast({ title: 'Vote cancelled', description: 'The vote has been cancelled. All records are preserved.' });
          queryClient.invalidateQueries({ queryKey: getGetVoteQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getListVotesQueryKey() });
          setShowCancel(false);
        },
        onError: (err: any) => {
          toast({ title: 'Failed', description: err.data?.error || 'Please try again.', variant: 'destructive' });
        },
      }
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name.replace(/\.[^/.]+$/, ''));
    try {
      const resp = await fetch(`/api/votes/${id}/documents`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      if (!resp.ok) throw new Error('Upload failed');
      toast({ title: 'Document uploaded' });
      queryClient.invalidateQueries({ queryKey: getGetVoteQueryKey(id) });
    } catch {
      toast({ title: 'Upload failed', variant: 'destructive' });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteDoc = async (docId: string) => {
    try {
      await fetch(`/api/votes/${id}/documents/${docId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      toast({ title: 'Document removed' });
      queryClient.invalidateQueries({ queryKey: getGetVoteQueryKey(id) });
    } catch {
      toast({ title: 'Failed to remove', variant: 'destructive' });
    }
  };

  const handleGrantProxy = async () => {
    if (!proxyForm.principalId || !proxyForm.holderId) {
      toast({ title: 'Select both members', variant: 'destructive' });
      return;
    }
    setSavingProxy(true);
    const resp = await fetch(`/api/votes/${id}/proxies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(proxyForm),
    });
    setSavingProxy(false);
    if (resp.ok) {
      toast({ title: 'Proxy recorded' });
      setProxyForm({ principalId: '', holderId: '' });
      queryClient.invalidateQueries({ queryKey: getGetVoteQueryKey(id) });
    } else {
      const err = await resp.json().catch(() => null);
      toast({ title: 'Could not record proxy', description: err?.error, variant: 'destructive' });
    }
  };

  const handleRevokeProxy = async (proxyId: string) => {
    const resp = await fetch(`/api/votes/${id}/proxies/${proxyId}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (resp.ok) {
      toast({ title: 'Proxy revoked' });
      queryClient.invalidateQueries({ queryKey: getGetVoteQueryKey(id) });
    } else {
      const err = await resp.json().catch(() => null);
      toast({ title: 'Could not revoke proxy', description: err?.error, variant: 'destructive' });
    }
  };

  const handleDownloadCertificate = async () => {
    try {
      const resp = await fetch(`/api/votes/${id}/certificate`, {
        credentials: 'include',
      });
      const cert = await resp.json();
      generateCertificatePDF(cert);
    } catch {
      toast({ title: 'Failed to load certificate', variant: 'destructive' });
    }
  };

  const generateCertificatePDF = (cert: any) => {
    // This HTML is written into a new window, so every interpolated string must
    // be HTML-escaped — a crafted name/comment/title would otherwise render as
    // live markup in the printed certificate.
    const esc = (v: unknown): string =>
      String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    const records = cert.voteRecords || [];
    const approvals = records.filter((r: any) => r.decision?.startsWith('approved')).length;
    const against = records.filter((r: any) => r.decision?.startsWith('not_approved') || r.decision?.startsWith('rejected')).length;
    const abstained = records.filter((r: any) => r.decision === 'abstained').length;
    const total = records.length;
    const isSecret = cert.secret === true;
    // Weighted totals come from the API (computed over eligible members even
    // when individual secret-ballot records are withheld).
    const approvalsWeight = cert.approvalsWeight ?? approvals;
    const castWeight = cert.castWeight ?? total;
    const abstainWeight = cert.abstainWeight ?? abstained;
    const totalWeight = cert.totalWeight ?? null;
    const certIsWeighted = records.some((r: any) => (r.weight ?? 1) !== 1) || approvalsWeight !== approvals || castWeight !== total;
    const statusColor = { approved: '#34c759', rejected: '#ff3b30', lapsed: '#667085', open: '#1457e6' }[cert.status as string] || '#667085';

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>ZCHPC Resolution Certificate — ${esc(cert.resolutionNumber)}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif; background: #fff; color: #03123e; padding: 60px; max-width: 800px; margin: 0 auto; }
  .header { text-align: center; border-bottom: 2px solid #03123e; padding-bottom: 32px; margin-bottom: 32px; }
  .brand-logo { display: block; width: 150px; height: 100px; object-fit: contain; margin: 0 auto 12px; }
  .logo { font-size: 13px; font-weight: 600; color: #03123e; margin-bottom: 12px; }
  h1 { font-size: 28px; font-weight: 700; margin-bottom: 8px; }
  .subtitle { font-size: 15px; color: #667085; }
  .badge { display: inline-block; padding: 4px 14px; border-radius: 999px; color: #fff; font-size: 13px; font-weight: 600; background: ${statusColor}; margin: 16px 0; }
  .section { margin-bottom: 28px; }
  .section-title { font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #667085; margin-bottom: 10px; }
  .resolution-text { background: #f5f7fc; border-radius: 10px; padding: 16px; font-size: 14px; line-height: 1.6; font-style: italic; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .info-item label { font-size: 11px; color: #667085; display: block; margin-bottom: 2px; }
  .info-item value, .info-item p { font-size: 14px; font-weight: 500; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; padding: 8px 10px; background: #f5f7fc; font-size: 11px; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; color: #667085; }
  td { padding: 10px; border-bottom: 1px solid #f5f7fc; }
  .approved { color: #34c759; font-weight: 600; }
  .rejected { color: #ff3b30; font-weight: 600; }
  .abstained { color: #667085; font-weight: 600; }
  .hash-box { background: #f5f7fc; border-radius: 10px; padding: 14px; font-family: 'SF Mono', 'Courier New', monospace; font-size: 11px; word-break: break-all; color: #667085; }
  .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e4e8f0; text-align: center; font-size: 11px; color: #667085; }
  .tally { display: flex; gap: 24px; justify-content: center; margin: 16px 0; }
  .tally-item { text-align: center; }
  .tally-item .num { font-size: 32px; font-weight: 700; }
  .tally-item .lbl { font-size: 11px; color: #667085; text-transform: uppercase; letter-spacing: 0.05em; }
  @media print { body { padding: 40px; } }
</style>
</head>
<body>
  <div class="header">
    <img class="brand-logo" src="${esc(new URL(brandAssets.logo, window.location.href).href)}" alt="ZCHPC" />
    <div class="logo">${esc(brand.fullName)}</div>
    <h1>Resolution Certificate</h1>
    <div class="subtitle">${esc(cert.boardName)}</div>
    <div class="badge">${cert.status?.toUpperCase()}</div>
  </div>

  <div class="section">
    <div class="section-title">Resolution Details</div>
    <div class="info-grid">
      <div class="info-item"><label>Resolution Number</label><p>${esc(cert.resolutionNumber)}</p></div>
      <div class="info-item"><label>Status</label><p style="color:${statusColor};font-weight:600;">${cert.status?.toUpperCase()}</p></div>
      <div class="info-item"><label>Deadline</label><p>${cert.deadline ? new Date(cert.deadline).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'}</p></div>
      <div class="info-item"><label>Closed At</label><p>${cert.closedAt ? new Date(cert.closedAt).toLocaleString('en-AU') : '—'}</p></div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Resolution Title</div>
    <p style="font-size:16px;font-weight:600;">${esc(cert.title)}</p>
  </div>

  <div class="section">
    <div class="section-title">Resolution Text</div>
    <div class="resolution-text">${esc(cert.resolutionText)}</div>
  </div>

  <div class="section">
    <div class="section-title">Vote Tally</div>
    <div class="tally">
      <div class="tally-item"><div class="num" style="color:#34c759">${approvals}</div><div class="lbl">For</div></div>
      <div class="tally-item"><div class="num" style="color:#ff3b30">${against}</div><div class="lbl">Against</div></div>
      ${abstained > 0 ? `<div class="tally-item"><div class="num" style="color:#667085">${abstained}</div><div class="lbl">Abstained</div></div>` : ''}
      <div class="tally-item"><div class="num">${total}</div><div class="lbl">Votes Cast</div></div>
    </div>
    ${certIsWeighted ? `
    <div class="tally" style="border-top:1px solid #e4e8f0;padding-top:12px;">
      <div class="tally-item"><div class="num" style="color:#34c759">${approvalsWeight}</div><div class="lbl">For (Weight)</div></div>
      <div class="tally-item"><div class="num" style="color:#ff3b30">${castWeight - approvalsWeight - abstainWeight}</div><div class="lbl">Against (Weight)</div></div>
      ${abstainWeight > 0 ? `<div class="tally-item"><div class="num" style="color:#667085">${abstainWeight}</div><div class="lbl">Abstained (Weight)</div></div>` : ''}
      <div class="tally-item"><div class="num">${castWeight}${totalWeight != null ? ` / ${totalWeight}` : ''}</div><div class="lbl">Weight Cast / Eligible</div></div>
    </div>
    <p style="text-align:center;font-size:12px;color:#667085;">This board uses weighted voting — the outcome and quorum are decided over voting weight.</p>
    ` : ''}
    ${cert.approvalRule?.summaryText ? `<p style="text-align:center;font-size:13px;color:#667085;">${esc(cert.approvalRule.summaryText)}</p>` : ''}
  </div>

  <div class="section">
    <div class="section-title">Individual Votes</div>
    ${isSecret ? `
    <div style="background:#f5f7fc;border-radius:10px;padding:16px;text-align:center;">
      <p style="font-size:14px;color:#667085;font-style:italic;">This was a secret ballot — individual votes are not disclosed.</p>
    </div>
    ` : `
    <table>
      <thead><tr><th>Member</th>${certIsWeighted ? '<th>Weight</th>' : ''}<th>Decision</th><th>Date & Time</th><th>Comment</th></tr></thead>
      <tbody>
        ${(cert.voteRecords || []).map((r: any) => `
          <tr>
            <td>${esc(r.person?.name || 'Unknown')}${r.castBy ? `<br/><span style="font-size:11px;color:#5856d6;">by proxy: ${esc(r.castByName || 'proxy holder')}</span>` : ''}</td>
            ${certIsWeighted ? `<td>${esc(String(r.weight ?? 1))}</td>` : ''}
            <td class="${r.decision.startsWith('approved') ? 'approved' : r.decision === 'abstained' ? 'abstained' : 'rejected'}">${esc(r.decision.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()))}</td>
            <td>${r.votedAt ? new Date(r.votedAt).toLocaleString('en-AU') : '—'}</td>
            <td style="font-style:italic;color:#667085;">${esc(r.comment || '')}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    `}
  </div>

  ${!isSecret && (cert.proxies || []).length > 0 ? `
  <div class="section">
    <div class="section-title">Proxy Relationships</div>
    <table>
      <thead><tr><th>Principal (absent member)</th><th>Proxy holder</th><th>Status</th></tr></thead>
      <tbody>
        ${(cert.proxies || []).map((p: any) => `
          <tr>
            <td>${esc(p.principalName || 'Unknown')}</td>
            <td>${esc(p.holderName || 'Unknown')}</td>
            <td>${p.used ? 'Ballot cast by proxy' : 'Not used'}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>
  ` : ''}

  ${(cert.recusals || []).length > 0 ? `
  <div class="section">
    <div class="section-title">Recused Members (Conflict of Interest)</div>
    <table>
      <thead><tr><th>Member</th><th>Reason</th></tr></thead>
      <tbody>
        ${(cert.recusals || []).map((r: any) => `
          <tr>
            <td>${esc(r.name || r.personId || 'Unknown')}</td>
            <td style="font-style:italic;color:#667085;">${esc(r.reason || '—')}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
    <p style="font-size:11px;color:#667085;margin-top:8px;">A recused member is excluded from the vote entirely — removed from the eligible total, unlike an abstention (a cast ballot).</p>
  </div>
  ` : ''}

  ${cert.hash ? `
  <div class="section">
    <div class="section-title">Integrity Certificate</div>
    <div class="hash-box">${cert.hash}</div>
    <p style="font-size:11px;color:#667085;margin-top:8px;">${cert.certificateVersion === 3
      ? "This record is Ed25519-signed by the deployment's server key over a frozen payload (ballots, tally, bases, recusals, attendance). Verify in-app or offline; tamper-evident against database compromise, not against a compromised application server — see SECURITY.md."
      : 'Legacy unsigned hash: proves internal consistency of this record only. Votes closed since the signing upgrade carry an Ed25519-signed certificate.'}</p>
  </div>
  ` : ''}

  <div class="footer">
    <p>Generated by ZCHPC — Board Management Portal</p>
    <p>${new Date().toLocaleString('en-AU')}</p>
  </div>
</body>
</html>`;

    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
      setTimeout(() => win.print(), 500);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-[#f5f7fc]">
        <SecretarySidebar />
        <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 flex items-center justify-center">
          <p className="text-[#667085] text-sm">Loading...</p>
        </main>
      </div>
    );
  }

  if (!voteData) {
    return (
      <div className="flex h-screen bg-[#f5f7fc]">
        <SecretarySidebar />
        <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 flex items-center justify-center">
          <p className="text-[#667085] text-sm">Vote not found.</p>
        </main>
      </div>
    );
  }

  const voteRecordsById = new Map((voteData.voteRecords || []).map((r: any) => [r.personId, r]));
  const recusedIds = new Set<string>(voteData.approvalRule?.recusedIds || []);
  const requiredVoterIds = new Set<string>(voteData.approvalRule?.requiredVoterIds || []);
  const votingBoardMembers = (voteData.boardMembers || []).filter(
    (m: any) => m.roleInBoard !== 'observer' && m.roleInBoard !== 'secretary'
  );
  const isOpen = voteData.status === 'open';
  const isClosed = ['approved', 'rejected', 'lapsed'].includes(voteData.status);
  const hasVotes = (voteData.votescast ?? 0) > 0;
  // A board is "weighted" when any member's voting weight differs from 1 (or a
  // cast ballot was snapshotted with a weight other than 1).
  const isWeighted =
    votingBoardMembers.some((m: any) => (m.votingWeight ?? 1) !== 1) ||
    (voteData.voteRecords || []).some((r: any) => (r.weight ?? 1) !== 1);

  // Proxy grants: a principal must be an eligible member who has not voted and
  // has not already delegated; a holder must be eligible and not have delegated
  // their own ballot away. The API enforces every rule (incl. the per-board
  // holder limit) — these lists just keep the pickers sensible.
  const proxies = (voteData.proxies || []) as any[];
  const delegatedPrincipals = new Set(proxies.map((p: any) => p.principalId));
  const proxyPrincipalOptions = votingBoardMembers.filter(
    (m: any) => !recusedIds.has(m.personId) && !voteRecordsById.has(m.personId) && !delegatedPrincipals.has(m.personId)
  );
  const proxyHolderOptions = votingBoardMembers.filter(
    (m: any) => !recusedIds.has(m.personId) && !delegatedPrincipals.has(m.personId) && m.personId !== proxyForm.principalId
  );

  return (
    <div className="flex h-screen bg-[#f5f7fc]">
      <SecretarySidebar />
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-8 space-y-6">

          {/* Header */}
          <div className="flex items-start gap-4">
            <button
              onClick={() => setLocation('/secretary/votes')}
              className="mt-1 p-1.5 rounded-lg hover:bg-white transition-colors text-[#667085]"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono text-[#667085]">{voteData.resolutionNumber}</span>
                <span className="text-[#e4e8f0]">·</span>
                <span className="text-xs text-[#667085]">{voteData.boardName}</span>
                <span className="text-[#e4e8f0]">·</span>
                <span className="text-xs text-[#667085] capitalize">{voteData.type}</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-semibold text-[#03123e]">{voteData.title}</h1>
                {voteData.secret && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-[#1c1c1e] text-[#ff9f0a] border border-[#ff9f0a]/30">
                    Secret Ballot
                  </span>
                )}
              </div>
            </div>
            <StatusBadge status={voteData.status} />
          </div>

          {/* Workflow context panel */}
          {voteData.workflowContext && (() => {
            const wc = voteData.workflowContext as any;
            const stages: any[] = wc.stages || [];
            const groups: Record<number, any[]> = {};
            for (const s of stages) {
              if (!groups[s.stageGroup]) groups[s.stageGroup] = [];
              groups[s.stageGroup].push(s);
            }
            const groupKeys = Object.keys(groups).map(Number).sort((a, b) => a - b);
            const stageStatusColor: Record<string, string> = {
              approved: '#34c759', active: '#1457e6', pending: '#667085',
              rejected: '#ff3b30', cancelled: '#667085',
            };
            const stageStatusIcon: Record<string, React.ReactNode> = {
              approved: <CheckCircle2 size={12} />,
              active: <Clock size={12} />,
              pending: <Clock size={12} />,
              rejected: <XCircle size={12} />,
              cancelled: <MinusCircle size={12} />,
            };
            return (
              <div className="bg-white rounded-2xl border border-[#e4e8f0] p-4">
                <div className="flex items-center gap-2 mb-3">
                  <GitBranch size={14} className="text-[#1457e6]" />
                  <span className="text-xs font-semibold text-[#1457e6]">Part of Approval Workflow</span>
                  <span className="text-xs text-[#667085] truncate">{wc.workflowTitle}</span>
                </div>
                <div className="flex items-start gap-2 flex-wrap">
                  {groupKeys.map((gKey, gi) => (
                    <div key={gKey} className="flex items-start gap-2">
                      <div className="flex flex-col gap-1.5">
                        {groups[gKey].length > 1 && (
                          <div className="text-xs text-[#667085] mb-0.5">
                            {gKey === wc.thisStageGroup ? 'Running in parallel' : gi === 0 ? 'Parallel endorsements' : ''}
                          </div>
                        )}
                        <div className="flex gap-1.5 flex-wrap">
                          {groups[gKey].map((s: any) => {
                            const isThis = s.isCurrentVote;
                            const col = stageStatusColor[s.status] || '#667085';
                            return (
                              <div
                                key={s.id}
                                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium"
                                style={{
                                  borderColor: isThis ? '#1457e6' : col + '40',
                                  backgroundColor: isThis ? '#1457e6' : col + '12',
                                  color: isThis ? '#fff' : col,
                                }}
                              >
                                <span style={{ color: isThis ? '#fff' : col }}>
                                  {stageStatusIcon[s.status]}
                                </span>
                                {s.boardAbbreviation || s.boardName || s.title}
                                {isThis && <span className="opacity-70 text-[10px]">· This vote</span>}
                                {!isThis && s.voteId && s.status === 'active' && (
                                  <button
                                    className="ml-1 text-[10px] underline opacity-80 hover:opacity-100"
                                    onClick={(e) => { e.stopPropagation(); setLocation(`/secretary/votes/${s.voteId}`); }}
                                  >
                                    View
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      {gi < groupKeys.length - 1 && (
                        <ChevronRight size={14} className="text-[#667085] mt-2 flex-shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Action bar */}
          <div className="flex items-center gap-2 flex-wrap">
            {isOpen && (
              <>
                <button
                  onClick={() => setShowExtend(!showExtend)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-white border border-[#e4e8f0] text-[#03123e] rounded-xl text-xs font-medium hover:bg-[#f5f7fc] transition-colors"
                  data-testid="btn-extend-deadline"
                >
                  <Calendar size={14} /> Extend Deadline
                </button>
                <button
                  onClick={() => setShowClose(!showClose)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-[#f78326] text-white rounded-xl text-xs font-medium hover:opacity-90 transition-opacity"
                  data-testid="btn-close-vote"
                >
                  <Clock size={14} /> Lapse Vote
                </button>
              </>
            )}
            {isClosed && (
              <button
                onClick={handleDownloadCertificate}
                className="flex items-center gap-1.5 px-3 py-2 bg-[#34c759] text-white rounded-xl text-xs font-medium hover:opacity-90 transition-opacity"
                data-testid="btn-download-certificate"
              >
                <Download size={14} /> Download Certificate
              </button>
            )}
            {isOpen && !hasVotes && (
              <button
                onClick={() => { setShowDelete(!showDelete); setShowCancel(false); }}
                className="flex items-center gap-1.5 px-3 py-2 bg-white border border-[#e4e8f0] text-[#ff3b30] rounded-xl text-xs font-medium hover:bg-[#fff5f5] transition-colors ml-auto"
                data-testid="btn-delete-vote"
              >
                <Trash2 size={14} /> Delete
              </button>
            )}
            {isOpen && hasVotes && (
              <button
                onClick={() => { setShowCancel(!showCancel); setShowDelete(false); }}
                className="flex items-center gap-1.5 px-3 py-2 bg-white border border-[#f78326] text-[#f78326] rounded-xl text-xs font-medium hover:bg-[#fff8f0] transition-colors ml-auto"
                data-testid="btn-cancel-vote"
              >
                <Ban size={14} /> Cancel Vote
              </button>
            )}
          </div>

          {/* Extend Deadline Panel */}
          {showExtend && (
            <div className="bg-white rounded-2xl border border-[#e4e8f0] p-5">
              <h3 className="font-semibold text-[#03123e] mb-3 flex items-center gap-2">
                <Calendar size={16} className="text-[#1457e6]" /> Extend Deadline
              </h3>
              <p className="text-xs text-[#667085] mb-3">
                Current deadline: <strong>{formatDate(voteData.deadline)}</strong>
              </p>
              <div className="flex items-center gap-3">
                <input
                  type="date"
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="px-3 py-2 bg-[#f5f7fc] rounded-xl text-sm text-[#03123e] border-0 focus:outline-none focus:ring-2 focus:ring-[#1457e6]/30"
                  data-testid="input-new-deadline"
                />
                <button
                  onClick={handleExtend}
                  disabled={updateVote.isPending}
                  className="px-4 py-2 bg-[#1457e6] text-white rounded-xl text-sm font-medium hover:bg-[#1046b8] disabled:opacity-50 transition-colors"
                >
                  {updateVote.isPending ? 'Saving...' : 'Save'}
                </button>
                <button onClick={() => setShowExtend(false)} className="p-2 text-[#667085] hover:text-[#03123e]">
                  <X size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Close Vote Panel — a vote's approved/rejected OUTCOME is determined by the
              votes cast (auto-evaluated when every eligible member has voted), never set
              by the Secretary. The only manual close is "lapse" (deadline passed, no result). */}
          {showClose && (
            <div className="bg-white rounded-2xl border border-[#f78326]/40 p-5">
              <h3 className="font-semibold text-[#03123e] mb-3 flex items-center gap-2">
                <Clock size={16} className="text-[#f78326]" /> Lapse Vote
              </h3>
              <p className="text-xs text-[#667085] mb-3">
                Close this vote with no result because its deadline has passed. A SHA-256 certificate
                hash will be generated. An <span className="font-medium">approved</span> or
                <span className="font-medium"> rejected</span> outcome can only come from the votes cast,
                not set manually.
              </p>
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  onClick={handleClose}
                  disabled={updateVote.isPending}
                  className="px-4 py-2 bg-[#f78326] text-white rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
                  data-testid="btn-confirm-close"
                >
                  {updateVote.isPending ? 'Lapsing...' : 'Lapse This Vote'}
                </button>
                <button onClick={() => setShowClose(false)} className="p-2 text-[#667085] hover:text-[#03123e]">
                  <X size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Delete Confirm Panel */}
          {showDelete && (
            <div className="bg-white rounded-2xl border border-[#ff3b30]/30 p-5">
              <h3 className="font-semibold text-[#ff3b30] mb-2">Delete Resolution</h3>
              <p className="text-sm text-[#667085] mb-4">
                No votes have been cast yet. This will permanently remove the resolution, its documents, and all related data. This cannot be undone.
              </p>
              <div className="flex gap-3">
                <button onClick={handleDelete} className="px-4 py-2 bg-[#ff3b30] text-white rounded-xl text-sm font-medium hover:opacity-90">
                  Delete Permanently
                </button>
                <button onClick={() => setShowDelete(false)} className="px-4 py-2 bg-[#f5f7fc] text-[#03123e] rounded-xl text-sm font-medium">
                  Keep
                </button>
              </div>
            </div>
          )}

          {/* Cancel Vote Confirm Panel */}
          {showCancel && (
            <div className="bg-white rounded-2xl border border-[#f78326]/30 p-5">
              <h3 className="font-semibold text-[#f78326] mb-2 flex items-center gap-2">
                <Ban size={16} /> Cancel Vote
              </h3>
              <p className="text-sm text-[#667085] mb-4">
                This will cancel the vote and preserve the full audit trail — all cast votes are retained for the record. The resolution will be marked as Cancelled and no further voting will be accepted.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleCancel}
                  disabled={updateVote.isPending}
                  className="px-4 py-2 bg-[#f78326] text-white rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-50"
                >
                  {updateVote.isPending ? 'Cancelling...' : 'Confirm Cancel'}
                </button>
                <button onClick={() => setShowCancel(false)} className="px-4 py-2 bg-[#f5f7fc] text-[#03123e] rounded-xl text-sm font-medium">
                  Keep Open
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-6">
            {/* Left column: Resolution + Rule + Progress */}
            <div className="col-span-2 space-y-5">

              {/* Vote progress */}
              <div className="bg-white rounded-2xl border border-[#e4e8f0] p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Users size={16} className="text-[#667085]" />
                  <h2 className="font-semibold text-[#03123e] text-sm">Vote Progress</h2>
                </div>
                <VoteProgressBar
                  totalVoters={voteData.totalVoters}
                  votescast={voteData.votescast}
                  approvalsCount={voteData.approvalsCount}
                />
                <div className="mt-3 flex items-center gap-4 text-xs text-[#667085]">
                  <span><strong className="text-[#34c759]">{voteData.approvalsCount}</strong> for</span>
                  <span><strong className="text-[#ff3b30]">{voteData.votescast - voteData.approvalsCount - (voteData.abstainCount ?? 0)}</strong> against</span>
                  {(voteData.abstainCount ?? 0) > 0 && (
                    <span><strong className="text-[#667085]">{voteData.abstainCount}</strong> abstained</span>
                  )}
                  <span><strong className="text-[#667085]">{voteData.totalVoters - voteData.votescast}</strong> pending</span>
                  <span className="ml-auto">{voteData.votescast}/{voteData.totalVoters} voted</span>
                </div>
                {isWeighted && (
                  <div className="mt-2 flex items-center gap-4 text-xs text-[#667085] bg-[#f5f7fc] rounded-lg px-3 py-2" data-testid="weighted-tally">
                    <span className="font-medium text-[#5856d6]">Weighted tally</span>
                    <span><strong className="text-[#34c759]">{voteData.approvalsWeight}</strong> for</span>
                    <span><strong className="text-[#ff3b30]">{(voteData.castWeight ?? 0) - (voteData.approvalsWeight ?? 0) - (voteData.abstainWeight ?? 0)}</strong> against</span>
                    {(voteData.abstainWeight ?? 0) > 0 && (
                      <span><strong className="text-[#667085]">{voteData.abstainWeight}</strong> abstained</span>
                    )}
                    <span className="ml-auto">{voteData.castWeight}/{voteData.totalWeight} weight cast</span>
                  </div>
                )}
              </div>

              {/* Resolution text */}
              <div className="bg-white rounded-2xl border border-[#e4e8f0] p-5">
                <div className="flex items-center gap-2 mb-3">
                  <FileText size={16} className="text-[#667085]" />
                  <h2 className="font-semibold text-[#03123e] text-sm">Resolution Text</h2>
                </div>
                <p className="text-sm text-[#03123e] leading-relaxed italic">"{voteData.resolutionText}"</p>
              </div>

              {/* Per-member breakdown */}
              <div className="bg-white rounded-2xl border border-[#e4e8f0] p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Users size={16} className="text-[#667085]" />
                  <h2 className="font-semibold text-[#03123e] text-sm">Member Votes</h2>
                </div>
                {votingBoardMembers.length === 0 ? (
                  <p className="text-xs text-[#667085]">No voting members assigned to this board.</p>
                ) : (
                  <div>
                    {/* Recused members */}
                    {votingBoardMembers
                      .filter((m: any) => recusedIds.has(m.personId))
                      .map((m: any) => (
                        <MemberRow key={m.personId} member={m.person} isRecused />
                      ))
                    }
                    {/* Cast votes */}
                    {votingBoardMembers
                      .filter((m: any) => !recusedIds.has(m.personId) && voteRecordsById.has(m.personId))
                      .map((m: any) => (
                        <MemberRow key={m.personId} record={voteRecordsById.get(m.personId)} isRequired={requiredVoterIds.has(m.personId)} />
                      ))
                    }
                    {/* Pending (haven't voted yet) — show with real names */}
                    {votingBoardMembers
                      .filter((m: any) => !recusedIds.has(m.personId) && !voteRecordsById.has(m.personId))
                      .map((m: any) => (
                        <MemberRow key={m.personId} member={m.person} isRequired={requiredVoterIds.has(m.personId)} weight={m.votingWeight} />
                      ))
                    }
                  </div>
                )}
              </div>

              {/* Proxy grants */}
              <div className="bg-white rounded-2xl border border-[#e4e8f0] p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Users size={16} className="text-[#667085]" />
                  <h2 className="font-semibold text-[#03123e] text-sm">Proxies</h2>
                  <span className="text-xs text-[#667085]">per-vote grants — an absent member's ballot cast on their behalf</span>
                </div>

                {proxies.length === 0 && (
                  <p className="text-xs text-[#667085] mb-3">No proxies recorded for this vote.</p>
                )}
                {proxies.length > 0 && (
                  <div className="mb-3 space-y-2">
                    {proxies.map((p: any) => (
                      <div key={p.id} className="flex items-center gap-3 p-2.5 bg-[#f5f7fc] rounded-xl text-sm" data-testid={`proxy-${p.id}`}>
                        <span className="text-[#03123e]">
                          <strong>{p.holderName || 'Unknown'}</strong> holds the proxy of <strong>{p.principalName || 'Unknown'}</strong>
                        </span>
                        {p.used ? (
                          <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-[#34c759]/10 text-[#34c759] font-medium">Ballot cast</span>
                        ) : (
                          <>
                            <span className="ml-auto text-xs text-[#667085]">Not used yet</span>
                            {isOpen && (
                              <button
                                onClick={() => handleRevokeProxy(p.id)}
                                className="text-xs text-[#ff3b30] hover:underline"
                                data-testid={`btn-revoke-proxy-${p.id}`}
                              >
                                Revoke
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {isOpen && (
                  <div className="flex items-end gap-2 flex-wrap">
                    <div>
                      <label className="text-xs text-[#667085] mb-1 block">Absent member (principal)</label>
                      <select
                        value={proxyForm.principalId}
                        onChange={(e) => setProxyForm((f) => ({ ...f, principalId: e.target.value, holderId: f.holderId === e.target.value ? '' : f.holderId }))}
                        className="h-8 px-2 rounded-lg border border-[#e4e8f0] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1457e6]/30"
                        data-testid="select-proxy-principal"
                      >
                        <option value="">Select member…</option>
                        {proxyPrincipalOptions.map((m: any) => (
                          <option key={m.personId} value={m.personId}>{m.person?.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-[#667085] mb-1 block">Proxy holder</label>
                      <select
                        value={proxyForm.holderId}
                        onChange={(e) => setProxyForm((f) => ({ ...f, holderId: e.target.value }))}
                        className="h-8 px-2 rounded-lg border border-[#e4e8f0] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1457e6]/30"
                        data-testid="select-proxy-holder"
                      >
                        <option value="">Select member…</option>
                        {proxyHolderOptions.map((m: any) => (
                          <option key={m.personId} value={m.personId}>{m.person?.name}</option>
                        ))}
                      </select>
                    </div>
                    <button
                      onClick={handleGrantProxy}
                      disabled={savingProxy}
                      className="h-8 px-3 bg-[#1457e6] text-white rounded-lg text-xs font-medium hover:bg-[#1046b8] disabled:opacity-50"
                      data-testid="btn-grant-proxy"
                    >
                      {savingProxy ? 'Recording…' : 'Record Proxy'}
                    </button>
                  </div>
                )}
              </div>

              {/* Supporting documents */}
              <div className="bg-white rounded-2xl border border-[#e4e8f0] p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Paperclip size={16} className="text-[#667085]" />
                    <h2 className="font-semibold text-[#03123e] text-sm">Supporting Materials</h2>
                    {(voteData.documents || []).length > 0 && (
                      <span className="text-xs bg-[#1457e6] text-white px-1.5 py-0.5 rounded-full">{(voteData.documents || []).length}</span>
                    )}
                  </div>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={handleFileUpload}
                      className="hidden"
                      accept=".pdf,.docx,.txt,.xlsx,.pptx,.png,.jpg,.jpeg"
                      data-testid="input-document-upload"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f5f7fc] rounded-xl text-xs font-medium text-[#03123e] hover:bg-[#e4e8f0] disabled:opacity-50 transition-colors"
                      data-testid="btn-upload-document"
                    >
                      <Upload size={13} /> {uploading ? 'Uploading...' : 'Upload'}
                    </button>
                  </div>
                </div>

                {(voteData.documents || []).length === 0 ? (
                  <div
                    className="border-2 border-dashed border-[#e4e8f0] rounded-xl p-8 text-center cursor-pointer hover:border-[#1457e6]/40 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Paperclip size={20} className="text-[#667085] mx-auto mb-2" />
                    <p className="text-xs text-[#667085]">Click to upload supporting materials</p>
                    <p className="text-xs text-[#667085] mt-1">PDF, DOCX, XLSX, PPTX, images up to 20MB</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(voteData.documents || []).map((doc: any) => (
                      <div key={doc.id} className="flex items-center gap-3 p-3 bg-[#f5f7fc] rounded-xl">
                        <FileText size={16} className="text-[#1457e6] flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#03123e] truncate">{doc.title}</p>
                          <p className="text-xs text-[#667085]">
                            {doc.filename} {doc.fileSize ? `· ${(doc.fileSize / 1024).toFixed(0)} KB` : ''}
                            {doc.uploaderName ? ` · ${doc.uploaderName}` : ''}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteDoc(doc.id)}
                          className="p-1.5 text-[#667085] hover:text-[#ff3b30] transition-colors flex-shrink-0"
                          data-testid={`btn-delete-doc-${doc.id}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right column: Meta + Rule */}
            <div className="space-y-5">

              {/* Vote info */}
              <div className="bg-white rounded-2xl border border-[#e4e8f0] p-5 space-y-4">
                <div className="flex items-center gap-2 mb-1">
                  <FileText size={16} className="text-[#667085]" />
                  <h2 className="font-semibold text-[#03123e] text-sm">Details</h2>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-[#667085] mb-0.5">Board</p>
                    <p className="text-sm font-medium text-[#03123e]">{voteData.boardName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#667085] mb-0.5">Type</p>
                    <p className="text-sm font-medium text-[#03123e] capitalize">{voteData.type}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#667085] mb-0.5">Created</p>
                    <p className="text-sm font-medium text-[#03123e]">{formatDate(voteData.createdAt)}</p>
                  </div>
                  {voteData.deadline && (
                    <div>
                      <p className="text-xs text-[#667085] mb-0.5">Deadline</p>
                      <p className="text-sm font-medium text-[#03123e]">{formatDateTime(voteData.deadline)}</p>
                    </div>
                  )}
                  {voteData.closedAt && (
                    <div>
                      <p className="text-xs text-[#667085] mb-0.5">Closed At</p>
                      <p className="text-sm font-medium text-[#03123e]">{formatDateTime(voteData.closedAt)}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Approval rule */}
              {voteData.approvalRule && (
                <div className="bg-white rounded-2xl border border-[#e4e8f0] p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Shield size={16} className="text-[#667085]" />
                    <h2 className="font-semibold text-[#03123e] text-sm">Approval Rule</h2>
                  </div>
                  <p className="text-xs text-[#667085] leading-relaxed">{voteData.approvalRule.summaryText}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="text-xs px-2 py-1 bg-[#f5f7fc] rounded-lg text-[#03123e] capitalize font-medium">
                      {voteData.approvalRule.type?.replace('_', ' ')}
                    </span>
                    {voteData.approvalRule.quorum && (
                      <span className="text-xs px-2 py-1 bg-[#f5f7fc] rounded-lg text-[#03123e]">Quorum: {voteData.approvalRule.quorum}</span>
                    )}
                    {voteData.approvalRule.weighted && (
                      <span className="text-xs px-2 py-1 bg-[#f5f7fc] rounded-lg text-[#03123e]">Weighted</span>
                    )}
                  </div>
                </div>
              )}

              {/* Certificate hash for closed votes */}
              {isClosed && voteData.certificateHash && (
                <div className="bg-white rounded-2xl border border-[#e4e8f0] p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Shield size={16} className="text-[#34c759]" />
                    <h2 className="font-semibold text-[#03123e] text-sm">Certificate Hash</h2>
                  </div>
                  <p className="text-xs font-mono text-[#667085] break-all bg-[#f5f7fc] p-2.5 rounded-lg">{voteData.certificateHash}</p>
                  <p className="text-xs text-[#667085] mt-2">SHA-256 integrity fingerprint</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
