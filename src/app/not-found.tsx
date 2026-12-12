import Link from 'next/link';
import { ShieldAlert, ArrowLeft, Home, Briefcase } from 'lucide-react';
import { Navbar } from '@/components/Navbar';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-900 flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white border border-slate-200/90 rounded-3xl p-8 shadow-xl text-center">
          <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto mb-6 text-emerald-600 shadow-inner">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-950 mb-2">Halaman Tidak Ditemukan</h1>
          <p className="text-slate-600 mb-8 font-medium text-sm">
            Maaf, halaman atau tautan proyek yang Anda akses tidak tersedia atau telah dipindahkan ke direktori lain.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-emerald-600 text-white font-extrabold hover:bg-emerald-700 transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2"
            >
              <Briefcase className="w-4 h-4" />
              <span>Ke Dasbor Saya</span>
            </Link>
            <Link
              href="/"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              <span>Beranda</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
