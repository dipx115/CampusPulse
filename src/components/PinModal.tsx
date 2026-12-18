import React, { useState } from 'react';
import { Delete, Lock, ShieldCheck, X } from 'lucide-react';
import type { PendingPayment } from '../types/finance';
import { formatNaira } from '../utils/finance';

interface PinModalProps {
  payment: PendingPayment;
  onCancel: () => void;
  onConfirm: () => void;
}

export const PinModal: React.FC<PinModalProps> = ({
  payment,
  onCancel,
  onConfirm,
}) => {
  const [pin, setPin] = useState('');

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) {
      window.setTimeout(() => {
        onConfirm();
      }, 140);
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <div className="w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-xl">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#00B875] flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="pin-modal-title"
                className="text-base font-bold text-slate-900"
              >
                Enter Transaction PIN
              </h2>
              <p className="text-xs text-slate-500">
                Any 4 digits work in Demo Mode (e.g. 1234)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Cancel payment"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Strip */}
        <div className="rounded-2xl bg-[#F4F6F8] p-4 mb-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500 truncate">
              {payment.title}
            </p>
            <p className="text-sm font-bold text-slate-900 truncate mt-0.5">
              {payment.subtitle}
            </p>
          </div>
          <p className="text-lg font-extrabold text-slate-900 tabular-nums shrink-0">
            {formatNaira(payment.amount)}
          </p>
        </div>

        {/* 4-Box PIN Display */}
        <div className="flex items-center justify-center gap-3 mb-5">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length;
            return (
              <div
                key={idx}
                className={`w-12 h-13 rounded-2xl border-2 flex items-center justify-center text-xl font-bold transition-all ${
                  filled
                    ? 'border-[#00B875] bg-emerald-50 text-[#008F5B]'
                    : 'border-slate-200 bg-white text-slate-300'
                }`}
              >
                {filled ? '•' : ''}
              </div>
            );
          })}
        </div>

        {/* Hidden / Accessible Keyboard Input Option */}
        <div className="mb-4">
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/\D/g, '').slice(0, 4);
              setPin(cleaned);
              if (cleaned.length === 4) {
                window.setTimeout(() => onConfirm(), 140);
              }
            }}
            placeholder="Or type 4-digit PIN here..."
            aria-label="4-digit payment PIN"
            className="w-full px-3.5 py-2 text-center text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#00B875]"
          />
        </div>

        {/* Tactile Keypad */}
        <div className="grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="min-h-[48px] rounded-2xl bg-[#F4F6F8] hover:bg-slate-200/80 active:scale-[0.97] text-lg font-bold text-slate-900 tabular-nums transition-all"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setPin('1234');
              window.setTimeout(() => onConfirm(), 140);
            }}
            className="min-h-[48px] rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-[#008F5B] transition-colors"
          >
            Use 1234
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="min-h-[48px] rounded-2xl bg-[#F4F6F8] hover:bg-slate-200/80 active:scale-[0.97] text-lg font-bold text-slate-900 tabular-nums transition-all"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Backspace PIN"
            className="min-h-[48px] rounded-2xl bg-[#F4F6F8] hover:bg-slate-200/80 active:scale-[0.97] text-slate-700 flex items-center justify-center transition-all"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-[#00B875]" />
          <span>Demo Mode · Virtual Funds Protection</span>
        </div>
      </div>
    </div>
  );
};
