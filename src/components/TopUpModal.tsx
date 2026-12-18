import React, { useState } from 'react';
import { Wallet, SlidersHorizontal, X } from 'lucide-react';
import { formatNaira } from '../utils/finance';

interface TopUpModalProps {
  mode: 'topup' | 'budget';
  currentBalance: number;
  currentWeeklyBudget: number;
  onClose: () => void;
  onTopUp: (amount: number, sourceNote: string) => void;
  onUpdateBudget: (newBudget: number) => void;
}

const TOPUP_PRESETS = [2000, 5000, 10000, 20000];
const BUDGET_PRESETS = [10000, 15000, 20000, 30000];

export const TopUpModal: React.FC<TopUpModalProps> = ({
  mode,
  currentBalance,
  currentWeeklyBudget,
  onClose,
  onTopUp,
  onUpdateBudget,
}) => {
  const [amount, setAmount] = useState(
    mode === 'topup' ? '5000' : String(currentWeeklyBudget)
  );
  const [note, setNote] = useState('Allowance / Bank Top Up');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(amount.replace(/,/g, ''));
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Please enter a valid amount greater than ₦0.');
      return;
    }

    if (mode === 'topup') {
      onTopUp(numeric, note.trim() || 'Wallet Top Up');
    } else {
      onUpdateBudget(numeric);
    }
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-xl">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-[#00B875] flex items-center justify-center">
              {mode === 'topup' ? (
                <Wallet className="w-5 h-5" />
              ) : (
                <SlidersHorizontal className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 id="modal-title" className="text-lg font-bold text-slate-900">
                {mode === 'topup' ? 'Add Money / Top Up' : 'Weekly Budget Limit'}
              </h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {mode === 'topup'
                  ? `Current Balance: ${formatNaira(currentBalance)}`
                  : `Current Limit: ${formatNaira(currentWeeklyBudget)}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="modal-amount"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              {mode === 'topup' ? 'Amount to Add (₦)' : 'Weekly Spend Cap (₦)'}
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
                ₦
              </span>
              <input
                id="modal-amount"
                type="number"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                className="w-full pl-9 pr-4 py-3 text-lg font-bold tabular-nums rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875] focus:ring-2 focus:ring-[#00B875]/20"
                placeholder="5000"
                autoFocus
              />
            </div>
            {error && <p className="text-xs text-rose-600 mt-1.5">{error}</p>}
          </div>

          <div className="grid grid-cols-4 gap-2">
            {(mode === 'topup' ? TOPUP_PRESETS : BUDGET_PRESETS).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setAmount(String(preset));
                  setError('');
                }}
                className="min-h-[40px] px-2 py-1.5 rounded-xl text-xs font-semibold tabular-nums bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-[#00B875] transition-colors whitespace-nowrap"
              >
                {formatNaira(preset)}
              </button>
            ))}
          </div>

          {mode === 'topup' && (
            <div>
              <label
                htmlFor="modal-note"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Funding Source / Note
              </label>
              <input
                id="modal-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875] focus:ring-2 focus:ring-[#00B875]/20"
                placeholder="e.g. Pocket Allowance, Freelance Gig"
              />
            </div>
          )}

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
              {mode === 'topup' ? 'Add to Balance' : 'Save Limit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
