'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { ToastContainer } from '@/components/ToastContainer';
import { 
  Printer, 
  ArrowLeft, 
  ShieldCheck, 
  Building2, 
  UserCheck,
  FolderPlus,
  Plus
} from 'lucide-react';
import { safeFetchJson } from '@/lib/safe-fetch';

function DocumentClientContent() {
  const currentDate = new Date().toLocaleDateString('id-ID', { dateStyle: 'long' });
  const [projectData, setProjectData] = useState<any>(null);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const pRes = await safeFetchJson('/api/projects');
        if (pRes.success && pRes.projects.length > 0) {
          const firstProj = pRes.projects[0];
          const mRes = await safeFetchJson(`/api/projects/${firstProj.id}`);
          if (mRes.success) {
            setProjectData(mRes.project);
            setMilestones(mRes.milestones);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center font-bold text-slate-500">
        Memuat Dokumen SPK & Pajak...
      </div>
    );
  }

  if (!projectData) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] text-slate-900 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-16 text-center space-y-4">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mx-auto">
            <FolderPlus className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-950">Belum Ada Dokumen SPK Aktif</h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Dokumen SPK & Kwitansi Pajak akan dibuat otomatis segera setelah Anda membuat atau terhubung dengan proyek escrow pertama.
          </p>
          <div className="pt-2">
            <Link
              href="/projects/new"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 text-white font-extrabold text-xs shadow-md"
            >
              <Plus className="w-4 h-4" /> Buat Proyek Pertama
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-900 flex flex-col">
      <Navbar />

      <div className="no-print bg-white border-b border-slate-200 py-4 px-6 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-slate-950"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Dasbor Proyek</span>
          </Link>

          <button
            onClick={() => window.print()}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-extrabold text-xs shadow-md hover:bg-slate-800 transition-all flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>🖨️ Cetak / Simpan sebagai PDF</span>
          </button>
        </div>
      </div>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-10">
        <div className="bg-white border border-slate-300 rounded-2xl shadow-xl p-8 sm:p-14 space-y-8 print:shadow-none print:border-none print:p-0">
          
          <div className="border-b border-slate-200 pb-8 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-md">
                <ShieldCheck className="w-7 h-7 stroke-[2.5]" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-slate-950 tracking-tight">SURAT PERJANJIAN KERJA (SPK) DIGITAL</h1>
                <p className="text-xs font-mono text-slate-500 mt-0.5">No. Dokumen: SPK/VM/2026/{projectData.id.toUpperCase()}</p>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-extrabold text-xs border border-emerald-200">
                TERVERIFIKASI ESCROW AI
              </span>
              <p className="text-[11px] font-mono text-slate-500 mt-1">{currentDate}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 border border-slate-200 rounded-2xl p-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase mb-1">
                <Building2 className="w-4 h-4 text-emerald-600" />
                <span>Pihak Pertama (Klien)</span>
              </div>
              <p className="text-base font-extrabold text-slate-900">{projectData.clientName}</p>
              <p className="text-xs text-slate-600 font-medium">Bertindak sebagai Pemilik Proyek & Pemberi Dana Escrow.</p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase mb-1">
                <UserCheck className="w-4 h-4 text-indigo-600" />
                <span>Pihak Kedua (Freelancer / Agensi)</span>
              </div>
              <p className="text-base font-extrabold text-slate-900">{projectData.freelancerName}</p>
              <p className="text-xs text-slate-600 font-medium">Bertindak sebagai Penyedia Jasa & Pelaksana Teknis.</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-2">1. Detail Proyek & Anggaran</h3>
            <p className="text-sm font-bold text-slate-950 mb-3">{projectData.title}</p>
            <p className="text-xs text-slate-600 leading-relaxed bg-white border border-slate-200 p-4 rounded-xl">
              {projectData.rawBrief}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-3">2. Rincian Milestone & Kriteria Penerimaan</h3>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-100 text-slate-700 text-xs font-bold uppercase">
                  <tr>
                    <th className="py-3 px-4">No</th>
                    <th className="py-3 px-4">Milestone</th>
                    <th className="py-3 px-4">Nilai (IDR)</th>
                    <th className="py-3 px-4">Status Jaminan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs font-medium text-slate-800">
                  {milestones.map((m: any, idx: number) => (
                    <tr key={m.id}>
                      <td className="py-3 px-4 font-bold">{idx + 1}</td>
                      <td className="py-3 px-4 font-extrabold">{m.title}</td>
                      <td className="py-3 px-4 font-mono font-bold">Rp {Number(m.amount).toLocaleString('id-ID')}</td>
                      <td className="py-3 px-4 uppercase font-bold text-[10px] text-emerald-700">{m.status.replace('_', ' ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 text-xs text-slate-700 font-medium leading-relaxed bg-slate-50 border border-slate-200 p-6 rounded-2xl">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-2">3. Pasal Perlindungan & Ketentuan Escrow</h3>
            <p><strong>Pasal 1 (Brankas Escrow ACID):</strong> Seluruh dana proyek telah didepositokan dan dikunci di dalam sistem escrow VeriMilestone AI sebelum pengerjaan dimulai.</p>
            <p><strong>Pasal 2 (Anti-Ghosting 72 Jam):</strong> Jika hasil kerja telah disubmit dan klien tidak memberikan respons dalam waktu 72 jam, sistem secara otomatis mencairkan dana ke rekening pelaksana.</p>
            <p><strong>Pasal 3 (Mediasi AI):</strong> Setiap sengketa yang timbul akan diselesaikan secara objektif menggunakan AI Mediator berdasarkan kriteria penerimaan kontrak.</p>
          </div>

          <div className="border-t border-slate-200 pt-8">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-4">4. Rincian Pajak & Kwitansi Resmi Escrow</h3>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-3 text-xs">
              <div className="flex justify-between font-medium">
                <span className="text-slate-600">Nilai Bruto Kontrak Proyek</span>
                <span className="font-mono font-bold text-slate-900">Rp {Number(projectData.totalBudget).toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span className="text-slate-600">Estimasi Potongan PPh (2.5%)</span>
                <span className="font-mono font-bold text-rose-600">- Rp {Math.round(Number(projectData.totalBudget) * 0.025).toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span className="text-slate-600">Biaya Perlindungan Platform Escrow (1.5%)</span>
                <span className="font-mono font-bold text-slate-600">- Rp {Math.round(Number(projectData.totalBudget) * 0.015).toLocaleString('id-ID')}</span>
              </div>
              <div className="border-t border-slate-300 pt-3 flex justify-between font-extrabold text-sm text-slate-950">
                <span>Total Bersih Diterima Pelaksana</span>
                <span className="font-mono text-emerald-700">Rp {Math.round(Number(projectData.totalBudget) * 0.96).toLocaleString('id-ID')}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-12 pt-10 border-t border-slate-200 text-center">
            <div>
              <p className="text-xs font-bold text-slate-600 mb-12">Pihak Pertama (Klien)</p>
              <p className="font-extrabold text-slate-950 text-sm border-b border-slate-300 pb-1">{projectData.clientName}</p>
              <p className="text-[10px] text-slate-400 mt-1 font-mono">Verified Digital Signature</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-600 mb-12">Pihak Kedua (Freelancer)</p>
              <p className="font-extrabold text-slate-950 text-sm border-b border-slate-300 pb-1">{projectData.freelancerName}</p>
              <p className="text-[10px] text-slate-400 mt-1 font-mono">Verified Digital Signature</p>
            </div>
          </div>

        </div>
      </main>

      <ToastContainer />
    </div>
  );
}

export default function DocumentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#F5F7FB]">Memuat Dokumen SPK...</div>}>
      <DocumentClientContent />
    </Suspense>
  );
}
