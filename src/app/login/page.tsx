'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Building2, UserCheck, ArrowRight, Lock, Mail, User, Briefcase } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<'client' | 'freelancer'>('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [companyOrTitle, setCompanyOrTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const body = isLogin ? { email, password } : { fullName, email, password, role, companyOrTitle };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Terjadi kesalahan');

      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInstantDemoLogin = async (demoRole: 'client' | 'freelancer') => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/demo-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: demoRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal login demo');

      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex items-center justify-center gap-3 mb-4 group">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-sky-500 flex items-center justify-center shadow-lg shadow-emerald-600/20">
            <ShieldCheck className="w-7 h-7 text-white stroke-[2.5]" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-slate-900">
            VeriMilestone <span className="text-emerald-600">AI</span>
          </span>
        </Link>
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-slate-900">
          {isLogin ? 'Masuk ke Portal Kolaborasi' : 'Daftar Akun Baru'}
        </h2>
        <p className="mt-2 text-center text-sm font-medium text-slate-600">
          {isLogin ? 'Kelola proyek dan brankas escrow dengan aman.' : 'Pilih peran Anda dan mulai kolaborasi bebas sengketa.'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 shadow-xl border border-slate-200/80 rounded-3xl sm:px-10">
          {error && (
            <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-2xl text-sm font-semibold">
              {error}
            </div>
          )}

          {/* Instant Demo Logins for Evaluators */}
          <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <p className="text-xs font-bold text-slate-700 uppercase tracking-wider text-center">Login Instan untuk Penguji / Evaluator:</p>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => handleInstantDemoLogin('client')}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-700/20 hover:bg-emerald-800 transition-all"
              >
                <Building2 className="w-4 h-4" />
                <span>Masuk Instan Klien (PT Kopi Nusantara)</span>
              </button>
              <button
                type="button"
                onClick={() => handleInstantDemoLogin('freelancer')}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-700/20 hover:bg-indigo-800 transition-all"
              >
                <UserCheck className="w-4 h-4" />
                <span>Masuk Instan Freelancer (Studio Digital)</span>
              </button>
            </div>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-500 font-bold">Atau gunakan akun manual</span></div>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">Peran Pengguna</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('client')}
                      className={`py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
                        role === 'client' ? 'bg-emerald-50 border-emerald-600 text-emerald-800 shadow-sm' : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <Building2 className="w-4 h-4" />
                      <span>Klien / Pemilik</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('freelancer')}
                      className={`py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
                        role === 'freelancer' ? 'bg-indigo-50 border-indigo-600 text-indigo-800 shadow-sm' : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>Freelancer / Agensi</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">Nama Lengkap</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500"><User className="w-4 h-4" /></div>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="cth. Budi Santoso"
                      className="w-full pl-10 pr-4 py-3 bg-white border-2 border-slate-300 rounded-xl text-slate-900 font-medium focus:border-emerald-600 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">{role === 'client' ? 'Nama Perusahaan' : 'Nama Studio / Keahlian'}</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500"><Briefcase className="w-4 h-4" /></div>
                    <input
                      type="text"
                      required
                      value={companyOrTitle}
                      onChange={(e) => setCompanyOrTitle(e.target.value)}
                      placeholder={role === 'client' ? 'cth. PT Kopi Nusantara' : 'cth. Studio Digital Karya'}
                      className="w-full pl-10 pr-4 py-3 bg-white border-2 border-slate-300 rounded-xl text-slate-900 font-medium focus:border-emerald-600 outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500"><Mail className="w-4 h-4" /></div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-3 bg-white border-2 border-slate-300 rounded-xl text-slate-900 font-medium focus:border-emerald-600 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500"><Lock className="w-4 h-4" /></div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-white border-2 border-slate-300 rounded-xl text-slate-900 font-medium focus:border-emerald-600 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-slate-900 text-white font-extrabold shadow-lg hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
            >
              <span>{isLogin ? 'Masuk Sekarang' : 'Daftar Akun'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm font-bold text-emerald-700 hover:text-emerald-800"
            >
              {isLogin ? 'Belum punya akun? Daftar gratis →' : 'Sudah punya akun? Masuk di sini →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
