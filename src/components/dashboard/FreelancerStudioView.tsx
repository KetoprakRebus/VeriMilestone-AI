'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Clock, 
  Send, 
  Shield, 
  Lock, 
  Zap, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink, 
  Award,
  Wallet,
  Code,
  Plus,
  FolderPlus
} from 'lucide-react';

interface FreelancerStudioViewProps {
  user: any;
  projects: any[];
  milestonesMap: Record<string, any[]>;
  ledger: any[];
}

export function FreelancerStudioView({ user, projects, milestonesMap, ledger }: FreelancerStudioViewProps) {
  const hasProjects = projects.length > 0;
  const activeProject = projects[0];
  const allMilestones = Object.values(milestonesMap).flat();

  const [timer] = useState('71j 58m 14d');

  const pendingMilestones = allMilestones.filter(m => m.status === 'pending_deposit');
  const activeMilestones = allMilestones.filter(m => ['escrow_funded', 'revision_requested', 'submitted'].includes(m.status));
  const releasedMilestones = allMilestones.filter(m => m.status === 'verified_released');

  const totalFunded = allMilestones
    .filter(m => ['escrow_funded', 'submitted', 'revision_requested'].includes(m.status))
    .reduce((sum, m) => sum + Number(m.amount || 0), 0);
  const totalReleased = allMilestones
    .filter(m => m.status === 'verified_released')
    .reduce((sum, m) => sum + Number(m.amount || 0), 0);

  const auditedMilestones = allMilestones.filter(m => m.aiAuditReport?.overallScore);
  const avgAiScore = auditedMilestones.length > 0
    ? Math.round(auditedMilestones.reduce((s, m) => s + Number(m.aiAuditReport.overallScore), 0) / auditedMilestones.length)
    : null;

  const formatRupiah = (val: number) => 'Rp ' + val.toLocaleString('id-ID');

  const MilestoneCard = ({ m }: { m: any }) => (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all group">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Milestone #{m.orderIndex}</span>
        {m.aiAuditReport && (
          <span className="text-[10px] font-extrabold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-100">
            AI: {m.aiAuditReport.overallScore}/100
          </span>
        )}
        {m.githubAuditReport && (
          <span className="text-[10px] font-extrabold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100 flex items-center gap-1">
            <Code className="w-3 h-3" /> Verified
          </span>
        )}
      </div>
      <h4 className="text-sm font-extrabold text-slate-900 mb-1 line-clamp-1">{m.title}</h4>
      <p className="text-xs font-mono font-bold text-slate-500 mb-4">{formatRupiah(Number(m.amount))}</p>
      <Link 
        href={`/projects/${m.projectId}`}
        className="w-full text-center py-2 rounded-lg bg-slate-100 hover:bg-slate-900 hover:text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5"
      >
        Buka Workspace & Audit <ExternalLink className="w-3.5 h-3.5" />
      </Link>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Slim Studio Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm border-l-4 border-l-indigo-600">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-extrabold">
            {user.fullName?.substring(0, 1) || 'F'}
          </div>
          <div>
            <h1 className="text-sm font-extrabold text-slate-950">Halo, {user.fullName} — Papan Produksi & Jaminan Pembayaran</h1>
            <p className="text-xs font-medium text-slate-500">
              {avgAiScore ? `Skor Audit AI: ${avgAiScore}/100` : 'Skor Audit AI: - / 100 (Belum ada audit)'} • Kelola antrean proyek dan pantau escrow secara real-time.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {hasProjects && activeMilestones.length > 0 && (
            <div className="hidden sm:flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
              <Clock className="w-4 h-4 text-amber-600 animate-pulse" />
              <div>
                <p className="text-[9px] font-bold text-amber-700 uppercase">Perlindungan Auto-Release</p>
                <p className="text-[10px] font-mono font-extrabold text-amber-900 tabular-nums">{timer}</p>
              </div>
            </div>
          )}
          <Link href={hasProjects ? `/projects/${activeProject.id}` : '/projects/new'} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold shadow-md shadow-indigo-600/20 hover:bg-indigo-700 transition-all flex items-center gap-2">
            {hasProjects ? <Send className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{hasProjects ? '+ Kirim Hasil Kerja' : '+ Buat Draf Kontrak'}</span>
          </Link>
        </div>
      </div>

      {!hasProjects ? (
        /* Empty State Card for New Freelancer Accounts */
        <div className="bg-white border-2 border-dashed border-slate-300 rounded-3xl p-12 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mx-auto">
            <FolderPlus className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-extrabold text-slate-950">Belum Ada Proyek atau Antrean Milestone</h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            Buat draf kontrak proyek baru untuk dikirim ke klien Anda, atau minta klien mengundang email akun Anda saat membuat proyek.
          </p>
          <div className="pt-2">
            <Link
              href="/projects/new"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md shadow-indigo-600/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Buat Draf Kontrak Proyek</span>
            </Link>
          </div>
        </div>
      ) : (
        /* Kanban Board */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Kolom 1 */}
          <div className="bg-slate-100/50 border border-slate-200 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-4 px-1">
              <h3 className="text-xs font-extrabold text-slate-600 uppercase tracking-wider flex items-center gap-2">
                <Lock className="w-4 h-4 text-slate-400" /> Menunggu Dana
              </h3>
              <span className="text-[10px] font-bold bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">{pendingMilestones.length}</span>
            </div>
            <div className="space-y-3">
              {pendingMilestones.length > 0 ? (
                pendingMilestones.map(m => (
                  <div key={m.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Milestone #{m.orderIndex}</p>
                    <h4 className="text-sm font-extrabold text-slate-900 mb-2 line-clamp-1">{m.title}</h4>
                    <div className="p-2.5 bg-amber-50 border border-amber-100 rounded-xl mb-3">
                      <p className="text-[10px] font-bold text-amber-700">
                        Jangan mulai pengerjaan sebelum klien mengunci dana ke escrow.
                      </p>
                    </div>
                    <p className="text-xs font-mono font-bold text-slate-500">{formatRupiah(Number(m.amount))}</p>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs font-medium text-slate-400">0 Milestone menunggu deposit.</div>
              )}
            </div>
          </div>

          {/* Kolom 2 */}
          <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-4 px-1">
              <h3 className="text-xs font-extrabold text-indigo-700 uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4" /> Siap Dikerjakan / Ditinjau
              </h3>
              <span className="text-[10px] font-bold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">{activeMilestones.length}</span>
            </div>
            <div className="space-y-3">
              {activeMilestones.length > 0 ? (
                activeMilestones.map(m => <MilestoneCard key={m.id} m={m} />)
              ) : (
                <div className="py-8 text-center text-xs font-medium text-slate-400">0 Milestone aktif.</div>
              )}
            </div>
          </div>

          {/* Kolom 3 */}
          <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-4 px-1">
              <h3 className="text-xs font-extrabold text-emerald-700 uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Terverifikasi & Cair
              </h3>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">{releasedMilestones.length}</span>
            </div>
            <div className="space-y-3">
              {releasedMilestones.length > 0 ? (
                releasedMilestones.map(m => (
                  <div key={m.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm opacity-80">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Milestone #{m.orderIndex}</span>
                      <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Lunas
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 mb-1 line-clamp-1">{m.title}</h4>
                    <p className="text-xs font-mono font-bold text-slate-500">{formatRupiah(Number(m.amount))}</p>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs font-medium text-slate-400">0 Milestone cair.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-indigo-600 to-blue-800 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <h3 className="text-sm font-extrabold uppercase tracking-wider mb-6 flex items-center gap-2">
            <Wallet className="w-5 h-5" /> Dompet Studio & Jaminan
          </h3>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/10">
              <p className="text-[10px] font-bold text-indigo-100 uppercase">Dana Terjamin Escrow</p>
              <p className="text-lg font-extrabold font-mono">{formatRupiah(totalFunded)}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/10">
              <p className="text-[10px] font-bold text-indigo-100 uppercase">Sudah Cair</p>
              <p className="text-lg font-extrabold font-mono">{formatRupiah(totalReleased)}</p>
            </div>
          </div>
          {hasProjects ? (
            <Link href={user.isDemoAccount ? "/verify/VM-2026-KOPI94" : `/verify/VM-CERT-${activeProject.id}`} className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-white text-indigo-900 font-extrabold text-xs hover:bg-indigo-50 transition-all">
              <Award className="w-4 h-4" /> Lihat Sertifikat Reputasi Publik
            </Link>
          ) : (
            <div className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-white/20 text-indigo-100 font-bold text-xs cursor-not-allowed">
              <Award className="w-4 h-4" /> Sertifikat tersedia setelah proyek selesai
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-6 flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-600" /> Perisai Anti-Revisi & Scope Creep
          </h3>
          {hasProjects ? (
            <div className="space-y-3">
              <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-xl">
                <p className="text-xs font-bold text-amber-800 mb-1">AI Scope Guard Aktif</p>
                <p className="text-[11px] text-amber-700 font-medium">Memantau pesan obrolan proyek untuk mencegah pekerjaan tambahan tanpa bayaran.</p>
              </div>
              <div className="flex items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                <p className="text-xs font-bold text-slate-700">Konversi permintaan ekstra menjadi Milestone Add-On.</p>
                <Link href={`/projects/${activeProject.id}`} className="px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-extrabold hover:bg-amber-700 transition-all">
                  Buka Ruang Diskusi
                </Link>
              </div>
            </div>
          ) : (
            <div className="py-6 text-center space-y-2">
              <p className="text-xs font-bold text-slate-700">Perlindungan Scope-Creep AI Siap Digunakan</p>
              <p className="text-[11px] text-slate-500">Buat atau terima proyek untuk mengaktifkan deteksi ruang lingkup otomatis pada ruang diskusi.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
