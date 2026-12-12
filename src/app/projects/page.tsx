'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { ToastContainer } from '@/components/ToastContainer';
import { 
  FolderKanban, 
  Search, 
  Plus, 
  Building2, 
  UserCheck, 
  ArrowRight, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  Wallet,
  Loader2
} from 'lucide-react';

export default function ProjectsDirectoryPage() {
  const [user, setUser] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [milestonesMap, setMilestonesMap] = useState<Record<string, any[]>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'active' | 'completed'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const userRes = await fetch('/api/auth/me');
        const userData = await userRes.json();
        setUser(userData.user || { role: 'client', companyOrTitle: 'PT Kopi Nusantara Sejahtera' });

        const projRes = await fetch('/api/projects');
        const projData = await projRes.json();
        const loadedProjects = projData.success ? projData.projects : [];
        setProjects(loadedProjects);

        const mDataMap: Record<string, any[]> = {};
        for (const p of loadedProjects) {
          const mRes = await fetch(`/api/projects/${p.id}`);
          const mJson = await mRes.json();
          if (mJson.success) {
            mDataMap[p.id] = mJson.milestones;
          }
        }
        setMilestonesMap(mDataMap);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const isClient = user?.role === 'client';

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.freelancerName.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterTab === 'active') return matchesSearch && p.status === 'active';
    if (filterTab === 'completed') return matchesSearch && p.status === 'completed';
    return matchesSearch;
  });

  const formatRupiah = (val: number) => 'Rp ' + val.toLocaleString('id-ID');

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB] text-slate-900 relative">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-200 text-slate-800 text-xs font-extrabold mb-2">
              <FolderKanban className="w-3.5 h-3.5" />
              <span>{isClient ? 'Direktori Proyek Klien' : 'Antrean Proyek & Milestone Freelancer'}</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
              {isClient ? 'Proyek & Kontrak Aktif Anda' : 'Antrean Tugas & Pekerjaan Studio'}
            </h1>
            <p className="text-sm font-medium text-slate-600 mt-1">
              {isClient 
                ? 'Kelola alokasi escrow, setujui milestone, dan pantau progres pengerjaan.'
                : 'Pilih proyek untuk melihat jaminan escrow dan mengunggah deliverable.'}
            </p>
          </div>

          {isClient && (
            <Link
              href="/projects/new"
              className="px-6 py-3.5 rounded-2xl bg-emerald-600 text-white font-extrabold text-sm shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Proyek Baru</span>
            </Link>
          )}
        </div>

        {/* Search & Filter Bar */}
        <div className="card-elevated rounded-2xl p-4 sm:p-5 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul proyek, klien, atau agensi..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-medium text-sm focus:border-emerald-600 outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
            <button
              onClick={() => setFilterTab('all')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                filterTab === 'all' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Semua Proyek
            </button>
            <button
              onClick={() => setFilterTab('active')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                filterTab === 'active' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Sedang Berjalan
            </button>
            <button
              onClick={() => setFilterTab('completed')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                filterTab === 'completed' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Selesai Lunas
            </button>
          </div>
        </div>

        {/* Projects Grid */}
        {loading ? (
          <div className="text-center py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
            <p className="text-sm font-bold text-slate-600">Memuat daftar proyek...</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="card-elevated rounded-3xl p-12 text-center">
            <FolderKanban className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-1">Tidak ada proyek ditemukan</h3>
            <p className="text-sm text-slate-600 mb-6">Coba ubah kata kunci pencarian atau buat proyek baru.</p>
            {isClient && (
              <Link
                href="/projects/new"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 text-white font-extrabold text-sm shadow-md hover:bg-emerald-700"
              >
                <Plus className="w-4 h-4" /> Buat Kontrak AI Pertama
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredProjects.map((project) => {
              const milestones = milestonesMap[project.id] || [];
              const total = Number(project.totalBudget);
              const released = Number(project.releasedAmount);
              const locked = Number(project.escrowBalance);
              const progressPct = total > 0 ? Math.round((released / total) * 100) : 0;

              const releasedCount = milestones.filter((m: any) => m.status === 'verified_released').length;
              const submittedCount = milestones.filter((m: any) => m.status === 'submitted').length;
              const pendingCount = milestones.filter((m: any) => m.status === 'pending_deposit').length;

              return (
                <div
                  key={project.id}
                  className="card-elevated rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 group"
                >
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                        {project.isDemo ? 'Proyek Demo Terverifikasi' : 'Proyek Kustom'}
                      </span>
                      <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                        Klien: {project.clientName}
                      </span>
                      <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                        Freelancer: {project.freelancerName}
                      </span>
                    </div>

                    <h3 className="text-xl font-extrabold text-slate-950 group-hover:text-emerald-700 transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{project.rawBrief}</p>

                    <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-bold text-slate-600">
                      <span className="flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {releasedCount} Milestone Cair
                      </span>
                      {submittedCount > 0 && (
                        <span className="flex items-center gap-1 text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                          <Clock className="w-3.5 h-3.5" /> {submittedCount} Menunggu Review
                        </span>
                      )}
                      {pendingCount > 0 && (
                        <span className="flex items-center gap-1 text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md">
                          <Wallet className="w-3.5 h-3.5" /> {pendingCount} Belum Deposit
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-200">
                    <div className="text-left sm:text-right">
                      <div className="text-xs font-bold text-slate-500 uppercase">Nilai Kontrak</div>
                      <div className="font-mono text-xl font-extrabold text-slate-950 tabular-nums">
                        {formatRupiah(total)}
                      </div>
                      <div className="text-xs font-semibold text-emerald-700 mt-0.5">
                        Terkunci di Escrow: {formatRupiah(locked)}
                      </div>
                    </div>

                    <div className="w-40">
                      <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                        <span>Pencairan</span>
                        <span className="font-mono">{progressPct}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    <Link
                      href={`/projects/${project.id}`}
                      className={`px-6 py-3.5 rounded-xl font-extrabold text-xs shadow-md transition-all flex items-center gap-2 shrink-0 ${
                        isClient
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-600/20'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-600/20'
                      }`}
                    >
                      <span>{isClient ? 'Kelola Brankas Escrow' : 'Buka Studio Pengerjaan'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <ToastContainer />
    </div>
  );
}
