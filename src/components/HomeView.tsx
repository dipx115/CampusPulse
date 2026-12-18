import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarClock,
  ChevronRight,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Pencil,
  PhoneCall,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Utensils,
  Wifi,
  Zap,
} from 'lucide-react';
import type {
  DailyReportData,
  ServiceTab,
  Transaction,
} from '../types/finance';
import {
  formatNaira,
  formatNairaSigned,
  formatShortDateTime,
} from '../utils/finance';
import { CategoryIcon } from './CategoryIcon';

interface HomeViewProps {
  balance: number;
  hideBalance: boolean;
  onToggleHideBalance: () => void;
  onOpenTopUp: () => void;
  onOpenPaydayModal: () => void;
  report: DailyReportData;
  transactions: Transaction[];
  onOpenService: (tab: ServiceTab) => void;
  onOpenReport: () => void;
  onOpenHistory: () => void;
  onSelectTransaction: (tx: Transaction) => void;
  onLoadDemoWeek: () => void;
  onResetApp: () => void;
}

const QUICK_SERVICES: {
  tab: ServiceTab;
  label: string;
  icon: React.ReactNode;
  bg: string;
  text: string;
}[] = [
  {
    tab: 'transfer',
    label: 'To Bank',
    icon: <Building2 className="w-5 h-5" />,
    bg: 'bg-emerald-50 group-hover:bg-[#00B875]',
    text: 'text-[#00B875] group-hover:text-white',
  },
  {
    tab: 'airtime',
    label: 'Airtime',
    icon: <PhoneCall className="w-5 h-5" />,
    bg: 'bg-violet-50 group-hover:bg-violet-600',
    text: 'text-violet-600 group-hover:text-white',
  },
  {
    tab: 'data',
    label: 'Data',
    icon: <Wifi className="w-5 h-5" />,
    bg: 'bg-indigo-50 group-hover:bg-indigo-600',
    text: 'text-indigo-600 group-hover:text-white',
  },
  {
    tab: 'bills',
    label: 'Electricity/Bills',
    icon: <Zap className="w-5 h-5" />,
    bg: 'bg-orange-50 group-hover:bg-orange-600',
    text: 'text-orange-600 group-hover:text-white',
  },
  {
    tab: 'quickpay',
    label: 'Food & Transport',
    icon: <Utensils className="w-5 h-5" />,
    bg: 'bg-amber-50 group-hover:bg-amber-600',
    text: 'text-amber-600 group-hover:text-white',
  },
  {
    tab: 'import',
    label: 'Import SMS/CSV',
    icon: <FileSpreadsheet className="w-5 h-5" />,
    bg: 'bg-sky-50 group-hover:bg-sky-600',
    text: 'text-sky-600 group-hover:text-white',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  balance,
  hideBalance,
  onToggleHideBalance,
  onOpenTopUp,
  onOpenPaydayModal,
  report,
  transactions,
  onOpenService,
  onOpenReport,
  onOpenHistory,
  onSelectTransaction,
  onLoadDemoWeek,
  onResetApp,
}) => {
  const recentTransactions = transactions.slice(0, 6);
  const capProgressPct =
    report.dailySafeCap > 0
      ? Math.min(100, Math.round((report.totalOutflow / report.dailySafeCap) * 100))
      : report.totalOutflow > 0
      ? 100
      : 0;

  const hasWarning = report.brokeBeforePayday || report.isOverCapToday;
  const isCritical = report.brokeBeforePayday;

  return (
    <div className="space-y-5">
      {/* Judge & Demo Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl px-4 py-3 border border-slate-200/80">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">
            Smart Student Digital Bank
          </p>
          <p className="text-xs text-slate-500">
            Demo Mode • Virtual Funds · Real-time Payday Cap &amp; PDF Reports
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onLoadDemoWeek}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-50 text-[#008F5B] text-xs font-semibold hover:bg-emerald-100 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Load Demo Student Week
          </button>
          <button
            type="button"
            onClick={onResetApp}
            className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            title="Reset wallet and ledger"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Responsive 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* OPay-Style Emerald Gradient Balance Card */}
          <section
            aria-label="Wallet Balance Overview"
            className="rounded-3xl bg-gradient-to-br from-[#00B875] via-[#00A86B] to-[#008556] text-white p-6 shadow-md shadow-emerald-900/10"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-medium text-emerald-50">
                  Available Balance
                </span>
                <button
                  type="button"
                  onClick={onToggleHideBalance}
                  className="min-h-[44px] min-w-[44px] -my-2 rounded-xl flex items-center justify-center text-emerald-50 hover:bg-white/15 transition-colors"
                  aria-label={hideBalance ? 'Show balance' : 'Hide balance'}
                >
                  {hideBalance ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenTopUp}
                className="min-h-[40px] px-3.5 py-2 rounded-full bg-white text-[#008F5B] text-xs font-bold hover:bg-emerald-50 active:scale-[0.98] transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                Add Money
              </button>
            </div>

            <div className="mt-2 mb-5">
              <p className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">
                {hideBalance ? '₦ ••••••' : formatNaira(balance)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/20">
              <div>
                <span className="text-xs text-emerald-100 block">
                  Today&apos;s Total Spend
                </span>
                <p className="text-base sm:text-lg font-bold tabular-nums mt-0.5">
                  {hideBalance ? '₦ ••••' : formatNaira(report.totalOutflow)}
                </p>
              </div>

              <div>
                <span className="text-xs text-emerald-100 block">
                  Daily Safe Cap
                </span>
                <p className="text-base sm:text-lg font-bold tabular-nums mt-0.5">
                  {hideBalance ? '₦ ••••' : `${formatNaira(report.dailySafeCap)}/day`}
                </p>
              </div>
            </div>
          </section>

          {/* Next Payday & Safe Daily Cap Card (HIGHLIGHT FEATURE) */}
          <section
            aria-label="Next Payday and Safe Daily Cap"
            className="bg-white rounded-3xl p-5 border border-slate-200/80 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#00B875] flex items-center justify-center shrink-0">
                  <CalendarClock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Next Payday &amp; Safe Daily Cap
                  </h2>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {report.formattedPaydayDate} — {report.daysUntilPayday}{' '}
                    {report.daysUntilPayday === 1 ? 'day' : 'days'} left
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenPaydayModal}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F4F6F8] hover:bg-emerald-50 hover:text-[#008F5B] text-xs font-bold text-slate-700 flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Payday</span>
              </button>
            </div>

            {/* Key Payday Metrics */}
            <div className="grid grid-cols-3 gap-3 bg-[#F4F6F8] rounded-2xl p-3.5">
              <div>
                <span className="text-[11px] font-medium text-slate-500 block">
                  Daily Safe Cap
                </span>
                <span className="text-base sm:text-lg font-extrabold text-[#008F5B] tabular-nums">
                  {formatNaira(report.dailySafeCap)}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-500 block">
                  Today&apos;s Spend
                </span>
                <span
                  className={`text-base sm:text-lg font-extrabold tabular-nums ${
                    report.isOverCapToday ? 'text-rose-600' : 'text-slate-900'
                  }`}
                >
                  {formatNaira(report.totalOutflow)}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-500 block">
                  Expected Income
                </span>
                <span className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                  {formatNaira(report.expectedPaydayAmount)}
                </span>
              </div>
            </div>

            {/* Today vs Daily Cap Progress Bar */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5 tabular-nums">
                <span>Today&apos;s spend vs. safe daily cap</span>
                <span className="font-semibold text-slate-700">
                  {capProgressPct}% used
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    report.isOverCapToday ? 'bg-rose-500' : 'bg-[#00B875]'
                  }`}
                  style={{ width: `${capProgressPct}%` }}
                />
              </div>
            </div>

            {/* Live Status Pill */}
            <div
              className={`rounded-2xl p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isCritical
                  ? 'bg-rose-50 border-rose-200 text-rose-950'
                  : hasWarning
                  ? 'bg-amber-50 border-amber-200 text-amber-950'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-950'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    isCritical
                      ? 'bg-rose-100 text-rose-600'
                      : hasWarning
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-emerald-100 text-[#008F5B]'
                  }`}
                >
                  {hasWarning ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" />
                  )}
                </div>
                <div className="text-xs leading-relaxed">
                  {report.brokeBeforePayday ? (
                    <p className="font-bold tabular-nums">
                      ⚠️ Over Cap · At today&apos;s pace (
                      {formatNaira(report.burnRate)}/day), you will run out of
                      money {report.daysShortfallBeforePayday}{' '}
                      {report.daysShortfallBeforePayday === 1 ? 'day' : 'days'}{' '}
                      before payday!
                    </p>
                  ) : report.isOverCapToday ? (
                    <p className="font-bold tabular-nums">
                      ⚠️ Over Cap · You spent {formatNaira(report.totalOutflow)}{' '}
                      today (above your {formatNaira(report.dailySafeCap)}/day
                      safe cap).
                    </p>
                  ) : (
                    <p className="font-bold tabular-nums">
                      On Track · Today&apos;s spend is within your{' '}
                      {formatNaira(report.dailySafeCap)}/day cap for your{' '}
                      {report.formattedPaydayDate} payday.
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenReport}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
                  isCritical
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : hasWarning
                    ? 'bg-amber-600 text-white hover:bg-amber-700'
                    : 'bg-[#00B875] text-white hover:bg-[#00A166]'
                }`}
              >
                <span>Payday Report</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>

          {/* Quick Services Grid (6 Rounded Bank-Style Icons) */}
          <section
            aria-label="Quick Services"
            className="bg-white rounded-3xl p-5 border border-slate-200/80"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-900">
                Quick Services
              </h2>
              <button
                type="button"
                onClick={() => onOpenService('transfer')}
                className="text-xs font-semibold text-[#00B875] hover:underline"
              >
                All Services
              </button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {QUICK_SERVICES.map((item) => (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onOpenService(item.tab)}
                  className="min-h-[48px] flex flex-col items-center justify-start gap-2 p-2 rounded-2xl hover:bg-slate-50 active:scale-[0.97] transition-all group"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl transition-colors flex items-center justify-center ${item.bg} ${item.text}`}
                  >
                    {item.icon}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-700 text-center leading-tight">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Recent Transactions Feed */}
        <section
          aria-label="Recent Transactions"
          className="lg:col-span-5 bg-white rounded-3xl p-5 border border-slate-200/80"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">
              Recent Transactions
            </h2>
            <button
              type="button"
              onClick={onOpenHistory}
              className="min-h-[40px] px-2.5 rounded-xl text-xs font-semibold text-[#00B875] hover:bg-emerald-50 transition-colors flex items-center gap-1 whitespace-nowrap"
            >
              See All
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm font-medium text-slate-700">
                No transactions yet
              </p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Tap To Bank, Airtime, Data, or Load Demo Student Week to explore instant receipts and Payday PDF reports.
              </p>
              <button
                type="button"
                onClick={onLoadDemoWeek}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#00B875] text-white text-xs font-semibold hover:bg-[#00A166] transition-colors"
              >
                Load Demo Student Week
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentTransactions.map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onSelectTransaction(tx)}
                  className="w-full text-left py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 hover:bg-slate-50/80 -mx-2 px-2 rounded-2xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIcon category={tx.category} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {tx.description}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                        <span className="text-[#008F5B] font-semibold">
                          {tx.status}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">
                          {formatShortDateTime(tx.date, tx.timestamp)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold tabular-nums whitespace-nowrap shrink-0 ${
                      tx.type === 'credit'
                        ? 'bg-emerald-50 text-[#008F5B]'
                        : 'bg-rose-50 text-rose-600'
                    }`}
                  >
                    {formatNairaSigned(tx.amount, tx.type)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
