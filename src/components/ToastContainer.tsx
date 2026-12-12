'use client';

import React from 'react';
import { useAppStore } from '@/store/use-app-store';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';

export function ToastContainer() {
  const { toasts, removeToast } = useAppStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isInfo = toast.type === 'info';
        const isWarning = toast.type === 'warning';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-2xl backdrop-blur-2xl border shadow-2xl transition-all duration-300 animate-slide-in ${
              isSuccess
                ? 'bg-slate-900/90 border-emerald-500/40 text-emerald-200 shadow-emerald-500/10'
                : isInfo
                ? 'bg-slate-900/90 border-cyan-500/40 text-cyan-200 shadow-cyan-500/10'
                : isWarning
                ? 'bg-slate-900/90 border-amber-500/40 text-amber-200 shadow-amber-500/10'
                : 'bg-slate-900/90 border-rose-500/40 text-rose-200 shadow-rose-500/10'
            }`}
          >
            <div className="flex items-center gap-3">
              {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
              {isInfo && <Info className="w-5 h-5 text-cyan-400 shrink-0" />}
              {isWarning && <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />}
              {toast.type === 'error' && <XCircle className="w-5 h-5 text-rose-400 shrink-0" />}
              <p className="text-sm font-medium leading-snug">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white transition-colors p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
