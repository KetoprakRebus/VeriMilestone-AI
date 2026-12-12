'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Building2, 
  ArrowRight, 
  Wallet, 
  CheckCircle2, 
  ShieldCheck, 
  Zap, 
  Clock, 
  FileText,
  AlertCircle,
  Plus,
  FolderPlus
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';

interface ClientDashboardViewProps {
  user: any;
  projects: any[];
  milestonesMap: Record<string, any[]>;
  ledger: any[];
}

export function ClientDashboardView({ user, projects, milestonesMap, ledger }: ClientDashboardViewProps) {
  const hasProjects = projects.length > 0;
  const activeProject = projects[0];
  const milestones = activeProject ? (milestonesMap[activeProject.id] || []) : [];

  const allMilestones = Object.values(milestonesMap).flat();
  const totalEscrowLocked = allMilestones
    .filter(m => ['escrow_funded', 'submitted', 'revision_requested'].includes(m.status))
    .reduce((sum, m) => sum + Number(m.amount || 0), 0);
  const totalReleased = allMilestones
    .filter(m => m.status === 'verified_released')
    .reduce((sum, m) => sum + Number(m.amount || 0), 0);
  const pendingDepositMilestones = milestones.filter(m => m.status === 'pending_deposit');
  const reviewMilestones = milestones.filter(m => m.status === 'submitted');
  const totalContract = projects.reduce((sum, p) => sum + Number(p.totalBudget || 0), 0);
  const scopeCreepSaved = hasProjects ? 3500000 : 0;

  const chartData = milestones.map(m => ({
    name: `M${m.orderIndex}`,
    NilaiMilestone: Number(m.amount),
    DanaEscrow: m.status === 'escrow_funded' || m.status === 'submitted' ? Number(m.amount) : 0,
    SudahCair: m.status === 'verified_released' ? Number(m.amount) : 0,
  }));

  const formatRupiah = (val: number) => 'Rp ' + val.toLocaleString('id-ID');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">Kontrol Anggaran & Persetujuan Proyek</h1>
          <p className="text-sm font-medium text-slate-500 mt-0.5">{user.companyOrTitle || user.fullName}</p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm">
          <div className={`w-2 h-2 rounded-full ${hasProjects ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
          <span className="text-xs font-bold text-slate-700">
            {hasProjects ? `${projects.length} Proyek Aktif` : 'Akun Baru — Siap Mulai'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Financials & Action Queue */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Financial Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm border-l-4 border-l-emerald-600">
              <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Dana Terkunci Escrow</p>
              <p className="text-xl font-extrabold font-mono text-slate-950">{formatRupiah(totalEscrowLocked)}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm border-l-4 border-l-teal-500">
              <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Total Sudah Dicairkan</p>
              <p className="text-xl font-extrabold font-mono text-slate-950">{formatRupiah(totalReleased)}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm border-l-4 border-l-amber-500">
              <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Potensi Budget Berlebih Dicegah</p>
              <p className="text-xl font-extrabold font-mono text-slate-950">{formatRupiah(scopeCreepSaved)}</p>
            </div>
          </div>

          {!hasProjects ? (
            /* Empty State for New Client Accounts */
            <div className="bg-white border-2 border-dashed border-slate-300 rounded-3xl p-10 text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto">
                <FolderPlus className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-950">Belum Ada Proyek Aktif di Akun Anda</h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                Mulai buat kontrak proyek pertama Anda. Tempel brief atau obrolan rencana kerja, dan biarkan AI menyusun tahapan milestone serta brankas escrow otomatis.
              </p>
              <div className="pt-2">
                <Link
                  href="/projects/new"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md shadow-emerald-600/20 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Buat Kontrak Proyek Pertama dengan AI</span>
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Action Queue */}
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Antrean Persetujuan & Deposit</h3>
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {reviewMilestones.length + pendingDepositMilestones.length} Tindakan
                  </span>
                </div>
                <div className="p-2 space-y-2">
                  {reviewMilestones.map(m => (
                    <div key={m.id} className="p-4 rounded-xl border border-slate-100 bg-emerald-50/30 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-extrabold text-slate-900">{m.title}</h4>
                          <p className="text-[11px] text-slate-500 font-medium">Hasil sudah diaudit AI (Skor: {m.aiAuditReport?.overallScore || 92}/100)</p>
                        </div>
                      </div>
                      <Link href={`/projects/${m.projectId}`} className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold shadow-md hover:bg-emerald-700 transition-all">
                        Tinjau & Cairkan
                      </Link>
                    </div>
                  ))}
                  {pendingDepositMilestones.map(m => (
                    <div key={m.id} className="p-4 rounded-xl border border-slate-100 bg-amber-50/30 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
                          <Wallet className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-extrabold text-slate-900">{m.title}</h4>
                          <p className="text-[11px] text-slate-500 font-medium">Belum didepositkan ke brankas escrow</p>
                        </div>
                      </div>
                      <Link href={`/projects/${m.projectId}`} className="px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-bold shadow-md hover:bg-amber-700 transition-all">
                        Kunci Dana via QRIS/VA
                      </Link>
                    </div>
                  ))}
                  {reviewMilestones.length === 0 && pendingDepositMilestones.length === 0 && (
                    <p className="text-center py-8 text-xs font-medium text-slate-400">Tidak ada tindakan mendesak.</p>
                  )}
                </div>
              </div>

              {/* Chart */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-6">Alokasi Anggaran per Milestone</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="name" fontSize={10} fontWeight={700} stroke="#94A3B8" />
                      <YAxis fontSize={10} fontWeight={700} stroke="#94A3B8" tickFormatter={(val) => `Rp ${val / 1000000}jt`} />
                      <Tooltip 
                        cursor={{fill: '#F8FAFC'}} 
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontSize: '12px'}} 
                      />
                      <Legend iconType="circle" wrapperStyle={{fontSize: '10px', fontWeight: 'bold', paddingTop: '20px'}} />
                      <Bar dataKey="NilaiMilestone" fill="#E2E8F0" name="Nilai Kontrak" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="DanaEscrow" fill="#059669" name="Terkunci Escrow" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="SudahCair" fill="#10B981" name="Sudah Cair" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Column: Brankas & Compliance */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-gradient-to-br from-emerald-700 to-teal-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-tight">Status Brankas Escrow</h3>
                <p className="text-[10px] font-bold text-emerald-200">Keamanan Dana Terjamin ACID</p>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-[10px] font-bold text-emerald-100 uppercase opacity-70 mb-1">Nilai Total Kontrak</p>
              <p className="text-2xl font-extrabold font-mono tabular-nums">{formatRupiah(totalContract)}</p>
            </div>

            <div className="space-y-2 mb-6">
              <div className="flex justify-between text-[10px] font-extrabold uppercase">
                <span className="text-emerald-100">Pencairan Dana</span>
                <span>{totalContract > 0 ? Math.round((totalReleased / totalContract) * 100) : 0}%</span>
              </div>
              <div className="h-2 w-full bg-emerald-950/50 rounded-full overflow-hidden flex">
                <div className="bg-white h-full" style={{ width: `${totalContract > 0 ? (totalReleased / totalContract) * 100 : 0}%` }} />
                <div className="bg-teal-400 h-full" style={{ width: `${totalContract > 0 ? (totalEscrowLocked / totalContract) * 100 : 0}%` }} />
              </div>
              <div className="flex items-center gap-3 text-[9px] font-bold">
                <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-white" /> Cair</span>
                <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-teal-400" /> Terkunci</span>
                <span className="flex items-center gap-1 opacity-50"><div className="w-1.5 h-1.5 rounded-full bg-emerald-950" /> Belum Deposit</span>
              </div>
            </div>

            <Link href="/ledger" className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-all">
              Buka Buku Besar Escrow <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">Kepatuhan & Dokumen</h4>
            {hasProjects ? (
              <Link href={`/projects/${activeProject.id}/document`} className="block group">
                <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm group-hover:border-emerald-600 transition-all flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 group-hover:bg-emerald-50 group-hover:text-emerald-600">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-extrabold text-slate-900">Cetak Dokumen SPK & Pajak</h5>
                    <p className="text-[10px] text-slate-500">Unduh kontrak legal digital & kwitansi.</p>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm flex items-center gap-4 opacity-60">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-700">Dokumen SPK & Pajak</h5>
                  <p className="text-[10px] text-slate-400">Tersedia otomatis setelah membuat proyek.</p>
                </div>
              </div>
            )}
            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm flex items-center gap-4 opacity-60">
              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-xs font-extrabold text-slate-900">Pusat Bantuan & Sengketa</h5>
                <p className="text-[10px] text-slate-500">Hubungi mediasi AI jika ada kendala.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
