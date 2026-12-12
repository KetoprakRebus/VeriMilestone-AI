import { Navbar } from '@/components/Navbar';
import { AnimatedHeadlineWord } from '@/components/AnimatedHeadlineWord';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100/50 border border-emerald-200 text-emerald-800 text-sm font-semibold mb-6 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Platform Escrow Cerdas & Penjaga Ruang Lingkup Kerja Berbasis AI
          </div>
          
          <h1 className="text-3xl sm:text-5xl lg:text-7xl font-extrabold text-slate-950 mb-6 tracking-tighter leading-tight break-words">
            Kerja Freelance Aman, <br />
            <AnimatedHeadlineWord />
          </h1>
          
          <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Eliminasi sengketa dan scope-creep dengan kontrol escrow berbasis AI. 
            Membangun kolaborasi jujur antara Klien dan Freelancer di Indonesia.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full max-w-md sm:max-w-none mx-auto px-4">
            <Link href="/projects/new" className="w-full sm:w-auto flex justify-center whitespace-nowrap px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-bold text-lg shadow-lg shadow-emerald-500/25 hover:scale-105 transition-all">
              Mulai Buat Kontrak AI →
            </Link>
            <Link href="/dashboard" className="w-full sm:w-auto flex justify-center whitespace-nowrap px-6 py-3.5 rounded-2xl bg-white text-slate-900 border border-slate-200 font-bold text-lg hover:bg-slate-50 transition-all shadow-sm">
              Lihat Dasbor Proyek
            </Link>
          </div>
        </div>
      </section>

      {/* Contract Generator Sandbox */}
      <section className="py-20 bg-white border-y border-slate-200">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-extrabold text-slate-950 mb-4">Uji Kontrak AI Sekarang</h2>
          <p className="text-slate-600 mb-8">Paste brief proyek Anda di bawah ini dan biarkan AI memecahnya menjadi milestone profesional.</p>
          
          <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-inner">
            <textarea 
              className="w-full h-40 bg-white border border-slate-200 rounded-2xl p-4 text-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none"
              placeholder="Contoh: 'Saya ingin membuat website toko online kopi dengan integrasi pembayaran QRIS dan sistem kasir POS sederhana...'"
            />
            <button className="mt-4 px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700">
              Uji Analisis Kontrak AI Sekarang
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
