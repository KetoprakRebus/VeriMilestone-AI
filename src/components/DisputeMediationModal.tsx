'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Sparkles, Scale, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { safeFetchJson } from '@/lib/safe-fetch';

interface DisputeMediationModalProps {
  milestone: any;
  onResolved: () => void;
  onClose: () => void;
}

export function DisputeMediationModal({ milestone, onResolved, onClose }: DisputeMediationModalProps) {
  const router = useRouter();
  const [clientStatement, setClientStatement] = useState(
    'Klien merasa hasil deliverable belum memenuhi kriteria penerimaan poin kedua secara utuh.'
  );
  const [freelancerStatement, setFreelancerStatement] = useState(
    'Freelancer telah menyelesaikan seluruh acceptance criteria sesuai brief awal, permintaan tambahan di luar kontrak.'
  );
  const [loading, setLoading] = useState(false);
  const [mediating, setMediating] = useState(false);
  const [verdict, setVerdict] = useState<any>(null);
  const [error, setError] = useState('');

  const handleMediate = async () => {
    setMediating(true);
    setError('');
    const data = await safeFetchJson(`/api/milestones/${milestone.id}/dispute/mediate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientStatement, freelancerStatement }),
    });

    if (data.success) {
      setVerdict(data.verdict);
    } else {
      setError(data.error || 'Gagal menjalankan mediasi AI');
    }
    setMediating(false);
  };

  const handleExecuteSplit = async () => {
    if (!verdict) return;
    setLoading(true);
    setError('');
    const data = await safeFetchJson(`/api/milestones/${milestone.id}/dispute/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        freelancerSharePct: verdict.freelancerSharePct,
        clientRefundPct: verdict.clientRefundPct,
        verdictSummary: verdict.verdictSummary,
        aiReasoning: verdict.detailedReasoning,
      }),
    });

    if (data.success) {
      onResolved();
      onClose();
      window.location.reload();
    } else {
      setError(data.error || 'Gagal mengeksekusi split escrow');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-700 shadow-inner">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-950">Ruang Mediasi Sengketa AI</h2>
            <p className="text-xs font-semibold text-slate-600">Mediator cerdas mengevaluasi kontrak dan memberikan rekomendasi pembagian dana yang adil.</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-2xl text-xs font-bold">
            {error}
          </div>
        )}

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Argumen Klien (PT Kopi Nusantara)</label>
            <textarea
              rows={3}
              value={clientStatement}
              onChange={(e) => setClientStatement(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs font-medium focus:border-amber-600 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Argumen Freelancer (Studio Digital)</label>
            <textarea
              rows={3}
              value={freelancerStatement}
              onChange={(e) => setFreelancerStatement(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs font-medium focus:border-amber-600 outline-none"
            />
          </div>
        </div>

        {!verdict ? (
          <button
            type="button"
            disabled={mediating}
            onClick={handleMediate}
            className="w-full py-3.5 px-4 rounded-xl bg-amber-600 text-white font-extrabold text-sm shadow-md hover:bg-amber-700 transition-all flex items-center justify-center gap-2"
          >
            {mediating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Gemini AI Sedang Menganalisis Sengketa...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Jalankan Analisis Mediator AI</span>
              </>
            )}
          </button>
        ) : (
          <div className="space-y-6 bg-slate-50 border border-slate-200 rounded-2xl p-5">
            <div>
              <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded bg-emerald-100 text-emerald-800">
                Putusan AI Mediator
              </span>
              <h4 className="font-extrabold text-slate-900 text-base mt-2">{verdict.verdictSummary}</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{verdict.detailedReasoning}</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-800">
                <span>Pembagian Dana: Freelancer ({verdict.freelancerSharePct}%) vs Klien ({verdict.clientRefundPct}%)</span>
              </div>
              <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden flex">
                <div className="bg-indigo-600 h-full" style={{ width: `${verdict.freelancerSharePct}%` }} />
                <div className="bg-emerald-600 h-full" style={{ width: `${verdict.clientRefundPct}%` }} />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                disabled={loading}
                onClick={handleExecuteSplit}
                className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 text-white font-extrabold text-xs shadow-md hover:bg-emerald-700 transition-all flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>Setujui & Eksekusi Pembagian Dana Escrow</span>
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 text-center">
          <button type="button" onClick={onClose} className="text-xs font-bold text-slate-500 hover:text-slate-900">
            Tutup Jendela Mediasi
          </button>
        </div>
      </div>
    </div>
  );
}
