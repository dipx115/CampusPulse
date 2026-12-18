import React from 'react';
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Info, X } from 'lucide-react';
import type { ToastMessage } from '../types/finance';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="no-print fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2.5 pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const variantStyles = {
          debit: {
            wrap: 'bg-white border-rose-200 shadow-lg shadow-slate-900/10',
            iconBg: 'bg-rose-50 text-rose-600',
            icon: <ArrowUpRight className="w-4 h-4" />,
          },
          credit: {
            wrap: 'bg-white border-emerald-200 shadow-lg shadow-slate-900/10',
            iconBg: 'bg-emerald-50 text-[#00B875]',
            icon: <ArrowDownLeft className="w-4 h-4" />,
          },
          warning: {
            wrap: 'bg-white border-amber-200 shadow-lg shadow-slate-900/10',
            iconBg: 'bg-amber-50 text-amber-600',
            icon: <AlertTriangle className="w-4 h-4" />,
          },
          info: {
            wrap: 'bg-white border-slate-200 shadow-lg shadow-slate-900/10',
            iconBg: 'bg-slate-100 text-slate-700',
            icon: <Info className="w-4 h-4" />,
          },
        }[toast.variant];

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-toast-in flex items-start gap-3 p-3.5 rounded-2xl border ${variantStyles.wrap}`}
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${variantStyles.iconBg}`}
            >
              {variantStyles.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 leading-snug">
                {toast.title}
              </p>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="min-h-[32px] min-w-[32px] -mr-1 -mt-1 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
