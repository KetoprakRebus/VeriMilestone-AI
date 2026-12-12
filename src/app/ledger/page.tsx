'use client';

import React, { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { ToastContainer } from '@/components/ToastContainer';
import { 
  BookOpen, 
  ShieldCheck, 
  Copy, 
  Filter, 
  Download, 
  Wallet,
  ArrowRight
} from 'lucide-react';
import { safeFetchJson } from '@/lib/safe-fetch';

export default function LedgerPage() {
  const [ledgerEntries, setLedgerEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('ALL');

  useEffect(() => {
    async function loadLedger() {
      const data = await safeFetchJson('/api/ledger');
      if (data.success) {
        setLedgerEntries(data.ledger || []);
      }
      setLoading(false);
    }
    loadLedger();
  }, []);

  const filteredEntries = ledgerEntries.filter((item) => {
    if (filterType === 'ALL') return true;
    return item.entryType === filterType;
  });

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-900 flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold border border-emerald-200 mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Immutable Append-Only Ledger</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">Buku Besar Transaksi Escrow</h1>
            <p className="text-sm font-medium text-slate-600 mt-1">Audit trail finansial transparan dan tidak dapat diubah.</p>
          </div>

          <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
            <Filter className="w-4 h-4 text-slate-400 ml-3" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none px-2 py-2 cursor-pointer"
            >
              <option value="ALL">Semua Transaksi</option>
              <option value="deposit_in">Deposit Masuk</option>
              <option value="milestone_release">Pencairan Milestone</option>
            </select>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="text-center py-16 text-slate-500 font-medium">Memuat transaksi...</div>
          ) : filteredEntries.length === 0 ? (
            <div className="text-center py-16 px-6 text-slate-500 font-medium max-w-md mx-auto">
              Belum ada riwayat transaksi escrow pada akun ini. Transaksi akan tercatat otomatis setelah Anda melakukan deposit atau pencairan milestone.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr className="text-xs uppercase tracking-wider text-slate-600 font-semibold">
                    <th className="py-4 px-6">Waktu & Jenis</th>
                    <th className="py-4 px-6">Kanal / Peran</th>
                    <th className="py-4 px-6">Nominal (IDR)</th>
                    <th className="py-4 px-6">Saldo</th>
                    <th className="py-4 px-6">Hash & Bukti</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredEntries.map((item) => {
                    const isDeposit = item.entryType === 'deposit_in';
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/90 transition-colors">
                        <td className="py-4 px-6">
                          <div className={`font-bold ${isDeposit ? 'text-emerald-700' : 'text-indigo-700'} mb-0.5`}>
                            {isDeposit ? '📥 Deposit Masuk' : '📤 Pencairan Milestone'}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            {new Date(item.createdAt).toLocaleString('id-ID')}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-mono text-[10px] font-bold border border-slate-200">
                            {item.paymentChannel}
                          </span>
                          <div className="text-[11px] text-slate-500 mt-1 uppercase font-extrabold">Aktor: {item.actorRole}</div>
                        </td>
                        <td className="py-4 px-6 font-mono font-extrabold text-slate-900 tabular-nums">
                          <span className={isDeposit ? 'text-emerald-600' : 'text-indigo-600'}>
                            {isDeposit ? '+' : '-'} Rp {Number(item.amount).toLocaleString('id-ID')}
                          </span>
                        </td>
                        <td className="py-4 px-6 font-mono text-slate-700 tabular-nums text-xs">
                          {Number(item.escrowBalanceAfter).toLocaleString('id-ID')}
                        </td>
                        <td className="py-4 px-6">
                          <p className="text-slate-600 leading-snug mb-1 text-xs font-medium">{item.notes}</p>
                          <div className="flex items-center gap-2 font-mono text-[10px] text-slate-500">
                            <span>Hash: {item.idempotencyKey.substring(0, 8)}...</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
      <ToastContainer />
    </div>
  );
}
