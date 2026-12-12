'use client';

import React, { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { ToastContainer } from '@/components/ToastContainer';
import { useAppStore } from '@/store/use-app-store';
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
  Check,
  RefreshCw,
  Plus,
  Cpu,
} from 'lucide-react';

export function ProjectWorkspaceClient({ id }: { id: string }) {
  const { activeRole, addToast } = useAppStore();

  const [projectData, setProjectData] = useState<any>(null);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states for Deposit
  const [selectedMilestoneForDeposit, setSelectedMilestoneForDeposit] = useState<any>(null);
  const [paymentChannel, setPaymentChannel] = useState('QRIS_INSTANT');
  const [depositing, setDepositing] = useState(false);

  // Deliverable submission state
  const [selectedMilestoneForSubmit, setSelectedMilestoneForSubmit] = useState<any>(null);
  const [deliverableUrl, setDeliverableUrl] = useState('');
  const [deliverableNotes, setDeliverableNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Chat message input
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  // Revision modal state
  const [selectedMilestoneForRevision, setSelectedMilestoneForRevision] = useState<any>(null);
  const [revisionFeedback, setRevisionFeedback] = useState('');

  const fetchProject = async () => {
    try {
      const res = await fetch(`/api/projects/${id}`);
      const data = await res.json();
      if (data.success) {
        setProjectData(data.project);
        setMilestones(data.milestones);
        setMessages(data.messages);
      }
      setLoading(false);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  const handleDepositSubmit = async () => {
    if (!selectedMilestoneForDeposit) return;
    setDepositing(true);
    try {
      const idempotencyKey = 'idemp-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
      const res = await fetch('/api/escrow/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: id,
          milestoneId: selectedMilestoneForDeposit.id,
          paymentChannel,
          idempotencyKey,
        }),
      });
      const data = await res.json();
      if (data.success) {
        addToast('Deposit dana escrow berhasil diamankan!', 'success');
        setSelectedMilestoneForDeposit(null);
        fetchProject();
      } else {
        addToast(data.error || 'Gagal deposit.', 'error');
      }
    } catch (e) {
      console.error(e);
      addToast('Terjadi kesalahan.', 'error');
    }
    setDepositing(false);
  };

  const handleDeliverableSubmit = async () => {
    if (!selectedMilestoneForSubmit || !deliverableUrl || !deliverableNotes) {
      addToast('Harap isi URL dan catatan deliverable.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/milestones/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          milestoneId: selectedMilestoneForSubmit.id,
          deliverableUrl,
          deliverableNotes,
        }),
      });
      const data = await res.json();
      if (data.success) {
        addToast('Deliverable berhasil dikirim & diaudit AI!', 'success');
        setSelectedMilestoneForSubmit(null);
        setDeliverableUrl('');
        setDeliverableNotes('');
        fetchProject();
      } else {
        addToast(data.error || 'Gagal mengirim deliverable.', 'error');
      }
    } catch (e) {
      console.error(e);
      addToast('Terjadi kesalahan.', 'error');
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
          projectId: id,
          milestoneId,
          idempotencyKey,
        }),
      });
      const data = await res.json();
      if (data.success) {
        addToast('Dana milestone berhasil dicairkan ke freelancer!', 'success');
        fetchProject();
      } else {
        addToast(data.error || 'Gagal mencairkan dana.', 'error');
      }
    } catch (e) {
      console.error(e);
      addToast('Terjadi kesalahan.', 'error');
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
        addToast('Permintaan revisi dikirim.', 'info');
        setSelectedMilestoneForRevision(null);
        setRevisionFeedback('');
        fetchProject();
      } else {
        addToast(data.error || 'Gagal meminta revisi.', 'error');
      }
    } catch (e) {
      console.error(e);
      addToast('Terjadi kesalahan.', 'error');
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const content = textToSend || chatInput;
    if (!content.trim()) return;

    setSendingChat(true);
    const senderRole = activeRole;
    const senderName = activeRole === 'client' ? projectData?.clientName : projectData?.freelancerName;

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: id,
          senderRole,
          senderName,
          content,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setChatInput('');
        if (data.isScopeCreep) {
          addToast('⚠️ Peringatan Scope-Creep terdeteksi oleh AI Guardian!', 'warning');
        }
        fetchProject();
      }
    } catch (e) {
      console.error(e);
      addToast('Gagal mengirim pesan.', 'error');
    }
    setSendingChat(false);
  };

  const handleCreateAddOn = async (scopeCreepData: any) => {
    try {
      const res = await fetch('/api/milestones/addon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: id,
          title: scopeCreepData.suggestedAddOnTitle,
          description: scopeCreepData.suggestedAddOnDescription,
          amount: scopeCreepData.estimatedCostIdr,
        }),
      });
      const data = await res.json();
      if (data.success) {
        addToast('Milestone Add-On berhasil dibuat!', 'success');
        fetchProject();
      } else {
        addToast(data.error || 'Gagal membuat add-on.', 'error');
      }
    } catch (e) {
      console.error(e);
      addToast('Terjadi kesalahan.', 'error');
    }
  };

  if (loading || !projectData) {
    return (
      <div className="min-h-screen flex flex-col bg-[#070B14] text-slate-100">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-slate-400">Memuat Ruang Kerja Escrow...</div>
      </div>
    );
  }

  const totalBudget = Number(projectData.totalBudget);
  const escrowBalance = Number(projectData.escrowBalance);
  const releasedAmount = Number(projectData.releasedAmount);
  const progressPct = totalBudget > 0 ? Math.round((releasedAmount / totalBudget) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#070B14] text-slate-100 relative">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Visual Escrow Vault Card */}
        <div className="bg-slate-900/80 backdrop-blur-2xl border border-emerald-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
                  Brankas Escrow Aktif
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {projectData.clientName} ⇄ {projectData.freelancerName}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{projectData.title}</h1>
            </div>

            <div className="flex items-center gap-3 bg-slate-950/80 px-4 py-2.5 rounded-2xl border border-white/10">
              <div className={`w-3 h-3 rounded-full ${activeRole === 'client' ? 'bg-emerald-400' : 'bg-amber-400'} animate-pulse`} />
              <span className="text-xs font-bold text-slate-300">
                Peran Aktif: <span className={activeRole === 'client' ? 'text-emerald-400' : 'text-amber-400'}>{activeRole === 'client' ? 'Klien (Pemilik Proyek)' : 'Freelancer'}</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-6 rounded-2xl bg-slate-950/60 border border-white/5 mb-6">
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Total Nilai Kontrak</div>
              <div className="font-mono text-2xl font-extrabold text-white tabular-nums">
                Rp {totalBudget.toLocaleString('id-ID')}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">Terkunci di Escrow</div>
              <div className="font-mono text-2xl font-extrabold text-emerald-400 tabular-nums">
                Rp {escrowBalance.toLocaleString('id-ID')}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-1">Sudah Dicairkan</div>
              <div className="font-mono text-2xl font-extrabold text-cyan-400 tabular-nums">
                Rp {releasedAmount.toLocaleString('id-ID')}
              </div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-2">
              <span>Progres Pencairan Escrow</span>
              <span className="font-mono font-bold text-slate-200">{progressPct}% Selesai</span>
            </div>
            <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden p-0.5 border border-white/10">
              <div
                className="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Two Columns: Milestones (65%) & Chat / Scope Guard (35%) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Milestone Timeline */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-slate-900/65 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8">
              <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span>Tahapan Milestone & Status Escrow</span>
              </h2>

              <div className="space-y-6">
                {milestones.map((ms, index) => {
                  const isPending = ms.status === 'pending_deposit';
                  const isFunded = ms.status === 'escrow_funded';
                  const isSubmitted = ms.status === 'submitted';
                  const isRevision = ms.status === 'revision_requested';
                  const isReleased = ms.status === 'verified_released';

                  return (
                    <div
                      key={ms.id}
                      className={`p-6 rounded-2xl border transition-all ${
                        isReleased
                          ? 'bg-emerald-950/20 border-emerald-500/30'
                          : isSubmitted
                          ? 'bg-cyan-950/20 border-cyan-500/30'
                          : isFunded
                          ? 'bg-teal-950/20 border-teal-500/30'
                          : 'bg-slate-950/60 border-white/10'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center font-mono font-bold text-xs text-slate-300">
                            #{index + 1}
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-white">{ms.title}</h3>
                            <p className="text-xs text-slate-400 font-mono mt-0.5">Rp {Number(ms.amount).toLocaleString('id-ID')}</p>
                          </div>
                        </div>

                        {/* Status Badge */}
                        <div>
                          {isPending && (
                            <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-bold border border-amber-500/20 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" /> Menunggu Deposit
                            </span>
                          )}
                          {isFunded && (
                            <span className="px-3 py-1 rounded-full bg-teal-500/10 text-teal-400 text-xs font-bold border border-teal-500/20 flex items-center gap-1.5">
                              <Lock className="w-3.5 h-3.5" /> Dana Diamankan (Escrow)
                            </span>
                          )}
                          {isSubmitted && (
                            <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-bold border border-cyan-500/20 flex items-center gap-1.5">
                              <Cpu className="w-3.5 h-3.5" /> Menunggu Verifikasi AI
                            </span>
                          )}
                          {isRevision && (
                            <span className="px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 text-xs font-bold border border-rose-500/20 flex items-center gap-1.5">
                              <AlertTriangle className="w-3.5 h-3.5" /> Revisi Diminta
                            </span>
                          )}
                          {isReleased && (
                            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20 flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Terverifikasi & Cair
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 mb-4 leading-relaxed">{ms.description}</p>

                      {/* Acceptance Criteria Checklist */}
                      <div className="space-y-2 mb-4 bg-slate-900/60 p-4 rounded-xl border border-white/5">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Kriteria Penerimaan (Acceptance Criteria):</div>
                        {ms.acceptanceCriteria?.map((ac: any) => (
                          <div key={ac.id} className="flex items-center gap-2 text-xs text-slate-300">
                            <Check className={`w-3.5 h-3.5 ${ac.passed ? 'text-emerald-400' : 'text-slate-500'}`} />
                            <span>{ac.label}</span>
                          </div>
                        ))}
                      </div>

                      {/* AI Audit Report if submitted or released */}
                      {ms.aiAuditReport && (
                        <div className="mb-4 p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/30 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                              <Cpu className="w-4 h-4" /> AI Deliverable Audit Report
                            </span>
                            <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono text-xs font-bold">
                              Skor: {ms.aiAuditReport.overallScore}/100
                            </span>
                          </div>
                          <p className="text-xs text-slate-300">{ms.aiAuditReport.summary}</p>
                          {ms.deliverableUrl && (
                            <a
                              href={ms.deliverableUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:underline mt-1"
                            >
                              <ExternalLink className="w-3.5 h-3.5" /> Tautan Hasil Kerja: {ms.deliverableUrl}
                            </a>
                          )}
                        </div>
                      )}

                      {/* Role-Aware Action Buttons */}
                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        {/* CLIENT ACTIONS */}
                        {activeRole === 'client' && isPending && (
                          <button
                            onClick={() => setSelectedMilestoneForDeposit(ms)}
                            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 font-extrabold text-xs shadow-lg shadow-emerald-500/20 hover:brightness-110 transition-all flex items-center gap-2"
                          >
                            <Lock className="w-4 h-4" />
                            <span>Deposit Dana ke Escrow (QRIS / VA)</span>
                          </button>
                        )}

                        {activeRole === 'client' && isSubmitted && (
                          <>
                            <button
                              onClick={() => handleReleaseFunds(ms.id)}
                              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-extrabold text-xs shadow-lg shadow-emerald-500/20 hover:brightness-110 transition-all flex items-center gap-2"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Setujui & Cairkan Dana</span>
                            </button>
                            <button
                              onClick={() => setSelectedMilestoneForRevision(ms)}
                              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-white/10 transition-all"
                            >
                              Minta Revisi
                            </button>
                          </>
                        )}

                        {/* FREELANCER ACTIONS */}
                        {activeRole === 'freelancer' && (isFunded || isRevision) && (
                          <button
                            onClick={() => setSelectedMilestoneForSubmit(ms)}
                            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold text-xs shadow-lg shadow-amber-500/25 hover:brightness-110 transition-all flex items-center gap-2"
                          >
                            <Send className="w-4 h-4" />
                            <span>Kirim Hasil Kerja & Jalankan Audit AI</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Ruang Diskusi & Scope-Creep Guard Chat */}
          <div className="lg:col-span-5 flex flex-col bg-slate-900/65 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 h-[750px]">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
              <div>
                <h2 className="text-base font-bold text-white">Ruang Diskusi & Scope-Creep Guard</h2>
                <p className="text-[11px] text-slate-400">Dipantau real-time oleh AI Contract Guardian</p>
              </div>
              <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
            </div>

            {/* Quick Test Scenario Chips */}
            <div className="mb-4">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Uji Cepat Skenario Scope-Creep:</div>
              <div className="flex flex-col gap-1.5">
                <button
                  onClick={() => handleSendMessage('Halo, progres desain halaman utama sudah sesuai ya?')}
                  className="text-left text-[11px] px-3 py-2 rounded-xl bg-slate-950/80 hover:bg-emerald-500/10 text-slate-300 border border-white/5 transition-all truncate"
                >
                  💬 Normal: "Progres desain halaman utama sudah sesuai..."
                </button>
                <button
                  onClick={() => handleSendMessage('Sekalian buatkan halaman dashboard admin & integrasi payment gateway Midtrans ya, gratis kan?')}
                  className="text-left text-[11px] px-3 py-2 rounded-xl bg-amber-950/30 hover:bg-amber-950/50 text-amber-300 border border-amber-500/30 transition-all truncate"
                >
                  ⚡ Creep: "Sekalian buatkan dashboard admin & Midtrans ya..."
                </button>
                <button
                  onClick={() => handleSendMessage('Tolong tambahkan fitur aplikasi mobile Android & iOS juga di luar web ini.')}
                  className="text-left text-[11px] px-3 py-2 rounded-xl bg-amber-950/30 hover:bg-amber-950/50 text-amber-300 border border-amber-500/30 transition-all truncate"
                >
                  ⚡ Creep: "Tolong tambahkan fitur aplikasi mobile Android & iOS..."
                </button>
              </div>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4">
              {messages.map((msg) => {
                const isAI = msg.senderRole === 'ai_guardian';
                const isCreep = msg.isScopeCreep;

                return (
                  <div
                    key={msg.id}
                    className={`p-4 rounded-2xl text-xs space-y-2 ${
                      isAI
                        ? isCreep
                          ? 'bg-gradient-to-r from-amber-950/60 to-orange-950/60 border border-amber-500/40 text-amber-200'
                          : 'bg-cyan-950/30 border border-cyan-500/30 text-cyan-200'
                        : 'bg-slate-950/80 border border-white/10 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{msg.senderName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>

                    {/* Scope Creep Add-On Action Button */}
                    {isCreep && msg.scopeCreepData && (
                      <div className="pt-2">
                        <button
                          onClick={() => handleCreateAddOn(msg.scopeCreepData)}
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold text-xs shadow-md hover:brightness-110 transition-all flex items-center justify-center gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          <span>+ Buat Milestone Add-On (Rp {Number(msg.scopeCreepData.estimatedCostIdr).toLocaleString('id-ID')})</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Chat Input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ketik pesan atau permintaan revisi..."
                className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-emerald-400 transition-colors"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={sendingChat}
                className="p-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 hover:brightness-110 transition-all shadow-md shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* DEPOSIT MODAL (QRIS & VA Simulation) */}
      {selectedMilestoneForDeposit && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Simulasi Pembayaran Escrow</h3>
              <button
                onClick={() => setSelectedMilestoneForDeposit(null)}
                className="text-slate-400 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div>
              <div className="text-xs text-slate-400">Milestone:</div>
              <div className="font-bold text-white text-sm">{selectedMilestoneForDeposit.title}</div>
              <div className="font-mono text-emerald-400 text-lg font-extrabold mt-1">
                Rp {Number(selectedMilestoneForDeposit.amount).toLocaleString('id-ID')}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Pilih Kanal Pembayaran</label>
              <select
                value={paymentChannel}
                onChange={(e) => setPaymentChannel(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-emerald-400"
              >
                <option value="QRIS_INSTANT">QRIS Instant (GoPay, OVO, Dana, BCA Mobile)</option>
                <option value="VA_BCA">Virtual Account BCA (Automated Verification)</option>
                <option value="VA_BNI">Virtual Account BNI</option>
              </select>
            </div>

            {paymentChannel === 'QRIS_INSTANT' ? (
              <div className="bg-white p-6 rounded-2xl flex flex-col items-center justify-center space-y-3">
                <QrCode className="w-36 h-36 text-slate-950" />
                <span className="text-[11px] text-slate-600 font-bold">Scan QRIS untuk simulasi deposit instan</span>
              </div>
            ) : (
              <div className="bg-slate-950 p-4 rounded-2xl border border-white/10 space-y-2">
                <div className="text-[11px] text-slate-400">Nomor Virtual Account ({paymentChannel}):</div>
                <div className="flex items-center justify-between font-mono font-extrabold text-white text-sm">
                  <span>8800 1293 8472 9102</span>
                  <button
                    onClick={() => addToast('Nomor VA disalin!', 'info')}
                    className="p-1.5 rounded-lg bg-white/10 text-emerald-400 hover:bg-white/20 text-xs flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" /> Salin
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={handleDepositSubmit}
              disabled={depositing}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/25 hover:brightness-110 transition-all flex items-center justify-center gap-2"
            >
              {depositing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Memproses Transaksi ACID...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simulasikan Pembayaran Berhasil</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* SUBMIT DELIVERABLE MODAL */}
      {selectedMilestoneForSubmit && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/40 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Kirim Hasil Kerja & Audit AI</h3>
              <button
                onClick={() => setSelectedMilestoneForSubmit(null)}
                className="text-slate-400 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div>
              <div className="text-xs text-slate-400">Milestone:</div>
              <div className="font-bold text-white text-sm">{selectedMilestoneForSubmit.title}</div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Tautan Hasil Kerja (URL Staging / Live)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={deliverableUrl}
                  onChange={(e) => setDeliverableUrl(e.target.value)}
                  placeholder="https://staging.project.test"
                  className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-400"
                />
                <button
                  onClick={() => setDeliverableUrl('https://staging.kopi-nusantara.test')}
                  className="px-3 rounded-xl bg-slate-800 text-xs font-bold text-amber-400 hover:bg-slate-700 border border-white/10"
                >
                  Contoh URL
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Catatan Pengerjaan untuk AI Auditor</label>
              <textarea
                rows={4}
                value={deliverableNotes}
                onChange={(e) => setDeliverableNotes(e.target.value)}
                placeholder="Jelaskan fungsionalitas yang telah diselesaikan sesuai kriteria penerimaan..."
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-4 text-xs text-white focus:outline-none focus:border-amber-400 resize-none"
              />
            </div>

            <button
              onClick={handleDeliverableSubmit}
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-extrabold text-sm shadow-lg shadow-amber-500/25 hover:brightness-110 transition-all flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>AI Sedang Mengaudit Deliverable...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Kirim & Jalankan Audit AI</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* REVISION MODAL */}
      {selectedMilestoneForRevision && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-500/40 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Minta Revisi Milestone</h3>
              <button
                onClick={() => setSelectedMilestoneForRevision(null)}
                className="text-slate-400 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Catatan / Umpan Balik Revisi</label>
              <textarea
                rows={4}
                value={revisionFeedback}
                onChange={(e) => setRevisionFeedback(e.target.value)}
                placeholder="Tuliskan bagian yang perlu diperbaiki oleh freelancer..."
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-4 text-xs text-white focus:outline-none focus:border-rose-400 resize-none"
              />
            </div>

            <button
              onClick={handleRequestRevision}
              className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-sm shadow-lg shadow-rose-600/25 transition-all"
            >
              Kirim Permintaan Revisi
            </button>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}
