import React, { useMemo, useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import type { Category, Transaction, TransactionType } from '../types/finance';
import {
  CATEGORIES,
  formatNaira,
  formatNairaSigned,
  formatShortDateTime,
} from '../utils/finance';
import { CategoryIcon } from './CategoryIcon';

interface HistoryViewProps {
  transactions: Transaction[];
  onSelectTransaction: (tx: Transaction) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  transactions,
  onSelectTransaction,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | Category>('All');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (categoryFilter !== 'All' && tx.category !== categoryFilter) {
        return false;
      }
      if (typeFilter !== 'all' && tx.type !== typeFilter) {
        return false;
      }
      if (q) {
        const hay = `${tx.description} ${tx.category} ${tx.date} ${tx.referenceId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, searchQuery, categoryFilter, typeFilter]);

  const totalFilteredOutflow = useMemo(
    () =>
      filtered
        .filter((t) => t.type === 'debit')
        .reduce((s, t) => s + t.amount, 0),
    [filtered]
  );

  const totalFilteredInflow = useMemo(
    () =>
      filtered
        .filter((t) => t.type === 'credit')
        .reduce((s, t) => s + t.amount, 0),
    [filtered]
  );

  return (
    <div className="space-y-5">
      {/* Search & Filter Header */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Transaction History
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              Showing {filtered.length} of {transactions.length} transactions ·{' '}
              Inflow {formatNaira(totalFilteredInflow)} · Outflow{' '}
              {formatNaira(totalFilteredOutflow)}
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#F4F6F8] rounded-xl self-start sm:self-auto">
            {(['all', 'debit', 'credit'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors whitespace-nowrap ${
                  typeFilter === t
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t === 'all' ? 'All Types' : t}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by merchant, note, Ref ID, or date..."
            aria-label="Search transactions"
            className="w-full pl-10 pr-4 py-3 text-sm rounded-2xl border border-slate-200 bg-[#F4F6F8] focus:bg-white focus:outline-none focus:border-[#00B875] focus:ring-2 focus:ring-[#00B875]/20"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['All', ...CATEGORIES] as const).map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#00B875] text-white'
                    : 'bg-[#F4F6F8] text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Receipt List */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80">
        {filtered.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">
              No matching transactions found
            </p>
            <p className="text-xs text-slate-500">
              Try clearing filters or make a transaction in the Services tab.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => onSelectTransaction(tx)}
                className="w-full text-left py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 hover:bg-slate-50/90 -mx-2 px-2 rounded-2xl transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CategoryIcon category={tx.category} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {tx.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                      <span className="font-semibold text-[#008F5B]">
                        {tx.status}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{tx.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDateTime(tx.date, tx.timestamp)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold tabular-nums whitespace-nowrap ${
                      tx.type === 'credit'
                        ? 'bg-emerald-50 text-[#008F5B]'
                        : 'bg-rose-50 text-rose-600'
                    }`}
                  >
                    {formatNairaSigned(tx.amount, tx.type)}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-700 transition-colors" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
