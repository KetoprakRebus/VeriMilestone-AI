'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { ToastContainer } from '@/components/ToastContainer';
import { 
  Sparkles, 
  ShieldCheck, 
  Building2, 
  UserCheck, 
  ArrowRight, 
  CheckCircle2, 
  Loader2, 
  FileText,
  DollarSign
} from 'lucide-react';

const sampleTemplates = [
  {
    id: 't1',
    title: 'Website Toko Online & POS Kasir Kedai Kopi',
    client: 'PT Kopi Nusantara Sejahtera',
    freelancer: 'Studio Digital Karya',
    budget: 15000000,
    brief: 'Membuat e-commerce berbasis Next.js dengan integrasi pembayaran QRIS & Virtual Account, manajemen inventaris multi-cabang, serta kasir POS offline-to-online.'
  },
  {
    id: 't2',
    title: 'Aplikasi Mobile Booking Konsultasi Klinik Kesehatan',
    client: 'Klinik Sehat Sentosa',
    freelancer: 'MobileDev ID',
    budget: 22500000,
    brief: 'Aplikasi Flutter cross-platform untuk booking jadwal dokter, pembayaran digital instan, rekam medis pasien, dan push notification pengingat jadwal.'
  },
  {
    id: 't3',
    title: 'Redesign Sistem ERP Manajemen Gudang Logistik',
    client: 'PT Logistik Nusantara Cepat',
    freelancer: 'Architech Systems',
    budget: 35000000,
    brief: 'Penyusunan ulang arsitektur backend ERP, optimasi database PostgreSQL, dashboard analitik logistik real-time, dan manajemen kurir.'
  }
];

export default function NewProjectPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [freelancerName, setFreelancerName] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [rawBrief, setRawBrief] = useState('');
  const [totalBudget, setTotalBudget] = useState('15000000');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const handleSelectTemplate = (t: typeof sampleTemplates[0]) => {
    setTitle(t.title);
    setClientName(t.client);
    setFreelancerName(t.freelancer);
    setRawBrief(t.brief);
    setTotalBudget(t.budget.toString());
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setGenerating(true);

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          clientName,
          freelancerName,
          partnerEmail,
          rawBrief,
          totalBudget: Number(totalBudget),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal membuat proyek');

      const createdId = data?.id || data?.project?.id;
      if (!createdId || createdId === "undefined") {
        throw new Error('ID proyek tidak valid dari server.');
      }

      router.push(`/projects/${createdId}`);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB] text-slate-900 relative">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-extrabold mb-4">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>AI Brief-to-Contract & Milestone Generator</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight mb-3">
            Buat Kontrak Escrow & Milestone Profesional
          </h1>
          <p className="text-slate-600 font-medium text-sm">
            AI Gemini akan otomatis memecah brief Anda menjadi milestone terstruktur, kriteria penerimaan, dan proteksi escrow anti-sengketa.
          </p>
        </div>

        {/* Quick Templates */}
        <div className="card-elevated rounded-3xl p-6 sm:p-8 mb-8">
          <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-4">Pilih Templat Proyek Cepat:</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {sampleTemplates.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectTemplate(t)}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 hover:border-emerald-500 hover:bg-emerald-50/50 text-left transition-all group"
              >
                <h4 className="font-extrabold text-slate-900 text-sm mb-1 group-hover:text-emerald-800">{t.title}</h4>
                <p className="text-xs text-slate-500 mb-3">{t.client}</p>
                <div className="text-xs font-mono font-bold text-emerald-700">Rp {t.budget.toLocaleString('id-ID')}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="card-elevated rounded-3xl p-6 sm:p-10">
          {error && (
            <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-2xl text-sm font-bold">
              {error}
            </div>
          )}

          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-2">Nama Klien / Perusahaan</label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="cth. PT Kopi Nusantara"
                  className="w-full px-4 py-3 bg-white border-2 border-slate-300 rounded-xl text-slate-900 font-medium focus:border-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800 mb-2">Nama Freelancer / Agensi</label>
                <input
                  type="text"
                  required
                  value={freelancerName}
                  onChange={(e) => setFreelancerName(e.target.value)}
                  placeholder="cth. Studio Digital Karya"
                  className="w-full px-4 py-3 bg-white border-2 border-slate-300 rounded-xl text-slate-900 font-medium focus:border-emerald-600 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1">Email Partner (Freelancer / Klien) — <span className="text-slate-500 font-normal">Opsional</span></label>
              <p className="text-xs text-slate-500 mb-2">Jika partner sudah terdaftar, masukkan email akunnya agar proyek langsung tersinkronisasi ke dasbornya.</p>
              <input
                type="email"
                value={partnerEmail}
                onChange={(e) => setPartnerEmail(e.target.value)}
                placeholder="cth. partner@example.com"
                className="w-full px-4 py-3 bg-white border-2 border-slate-300 rounded-xl text-slate-900 font-medium focus:border-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-2">Judul Proyek</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="cth. Pengembangan Website E-Commerce & POS"
                className="w-full px-4 py-3 bg-white border-2 border-slate-300 rounded-xl text-slate-900 font-medium focus:border-emerald-600 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-2">Total Anggaran (IDR)</label>
                <input
                  type="number"
                  required
                  value={totalBudget}
                  onChange={(e) => setTotalBudget(e.target.value)}
                  placeholder="15000000"
                  className="w-full px-4 py-3 bg-white border-2 border-slate-300 rounded-xl text-slate-900 font-medium focus:border-emerald-600 outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-2">Brief / Chat Proyek Mentah</label>
              <textarea
                required
                rows={5}
                value={rawBrief}
                onChange={(e) => setRawBrief(e.target.value)}
                placeholder="Deskripsikan kebutuhan proyek secara detail, fitur utama, dan kriteria penyelesaian..."
                className="w-full px-4 py-3 bg-white border-2 border-slate-300 rounded-xl text-slate-900 font-medium focus:border-emerald-600 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={generating}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-extrabold text-base shadow-lg shadow-emerald-600/25 hover:from-emerald-700 hover:to-teal-700 transition-all flex items-center justify-center gap-3"
            >
              {generating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Gemini AI Sedang Menganalisis & Membuat Milestone...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Analisis Brief & Buat Kontrak Escrow Aktif →</span>
                </>
              )}
            </button>
          </form>
        </div>
      </main>

      <ToastContainer />
    </div>
  );
}
