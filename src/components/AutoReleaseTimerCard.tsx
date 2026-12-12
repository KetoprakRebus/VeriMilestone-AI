'use client';

import React, { useEffect, useState } from 'react';
import { Clock, Zap } from 'lucide-react';
import { safeFetchJson } from '@/lib/safe-fetch';

interface AutoReleaseTimerCardProps {
  milestone: any;
  onReleased?: () => void;
}

export function AutoReleaseTimerCard({ milestone, onReleased }: AutoReleaseTimerCardProps) {
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!milestone.autoReleaseDeadline) return;

    const targetTime = new Date(milestone.autoReleaseDeadline).getTime();

    const updateTimer = () => {
      const now = Date.now();
      const diff = targetTime - now;

      if (diff <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft({ hours, minutes, seconds });
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [milestone.autoReleaseDeadline]);

  const handleSimulateAutoRelease = async () => {
    setLoading(true);
    const data = await safeFetchJson(`/api/milestones/${milestone.id}/auto-release`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ simulateFastForward: true }),
    });

    if (data.success) {
      if (onReleased) onReleased();
      window.location.reload();
    } else {
      alert(data.error || 'Gagal simulasi auto-release');
    }
    setLoading(false);
  };

  return (
    <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0 mt-0.5">
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-900 bg-amber-200/70 px-2 py-0.5 rounded">
              Perlindungan Anti-Ghosting 72 Jam
            </span>
          </div>
          <p className="text-xs text-amber-800 font-medium">
            Jika klien tidak merespons dalam waktu 72 jam setelah penyerahan, dana akan cair otomatis ke Freelancer.
          </p>
          {timeLeft && (
            <div className="mt-2 font-mono text-xs font-bold text-amber-950">
              Sisa Waktu: {timeLeft.hours}j {timeLeft.minutes}m {timeLeft.seconds}d
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={handleSimulateAutoRelease}
        className="px-4 py-2.5 rounded-xl bg-amber-600 text-white font-extrabold text-xs shadow-md hover:bg-amber-700 transition-all flex items-center gap-2 shrink-0"
      >
        <Zap className="w-4 h-4" />
        <span>⏩ Simulasikan 72 Jam Berlalu (Auto-Release)</span>
      </button>
    </div>
  );
}
