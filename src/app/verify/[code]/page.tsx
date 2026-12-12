import { Suspense } from 'react';
import Link from 'next/link';
import { ShieldCheck, CheckCircle2, Award, Copy, ArrowRight, ExternalLink, AlertTriangle } from 'lucide-react';
import { dbStore } from '@/db/store';
import { Navbar } from '@/components/Navbar';
import { ToastContainer } from '@/components/ToastContainer';

export async function generateStaticParams() {
  return [{ code: 'VM-2026-KOPI94' }];
}

function CertificateContent({ code }: { code: string }) {
  const decodedCode = decodeURIComponent(code);
  const cert = dbStore.getCertificateByCode(decodedCode);

  if (!cert) {
    return (
      <div className="min-h-screen bg-[#F5F7FB] text-slate-900 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-16 text-center space-y-4">
          <div className="w-16 h-16 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-center text-amber-600 mx-auto">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-950">Sertifikat Belum Diterbitkan</h1>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            Kode sertifikat <strong className="font-mono">{decodedCode}</strong> belum ditemukan atau proyek masih dalam tahap pengerjaan. Sertifikat reputasi publik diterbitkan secara otomatis setelah seluruh milestone proyek disetujui dan dicairkan.
          </p>
          <div className="pt-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white font-extrabold text-xs shadow-md"
            >
              Kembali ke Dasbor Utama
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-900 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12">
        <div className="bg-white border-2 border-emerald-600/30 rounded-3xl shadow-2xl p-8 sm:p-14 relative overflow-hidden text-center">
          
          {/* Watermark badge */}
          <div className="absolute -right-16 -top-16 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="w-20 h-20 bg-gradient-to-tr from-emerald-600 via-teal-500 to-sky-500 rounded-3xl flex items-center justify-center mx-auto mb-6 text-white shadow-xl">
            <Award className="w-10 h-10 stroke-[2.5]" />
          </div>

          <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs uppercase tracking-wider mb-4 border border-emerald-200">
            Sertifikat Reputasi Publik Terverifikasi
          </span>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight mb-2">
            VeriMilestone AI Trust Seal
          </h1>
          <p className="text-sm font-medium text-slate-600 mb-8 font-mono">
            Kode Sertifikat: {cert.certificateCode}
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto text-left space-y-4 mb-8">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <span className="text-xs font-bold text-slate-500 uppercase">Proyek Selesai</span>
              <span className="font-extrabold text-slate-900 text-sm">{cert.projectTitle}</span>
            </div>

            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <span className="text-xs font-bold text-slate-500 uppercase">Freelancer / Studio</span>
              <span className="font-extrabold text-slate-900 text-sm">{cert.freelancerName} ({cert.freelancerStudio})</span>
            </div>

            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <span className="text-xs font-bold text-slate-500 uppercase">Klien Pemberi Proyek</span>
              <span className="font-extrabold text-slate-900 text-sm">{cert.clientName}</span>
            </div>

            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <span className="text-xs font-bold text-slate-500 uppercase">Nilai Kontrak Dilindungi</span>
              <span className="font-mono font-extrabold text-emerald-700 text-sm">Rp {Number(cert.totalContractValue).toLocaleString('id-ID')}</span>
            </div>

            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <span className="text-xs font-bold text-slate-500 uppercase">Skor Kualitas Audit AI</span>
              <span className="font-mono font-extrabold text-emerald-600 text-sm bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200">
                {cert.aiQualityScore} / 100 (Sangat Baik)
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 uppercase">Status Sengketa</span>
              <span className="font-extrabold text-slate-900 text-xs flex items-center gap-1 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" /> 0 Sengketa — Selesai Sempurna
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-mono text-slate-500">
              SHA-256 Fingerprint: <span className="text-slate-800 font-bold">{cert.sha256Fingerprint}</span>
            </p>
            <p className="text-xs text-slate-600 font-medium">
              Sertifikat ini diterbitkan secara kriptografis oleh VeriMilestone AI pada {new Date(cert.issuedAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}.
            </p>
          </div>

          <div className="mt-8 flex justify-center gap-4">
            <Link
              href="/dashboard"
              className="px-6 py-3.5 rounded-xl bg-slate-900 text-white font-extrabold text-xs shadow-md hover:bg-slate-800 transition-all flex items-center gap-2"
            >
              <span>Jelajahi Platform VeriMilestone AI</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </main>

      <ToastContainer />
    </div>
  );
}

export default async function CertificatePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#F5F7FB]">Memuat Sertifikat Reputasi...</div>}>
      <CertificateContent code={code} />
    </Suspense>
  );
}
