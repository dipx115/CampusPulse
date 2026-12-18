import React, { useState } from 'react';
import { CalendarClock, X } from 'lucide-react';
import type { PaydayConfig } from '../types/finance';
import { formatNaira, getLocalIsoDate } from '../utils/finance';

interface PaydayModalProps {
  currentPayday: PaydayConfig;
  onClose: () => void;
  onSave: (config: PaydayConfig) => void;
}

const INCOME_PRESETS = [20000, 30000, 40000, 60000];

export const PaydayModal: React.FC<PaydayModalProps> = ({
  currentPayday,
  onClose,
  onSave,
}) => {
  const [date, setDate] = useState(currentPayday.nextPaydayDate);
  const [amount, setAmount] = useState(String(currentPayday.expectedAmount));
  const [label, setLabel] = useState(currentPayday.label);
  const [error, setError] = useState('');

  const minDate = getLocalIsoDate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) {
      setError('Please pick your next payday date.');
      return;
    }
    const numeric = parseFloat(amount.replace(/,/g, ''));
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Enter a valid expected amount greater than ₦0.');
      return;
    }
    onSave({
      nextPaydayDate: date,
      expectedAmount: numeric,
      label: label.trim() || 'Next Payday / Allowance',
    });
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payday-modal-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-xl">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-[#00B875] flex items-center justify-center">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="payday-modal-title"
                className="text-lg font-bold text-slate-900"
              >
                Edit Next Payday
              </h2>
              <p className="text-xs text-slate-500">
                Sets your live Daily Safe Spending Cap
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close payday modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="payday-date"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Next Payday / Money In Date
            </label>
            <input
              id="payday-date"
              type="date"
              min={minDate}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setError('');
              }}
              className="w-full px-4 py-3 text-sm font-semibold rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875] focus:ring-2 focus:ring-[#00B875]/20"
            />
          </div>

          <div>
            <label
              htmlFor="payday-amount"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Expected Income / Allowance (₦)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
                ₦
              </span>
              <input
                id="payday-amount"
                type="number"
                min="100"
                step="any"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                className="w-full pl-9 pr-4 py-3 text-lg font-bold tabular-nums rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875] focus:ring-2 focus:ring-[#00B875]/20"
                placeholder="40000"
              />
            </div>

            <div className="grid grid-cols-4 gap-2 mt-2.5">
              {INCOME_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmount(String(preset));
                    setError('');
                  }}
                  className="min-h-[38px] px-2 py-1.5 rounded-xl text-xs font-semibold tabular-nums bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-[#00B875] transition-colors whitespace-nowrap"
                >
                  {formatNaira(preset)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="payday-label"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Income Source Label
            </label>
            <input
              id="payday-label"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Monthly Allowance, Part-Time Salary"
              className="w-full px-4 py-2.5 text-sm rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875]"
            />
          </div>

          {error && <p className="text-xs text-rose-600">{error}</p>}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-2xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#00B875] text-white text-sm font-semibold hover:bg-[#00A166] active:scale-[0.98] transition-all"
            >
              Save Payday
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
