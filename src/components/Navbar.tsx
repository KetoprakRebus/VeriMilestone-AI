'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  ShieldCheck, 
  LayoutDashboard, 
  FolderKanban, 
  Sparkles, 
  Wallet, 
  FileText, 
  Award, 
  LogOut, 
  Loader2, 
  Building2, 
  UserCheck,
  Menu,
  X
} from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        setUser(data.user);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  const handleSwitchRole = async (targetRole: 'client' | 'freelancer') => {
    await fetch('/api/auth/demo-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: targetRole }),
    });
    router.refresh();
    window.location.reload();
  };

  const isClient = user?.role === 'client';

  const clientNav = [
    { label: 'Pusat Kontrol', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Proyek Saya', href: '/projects', icon: FolderKanban },
    { label: 'Buat Kontrak AI', href: '/projects/new', icon: Sparkles },
    { label: 'Brankas Escrow', href: '/ledger', icon: Wallet },
    { label: 'Dokumen SPK', href: '/projects/demo/document', icon: FileText },
  ];

  const freelancerNav = [
    { label: 'Meja Kerja', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Antrean Milestone', href: '/projects', icon: FolderKanban },
    { label: 'Dompet & Pencairan', href: '/ledger', icon: Wallet },
    { label: 'Dokumen SPK', href: '/projects/demo/document', icon: FileText },
    { label: 'Sertifikat Reputasi', href: '/verify/VM-2026-KOPI94', icon: Award },
  ];

  const navItems = user ? (isClient ? clientNav : freelancerNav) : [];

  return (
    <header className={`w-full max-w-full overflow-x-clip bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm transition-all ${
      user ? (isClient ? 'border-t-4 border-emerald-600' : 'border-t-4 border-indigo-600') : ''
    }`}>
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
        {/* Left Brand Logo Group */}
        <Link href="/" className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink group">
          <div className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center shrink-0 shadow-md transition-all ${
            user
              ? (isClient ? 'bg-emerald-600 text-white shadow-emerald-600/20' : 'bg-indigo-600 text-white shadow-indigo-600/20')
              : 'bg-emerald-600 text-white shadow-emerald-500/20'
          }`}>
            <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
          </div>
          <div className="min-w-0 shrink">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-sm sm:text-lg font-extrabold tracking-tight text-slate-900 truncate">
                VeriMilestone <span className={user ? (isClient ? 'text-emerald-600' : 'text-indigo-600') : 'text-emerald-600'}>AI</span>
              </span>
              {user && (
                <span className={`hidden sm:inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 ${
                  isClient ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-800'
                }`}>
                  {isClient ? 'PORTAL KLIEN' : 'STUDIO FREELANCER'}
                </span>
              )}
            </div>
          </div>
        </Link>

        {/* Center Horizontal Links (Desktop) */}
        {user && (
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/80">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/dashboard' && item.href !== '/projects' && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    isActive
                      ? (isClient ? 'bg-white text-emerald-800 shadow-xs border border-slate-200/80' : 'bg-white text-indigo-800 shadow-xs border border-slate-200/80')
                      : 'text-slate-600 hover:text-slate-950 hover:bg-white/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
          ) : user ? (
            <div className="flex items-center gap-2 shrink-0">
              {isClient ? (
                <button
                  onClick={() => handleSwitchRole('freelancer')}
                  className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-xs hover:bg-indigo-100 transition-all whitespace-nowrap"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Demo Freelancer</span>
                </button>
              ) : (
                <button
                  onClick={() => handleSwitchRole('client')}
                  className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-xs hover:bg-emerald-100 transition-all whitespace-nowrap"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Demo Klien</span>
                </button>
              )}

              <div className="text-right hidden md:block border-l border-slate-200 pl-3 shrink-0">
                <p className="text-xs font-extrabold text-slate-950 truncate max-w-[120px]">{user.fullName}</p>
                <p className="text-[10px] font-medium text-slate-500 truncate max-w-[120px]">{user.companyOrTitle}</p>
              </div>

              <button
                onClick={handleLogout}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 font-bold text-xs flex items-center gap-1.5 transition-all shrink-0"
                title="Keluar"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Keluar</span>
              </button>
              
              {/* Mobile Menu Toggle */}
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all shrink-0"
              >
                {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <Link href="/login" className="px-2 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-900 whitespace-nowrap">Masuk</Link>
              <Link href="/register" className="px-2.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold rounded-full bg-slate-900 hover:bg-slate-800 text-white whitespace-nowrap shadow-xs">Daftar Gratis</Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {user && isMobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-100 p-4 space-y-4 shadow-xl">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                    isActive
                      ? (isClient ? 'bg-emerald-50 text-emerald-800' : 'bg-indigo-50 text-indigo-800')
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          
          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
            {isClient ? (
              <button
                onClick={() => { handleSwitchRole('freelancer'); setIsMobileMenuOpen(false); }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-sm"
              >
                <UserCheck className="w-4 h-4" />
                <span>Beralih ke Demo Freelancer</span>
              </button>
            ) : (
              <button
                onClick={() => { handleSwitchRole('client'); setIsMobileMenuOpen(false); }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-sm"
              >
                <Building2 className="w-4 h-4" />
                <span>Beralih ke Demo Klien</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
