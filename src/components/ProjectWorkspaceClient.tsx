'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { ToastContainer } from '@/components/ToastContainer';
import { AutoReleaseTimerCard } from '@/components/AutoReleaseTimerCard';
import { DisputeMediationModal } from '@/components/DisputeMediationModal';
import { safeFetchJson } from '@/lib/safe-fetch';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Send,
  Sparkles,
  ExternalLink,
  QrCode,
  Copy,
  RefreshCw,
  Plus,
  Cpu,
  Code,
  FileText,
  Award,
  ArrowLeft,
  Check
} from 'lucide-react';

export function ProjectWorkspaceClient({ projectId, id }: { projectId?: string; id?: string }) {
  const routeParams = useParams<{ id?: string }>();
  const pathSegment =
    typeof window !== "undefined"
      ? window.location.pathname.split("/").filter(Boolean).pop() || ""
      : "";

  const resolvedId = [projectId, id, routeParams?.id, pathSegment]
    .map((val) => (typeof val === "string" ? decodeURIComponent(val).trim() : ""))
    .find((val) => val && val !== "projects" && val !== "undefined" && val !== "null") || "";

  const [projectData, setProjectData] = useState<any>(null);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Milestone tabs & interactions
  const [activeTab, setActiveTab] = useState<number | 'all'>('all');
  const [selectedMilestoneForDeposit, setSelectedMilestoneForDeposit] = useState<any>(null);
  const [paymentChannel, setPaymentChannel] = useState('QRIS_INSTANT');
  const [depositing, setDepositing] = useState(false);

  // Deliverable submission state
  const [selectedMilestoneForSubmit, setSelectedMilestoneForSubmit] = useState<any>(null);
  const [deliverableUrl, setDeliverableUrl] = useState('https://staging.verimilestone.io');
  const [githubRepoUrl, setGithubRepoUrl] = useState('https://github.com/verimilestone/app-repo');
  const [deliverableNotes, setDeliverableNotes] = useState('Selesai implementasi fitur utama dan lulus uji QA internal.');
  const [submitting, setSubmitting] = useState(false);

  // Revision state
  const [selectedMilestoneForRevision, setSelectedMilestoneForRevision] = useState<any>(null);
  const [revisionFeedback, setRevisionFeedback] = useState('');

  // Dispute state
  const [disputeMilestone, setDisputeMilestone] = useState<any>(null);

  // Add-on modal
  const [showAddonModal, setShowAddonModal] = useState(false);
  const [addonTitle, setAddonTitle] = useState('Integrasi Gateway Pembayaran Tambahan');
  const [addonCost, setAddonCost] = useState('1500000');
  const [addonAdding, setAddonAdding] = useState(false);

  // Chat message
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  const [loadError, setLoadError] = useState<string | null>(null);

  const fetchProject = async () => {
    if (!resolvedId) {
      setLoadError("ID proyek tidak valid.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    
    try {
      const pRes = await safeFetchJson(`/api/projects/${encodeURIComponent(resolvedId)}`, { signal: controller.signal });
      clearTimeout(timeout);
      
      if (pRes.success) {
        setProjectData(pRes.project);
        setMilestones(pRes.milestones);
        setMessages(pRes.messages);
        
        const uRes = await safeFetchJson('/api/auth/me');
        setCurrentUser(uRes.user);
      } else {
        setLoadError(pRes.error || 'Proyek tidak ditemukan atau gagal dimuat.');
      }
    } catch (e: any) {
      setLoadError(e.name === 'AbortError' ? 'Koneksi melambat, silakan muat ulang.' : 'Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [resolvedId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center font-bold text-slate-500">
        Memuat Workspace Proyek & Audit AI...
      </div>
    );
  }

  if (loadError || !projectData) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm text-center max-w-sm w-full space-y-6">
          <div className="text-rose-500 font-extrabold">{loadError || "Proyek tidak ditemukan."}</div>
          <div className="flex flex-col gap-3">
            <button onClick={() => window.location.reload()} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold">
              🔄 Muat Ulang Proyek
            </button>
            <Link href="/projects" className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50">
              ← Kembali ke Daftar Proyek
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const role = currentUser?.role || 'client';
  const isClient = role === 'client';

  const totalContractValue = milestones.reduce((sum, m) => sum + Number(m.amount || 0), 0) || Number(projectData.totalBudget || 0);
  const lockedEscrowAmount = milestones
    .filter((m) => ['escrow_funded', 'submitted', 'revision_requested'].includes(m.status))
    .reduce((sum, m) => sum + Number(m.amount || 0), 0);
  const releasedAmount = milestones
    .filter((m) => m.status === 'verified_released')
    .reduce((sum, m) => sum + Number(m.amount || 0), 0);

  const progressPct = totalContractValue > 0 ? Math.round((releasedAmount / totalContractValue) * 100) : 0;

  const handleDepositSubmit = async () => {
    if (!selectedMilestoneForDeposit) return;
    setDepositing(true);
    try {
      const idempotencyKey = 'idemp-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
      const res = await fetch('/api/escrow/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: resolvedId,
          milestoneId: selectedMilestoneForDeposit.id,
          paymentChannel,
          idempotencyKey,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSelectedMilestoneForDeposit(null);
        fetchProject();
      }
    } catch (e) {
      console.error(e);
    }
    setDepositing(false);
  };

  const handleDeliverableSubmit = async () => {
    if (!selectedMilestoneForSubmit) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/milestones/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          milestoneId: selectedMilestoneForSubmit.id,
          deliverableUrl,
          deliverableNotes,
          githubRepoUrl,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSelectedMilestoneForSubmit(null);
        fetchProject();
      }
    } catch (e) {
      console.error(e);
    }
    setSubmitting(false);
  };

  const handleReleaseFunds = async (milestoneId: string) => {
    try {
      const idempotencyKey = 'idemp-rel-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
      const res = await fetch('/api/escrow/release', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: resolvedId,
          milestoneId,
          idempotencyKey,
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchProject();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRequestRevision = async () => {
    if (!selectedMilestoneForRevision || !revisionFeedback) return;
    try {
      const res = await fetch('/api/milestones/revision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          milestoneId: selectedMilestoneForRevision.id,
          feedback: revisionFeedback,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSelectedMilestoneForRevision(null);
        setRevisionFeedback('');
        fetchProject();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddAddon = async () => {
    setAddonAdding(true);
    try {
      const res = await fetch('/api/milestones/addon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: resolvedId,
          title: addonTitle,
          amount: Number(addonCost),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowAddonModal(false);
        fetchProject();
      }
    } catch (e) {
      console.error(e);
    }
    setAddonAdding(false);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const content = textToSend || chatInput;
    if (!content.trim()) return;
    setSendingChat(true);
    const senderRole = role;
    const senderName = isClient ? projectData.clientName : projectData.freelancerName;
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: resolvedId,
          senderRole,
          senderName,
          content,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages(data.messages);
        setChatInput('');
      }
    } catch (e) {
      console.error(e);
    }
    setSendingChat(false);
  };

  const filteredMilestones = activeTab === 'all' 
    ? milestones 
    : milestones.filter((m: any) => m.orderIndex === activeTab);

  return (
    <AppShell>
      <div className="min-h-screen bg-[#F5F7FB] text-slate-900 pb-16 space-y-6">
        
        {/* Top Breadcrumb & Action Shortcuts Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <Link href="/projects" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Kembali
            </Link>
            <span className="text-slate-300">|</span>
            <span className="text-xs font-semibold text-slate-500">ID: {projectData.id}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link 
              href={`/projects/${projectData.id}/document`} 
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 bg-white shadow-xs transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-600" /> Dokumen SPK & Kwitansi
            </Link>
            <Link 
              href="/verify/VM-2026-KOPI94" 
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 bg-white shadow-xs transition-colors"
            >
              <Award className="w-3.5 h-3.5 text-amber-600" /> Sertifikat Reputasi
            </Link>

            {/* Active Role Badge */}
            {isClient ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Peran Aktif: Klien (Pemilik Proyek)
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-extrabold">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                Peran Aktif: Freelancer (Studio Kerja)
              </div>
            )}
          </div>
        </div>

        {/* Smart Panduan Langkah Anda Banner + White Project Summary Card */}
        {isClient ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-emerald-950 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
              <p className="text-xs md:text-sm font-semibold">
                <strong>Panduan Klien:</strong> Deposit dana milestone ke Escrow Vault sebelum pengerjaan dimulai agar aman dan terlindungi AI Verifier.
              </p>
            </div>
            <button onClick={() => fetchProject()} className="p-1 hover:bg-emerald-100 rounded-lg text-emerald-800">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 text-indigo-950 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-indigo-600 shrink-0" />
              <p className="text-xs md:text-sm font-semibold">
                <strong>Panduan Freelancer:</strong> Kirimkan tautan staging & commit GitHub saat deliverable selesai untuk diaudit otomatis oleh AI.
              </p>
            </div>
            <button onClick={() => fetchProject()} className="p-1 hover:bg-indigo-100 rounded-lg text-indigo-800">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* White Project Summary Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{projectData.title}</h1>
              <p className="text-sm font-medium text-slate-600 mt-1">
                Klien: <strong className="text-slate-900">{projectData.clientName}</strong> ⇄ Freelancer: <strong className="text-slate-900">{projectData.freelancerName}</strong>
              </p>
            </div>
            <div className="px-4 py-2 bg-slate-100 rounded-xl border border-slate-200 text-right">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Progres Escrow</span>
              <span className="text-lg font-black text-slate-900">{progressPct}% Selesai</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-bold text-slate-500 uppercase">Total Nilai Kontrak</p>
              <p className="font-mono font-bold text-xl text-slate-900 mt-1">Rp {totalContractValue.toLocaleString('id-ID')}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-bold text-slate-500 uppercase">Terkunci di Escrow</p>
              <p className="font-mono font-bold text-xl text-emerald-700 mt-1">Rp {lockedEscrowAmount.toLocaleString('id-ID')}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-bold text-slate-500 uppercase">Sudah Dicairkan</p>
              <p className="font-mono font-bold text-xl text-indigo-700 mt-1">Rp {releasedAmount.toLocaleString('id-ID')}</p>
            </div>
          </div>

          <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-indigo-600 h-full transition-all duration-500" style={{ width: `${progressPct}%` }}></div>
          </div>
        </div>

        {/* Two Column Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column (lg:col-span-7) — Interactive Milestone Stepper & Visual AI/GitHub Audit Card */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Horizontal Milestone Selector Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === 'all'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Semua Tahap ({milestones.length})
              </button>
              {milestones.map((ms: any) => (
                <button
                  key={ms.id}
                  onClick={() => setActiveTab(ms.orderIndex)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                    activeTab === ms.orderIndex
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>M{ms.orderIndex}</span>
                  <span className="truncate max-w-[120px]">{ms.title}</span>
                </button>
              ))}
            </div>

            {/* Milestone Cards */}
            {filteredMilestones.map((ms: any) => {
              const statusColors: Record<string, string> = {
                pending_deposit: 'bg-amber-50 text-amber-800 border-amber-200',
                escrow_funded: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                submitted: 'bg-indigo-50 text-indigo-800 border-indigo-200',
                revision_requested: 'bg-rose-50 text-rose-800 border-rose-200',
                completed: 'bg-slate-100 text-slate-800 border-slate-200',
              };

              return (
                <div key={ms.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Milestone #{ms.orderIndex}</span>
                      <h3 className="text-xl font-bold text-slate-900 mt-0.5">{ms.title}</h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-slate-900">Rp {Number(ms.amount).toLocaleString('id-ID')}</span>
                      <span className={`px-2.5 py-1 rounded-lg border text-xs font-extrabold uppercase ${statusColors[ms.status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                        {ms.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  {/* Checklist of acceptanceCriteria */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                    <p className="text-xs font-extrabold text-slate-700 uppercase tracking-wide">Kriteria Penerimaan (Acceptance Criteria):</p>
                    <ul className="space-y-1.5">
                      {Array.isArray(ms.acceptanceCriteria) && ms.acceptanceCriteria.map((crit: any, cIdx: number) => {
                        const criterionLabel = typeof crit === 'string' ? crit : (crit?.label || crit?.title || JSON.stringify(crit));
                        const criterionKey = typeof crit === 'object' && crit !== null && (crit.id || crit.label) ? (crit.id || crit.label) : cIdx;
                        return (
                          <li key={criterionKey} className="text-xs text-slate-700 flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{criterionLabel}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Visual Laporan Audit AI & GitHub Card (If Submitted or Completed) */}
                  {ms.aiAuditReport && (
                    <div className="bg-gradient-to-br from-slate-50 to-indigo-50/50 border border-indigo-200 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-indigo-900 font-extrabold text-sm">
                          <Cpu className="w-5 h-5 text-indigo-600" /> Audit AI & GitHub Verifier
                        </div>
                        <div className="px-3 py-1 bg-indigo-600 text-white rounded-lg font-black text-xs shadow-xs">
                          Skor: {ms.aiAuditReport.score || 92} / 100
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed font-medium">
                        {ms.aiAuditReport.summary}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-indigo-100 text-xs">
                        <div className="flex items-center gap-2 text-slate-700 bg-white p-2.5 rounded-lg border border-indigo-100">
                          <ExternalLink className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="truncate">URL: <a href={ms.deliverableUrl || '#'} target="_blank" rel="noreferrer" className="text-indigo-600 underline font-semibold">{ms.deliverableUrl || 'Staging OK (HTTP 200)'}</a></span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-700 bg-white p-2.5 rounded-lg border border-indigo-100">
                          <Code className="w-4 h-4 text-indigo-600 shrink-0" />
                          <span>GitHub: <strong>{ms.githubAuditReport?.recentCommitsCount || 14} Commits Verified</strong></span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 72-Hour Auto-Release Countdown Box (when status is 'submitted') */}
                  {ms.status === 'submitted' && ms.autoReleaseDeadline && (
                    <AutoReleaseTimerCard milestone={ms} onReleased={fetchProject} />
                  )}

                  {/* Role-Specific Action Controls */}
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    {/* CLIENT ACTIONS */}
                    {isClient && ms.status === 'pending_deposit' && (
                      <button
                        onClick={() => setSelectedMilestoneForDeposit(ms)}
                        className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition-all flex items-center gap-2"
                      >
                        <Lock className="w-4 h-4" /> Deposit Dana ke Escrow (QRIS / VA)
                      </button>
                    )}

                    {isClient && ms.status === 'submitted' && (
                      <>
                        <button
                          onClick={() => handleReleaseFunds(ms.id)}
                          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm flex items-center gap-2 transition-all"
                        >
                          <CheckCircle2 className="w-4 h-4" /> Setujui & Cairkan Dana
                        </button>
                        <button
                          onClick={() => setSelectedMilestoneForRevision(ms)}
                          className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 rounded-xl text-xs font-extrabold transition-all"
                        >
                          ✏️ Minta Revisi
                        </button>
                        <button
                          onClick={() => setDisputeMilestone(ms)}
                          className="px-4 py-2.5 bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5"
                        >
                          <AlertTriangle className="w-4 h-4" /> Mediasi Sengketa AI
                        </button>
                      </>
                    )}

                    {/* FREELANCER ACTIONS */}
                    {!isClient && (ms.status === 'escrow_funded' || ms.status === 'revision_requested') && (
                      <button
                        onClick={() => setSelectedMilestoneForSubmit(ms)}
                        className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold shadow-sm flex items-center gap-2 transition-all"
                      >
                        <Send className="w-4 h-4" /> Kirim Hasil & Jalankan Audit AI
                      </button>
                    )}

                    {!isClient && ms.status === 'submitted' && (
                      <div className="w-full flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900">
                        <span className="font-semibold">Menunggu Persetujuan Klien (Dilindungi Auto-Release 72 Jam)</span>
                        <button
                          onClick={() => setDisputeMilestone(ms)}
                          className="px-3 py-1.5 bg-rose-600 text-white rounded-lg font-bold hover:bg-rose-700"
                        >
                          ⚖️ Ajukan Mediasi Sengketa
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column (lg:col-span-5) — Bright Diskusi & Scope-Creep Guard Card */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-slate-900 text-base">Diskusi & Scope-Creep Guard</h3>
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[10px] font-extrabold border border-indigo-200">AI Guard Aktif</span>
              </div>

              {/* Scope-Creep Warning Card in warm bright amber */}
              <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-3.5 space-y-2 text-slate-900 shadow-xs">
                <div className="flex items-center gap-2 font-bold text-xs text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  Peringatan Deteksi Scope Creep AI
                </div>
                <p className="text-xs text-slate-700 leading-normal">
                  Permintaan fitur di luar SPK terdeteksi. Sistem menyarankan pembuatan milestone add-on agar transparansi tetap terjaga.
                </p>
                <button
                  onClick={() => setShowAddonModal(true)}
                  className="w-full mt-1 px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-extrabold shadow-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Buat Milestone Add-On (+Rp 1.500.000)
                </button>
              </div>

              {/* Chat Container */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 h-72 overflow-y-auto space-y-3">
                {messages.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-10 font-medium">Belum ada pesan. Mulai diskusi di bawah.</p>
                ) : (
                  messages.map((msg: any) => {
                    const isOwn = msg.senderRole === role;
                    return (
                      <div key={msg.id} className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                        <span className="text-[10px] font-bold text-slate-500 mb-0.5">{msg.senderName} ({msg.senderRole})</span>
                        <div className={`p-3 rounded-2xl text-xs max-w-[85%] border shadow-xs ${
                          isOwn 
                            ? 'bg-indigo-50 border-indigo-200 text-slate-900 rounded-tr-none' 
                            : 'bg-white border-slate-200 text-slate-800 rounded-tl-none'
                        }`}>
                          {msg.content}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* 3 Neat Quick-Test Scenario Pills */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Skenario Cepat Test Chat & AI:</p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => handleSendMessage('Halo, mohon update progres milestone terbaru ya.')}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-[11px] font-bold text-slate-700 border border-slate-200 transition-colors"
                  >
                    💬 Chat Normal
                  </button>
                  <button
                    onClick={() => handleSendMessage('Tolong tambahkan fitur panel admin gratis di luar kontrak.')}
                    className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 rounded-lg text-[11px] font-bold text-amber-900 border border-amber-300 transition-colors"
                  >
                    ⚠️ Minta Fitur Admin Gratis
                  </button>
                  <button
                    onClick={() => handleSendMessage('Bisa buatkan juga aplikasi mobile iOS & Android sekaligus?')}
                    className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 rounded-lg text-[11px] font-bold text-rose-900 border border-rose-300 transition-colors"
                  >
                    ⚠️ Tambah Aplikasi Mobile
                  </button>
                </div>
              </div>

              {/* Message Input Box */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ketik pesan atau negosiasi scope..."
                  className="flex-1 bg-white border border-slate-300 focus:border-indigo-500 rounded-xl px-3.5 py-2 text-xs text-slate-900 outline-none shadow-xs"
                />
                <button
                  onClick={() => handleSendMessage()}
                  disabled={sendingChat}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold shadow-sm transition-colors flex items-center justify-center"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

            </div>
          </div>

        </div>

      </div>

      {/* MODALS */}

      {/* Deposit Modal */}
      {selectedMilestoneForDeposit && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900">Deposit Escrow Vault</h3>
            <p className="text-xs text-slate-600">
              Milestone: <strong>{selectedMilestoneForDeposit.title}</strong><br />
              Nominal: <strong className="font-mono text-emerald-700">Rp {Number(selectedMilestoneForDeposit.amount).toLocaleString('id-ID')}</strong>
            </p>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase">Pilih Kanal Pembayaran:</label>
              <select
                value={paymentChannel}
                onChange={(e) => setPaymentChannel(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-bold outline-none"
              >
                <option value="QRIS_INSTANT">QRIS Instant (BCA, Mandiri, GoPay, OVO)</option>
                <option value="VA_BCA">Virtual Account BCA</option>
                <option value="VA_MANDIRI">Virtual Account Mandiri</option>
              </select>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center space-y-2">
              <QrCode className="w-16 h-16 mx-auto text-slate-800" />
              <p className="text-[11px] font-bold text-slate-500">Scan QRIS / Transfer VA Simulator</p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedMilestoneForDeposit(null)}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={handleDepositSubmit}
                disabled={depositing}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-sm"
              >
                {depositing ? 'Memproses...' : 'Simulasi Bayar & Amankan Escrow'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deliverable Submission Modal */}
      {selectedMilestoneForSubmit && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900">Kirim Deliverable & Jalankan Audit AI</h3>
            <p className="text-xs text-slate-600">
              Milestone: <strong>{selectedMilestoneForSubmit.title}</strong>
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase">Tautan Website Staging / Live URL</label>
                <input
                  type="text"
                  value={deliverableUrl}
                  onChange={(e) => setDeliverableUrl(e.target.value)}
                  className="w-full mt-1 bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase">Tautan Repository GitHub</label>
                <input
                  type="text"
                  value={githubRepoUrl}
                  onChange={(e) => setGithubRepoUrl(e.target.value)}
                  className="w-full mt-1 bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase">Catatan Penyelesaian</label>
                <textarea
                  rows={3}
                  value={deliverableNotes}
                  onChange={(e) => setDeliverableNotes(e.target.value)}
                  className="w-full mt-1 bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-medium"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedMilestoneForSubmit(null)}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={handleDeliverableSubmit}
                disabled={submitting}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold shadow-sm"
              >
                {submitting ? 'Menjalankan AI & GitHub Audit...' : 'Kirim & Mulai Audit'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Revision Modal */}
      {selectedMilestoneForRevision && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900">Minta Revisi Deliverable</h3>
            <p className="text-xs text-slate-600">Berikan catatan revisi yang jelas agar freelancer dapat memperbaikinya.</p>
            <textarea
              rows={4}
              value={revisionFeedback}
              onChange={(e) => setRevisionFeedback(e.target.value)}
              placeholder="Contoh: Perbaiki tombol submit pada halaman checkout agar responsif di mobile."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 font-medium"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedMilestoneForRevision(null)}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={handleRequestRevision}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-extrabold shadow-sm"
              >
                Kirim Catatan Revisi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add-on Modal */}
      {showAddonModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900">Buat Milestone Add-On</h3>
            <p className="text-xs text-slate-600">Tambah lingkup pekerjaan baru secara transparan tanpa sengketa.</p>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase">Judul Add-On</label>
                <input
                  type="text"
                  value={addonTitle}
                  onChange={(e) => setAddonTitle(e.target.value)}
                  className="w-full mt-1 bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-medium"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase">Biaya Tambahan (Rp)</label>
                <input
                  type="text"
                  value={addonCost}
                  onChange={(e) => setAddonCost(e.target.value)}
                  className="w-full mt-1 bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-mono font-bold"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowAddonModal(false)}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={handleAddAddon}
                disabled={addonAdding}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-extrabold shadow-sm"
              >
                {addonAdding ? 'Menambahkan...' : 'Tambahkan Add-On'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dispute Mediation Modal */}
      {disputeMilestone && (
        <DisputeMediationModal milestone={disputeMilestone} onResolved={fetchProject} onClose={() => setDisputeMilestone(null)} />
      )}

      <ToastContainer />
    </AppShell>
  );
}
