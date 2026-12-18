import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CalendarClock,
  Download,
  FileDown,
  FileSpreadsheet,
  Lightbulb,
  ShieldCheck,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DailyReportData, ToastMessage } from '../types/finance';
import {
  downloadDailyReportPdf,
  exportDailyReportCsv,
  formatNaira,
  formatNairaSigned,
  getLocalIsoDate,
} from '../utils/finance';
import { CategoryIcon } from './CategoryIcon';

interface ReportViewProps {
  selectedDate: string;
  onChangeDate: (isoDate: string) => void;
  availableDates: string[];
  report: DailyReportData;
  onOpenPaydayModal: () => void;
  onNotify: (
    title: string,
    message: string,
    variant?: ToastMessage['variant']
  ) => void;
}

export const ReportView: React.FC<ReportViewProps> = ({
  selectedDate,
  onChangeDate,
  availableDates,
  report,
  onOpenPaydayModal,
  onNotify,
}) => {
  const today = getLocalIsoDate();
  const [pdfError, setPdfError] = useState<string | null>(null);

  const handleDownloadPdf = () => {
    setPdfError(null);
    try {
      downloadDailyReportPdf(report);
      onNotify(
        'PDF Report Downloaded',
        `Saved CampusPulse-Report-${report.date}.pdf`,
        'info'
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not generate PDF file in this browser.';
      setPdfError(`PDF export failed: ${msg}`);
      onNotify('PDF Generation Failed', msg, 'warning');
    }
  };

  const handleDownloadCsv = () => {
    try {
      exportDailyReportCsv(report);
      onNotify(
        'CSV Report Downloaded',
        `Saved CampusPulse-Report-${report.date}.csv`,
        'info'
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not export CSV file.';
      onNotify('CSV Export Failed', msg, 'warning');
    }
  };

  const isCritical = report.smartAdvice.statusLevel === 'critical';
  const isCaution = report.smartAdvice.statusLevel === 'caution';

  return (
    <div className="space-y-5">
      {/* Screen Header & Direct Download Actions */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Daily Report &amp; Payday Runway
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {report.formattedDate} · Direct PDF generation &amp; payday audit
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex items-center">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="date"
                value={selectedDate}
                max={today}
                onChange={(e) => {
                  if (e.target.value) onChangeDate(e.target.value);
                }}
                aria-label="Select report date"
                className="min-h-[44px] pl-9 pr-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 bg-[#F4F6F8] text-slate-800 focus:outline-none focus:border-[#00B875]"
              />
            </div>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#00B875] text-white text-xs sm:text-sm font-bold hover:bg-[#00A166] active:scale-[0.98] transition-all flex items-center gap-2 whitespace-nowrap shrink-0 shadow-xs"
            >
              <FileDown className="w-4 h-4" />
              <span>Download PDF Report</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCsv}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-bold hover:bg-slate-800 active:scale-[0.98] transition-all flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Download CSV</span>
            </button>
          </div>
        </div>

        {pdfError && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 px-4 py-3 text-xs font-semibold flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{pdfError}</span>
          </div>
        )}

        {/* Quick Date Chips */}
        {availableDates.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
              Jump to day:
            </span>
            {availableDates.slice(0, 6).map((dt) => {
              const active = dt === selectedDate;
              return (
                <button
                  key={dt}
                  type="button"
                  onClick={() => onChangeDate(dt)}
                  className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-emerald-50 text-[#008F5B] border border-emerald-200'
                      : 'bg-[#F4F6F8] text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {dt === today ? 'Today' : dt}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Top 3 Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Inflow</span>
            <TrendingUp className="w-4 h-4 text-[#00B875]" />
          </div>
          <p className="text-2xl font-extrabold text-[#008F5B] tabular-nums mt-2">
            +{formatNaira(report.totalInflow)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Credits on {report.date}</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/80">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Outflow</span>
            <TrendingDown className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-extrabold text-rose-600 tabular-nums mt-2">
            -{formatNaira(report.totalOutflow)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {report.transactionsForDate.filter((t) => t.type === 'debit').length}{' '}
            debit transactions
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200/80">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Remaining Wallet Balance</span>
            <Wallet className="w-4 h-4 text-slate-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 tabular-nums mt-2">
            {formatNaira(report.remainingBalance)}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Next Payday: {formatNaira(report.expectedPaydayAmount)}
          </p>
        </div>
      </div>

      {/* Payday Runway Check + Smart Cost-Cutting Review */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section
          aria-label="Payday Runway Check"
          className={`lg:col-span-5 rounded-3xl p-6 border flex flex-col justify-between ${
            report.burnRate === 0
              ? 'bg-white border-slate-200/80 text-slate-900'
              : report.brokeBeforePayday || isCritical
              ? 'bg-rose-50 border-rose-200 text-rose-950'
              : isCaution
              ? 'bg-amber-50 border-amber-200 text-amber-950'
              : 'bg-emerald-50 border-emerald-200 text-emerald-950'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    report.burnRate === 0
                      ? 'bg-slate-100 text-slate-700'
                      : report.brokeBeforePayday || isCritical
                      ? 'bg-rose-100 text-rose-600'
                      : isCaution
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-emerald-100 text-[#008F5B]'
                  }`}
                >
                  {report.brokeBeforePayday || isCritical || isCaution ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : (
                    <ShieldCheck className="w-5 h-5" />
                  )}
                </div>
                <span className="text-xs font-bold uppercase tracking-wide opacity-80">
                  Payday Runway Check
                </span>
              </div>

              <button
                type="button"
                onClick={onOpenPaydayModal}
                className="text-xs font-bold underline opacity-80 hover:opacity-100"
              >
                Edit Payday
              </button>
            </div>

            {report.burnRate > 0 && report.projectedBrokeDate ? (
              <>
                <h2 className="text-xl sm:text-2xl font-extrabold leading-snug tabular-nums">
                  {report.brokeBeforePayday ? (
                    <>
                      At today&apos;s pace, you&apos;ll hit ₦0 on{' '}
                      {report.projectedBrokeDate} —{' '}
                      {report.daysShortfallBeforePayday}{' '}
                      {report.daysShortfallBeforePayday === 1 ? 'day' : 'days'}{' '}
                      before your {report.formattedPaydayDate} payday
                    </>
                  ) : (
                    <>
                      On Track! Your balance lasts past your{' '}
                      {report.formattedPaydayDate} payday
                    </>
                  )}
                </h2>

                <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-black/10 text-xs tabular-nums">
                  <div>
                    <span className="opacity-70 block">Days to Payday</span>
                    <span className="font-extrabold text-sm">
                      {report.daysUntilPayday} days
                    </span>
                  </div>
                  <div>
                    <span className="opacity-70 block">Daily Safe Cap</span>
                    <span className="font-extrabold text-sm">
                      {formatNaira(report.dailySafeCap)}
                    </span>
                  </div>
                  <div>
                    <span className="opacity-70 block">Spend Today</span>
                    <span className="font-extrabold text-sm">
                      {formatNaira(report.totalOutflow)}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Zero Spend Logged on This Date
                </h2>
                <p className="text-sm text-slate-600 mt-2 tabular-nums">
                  You have {report.daysUntilPayday} days until{' '}
                  {report.formattedPaydayDate} with a safe daily cap of{' '}
                  <strong>{formatNaira(report.dailySafeCap)}/day</strong>.
                </p>
              </>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-black/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Target className="w-5 h-5 shrink-0 opacity-80" />
              <div>
                <span className="text-xs font-semibold block opacity-80">
                  Target Daily Cap Until Payday
                </span>
                <span className="text-xs opacity-70 tabular-nums">
                  Balance ÷ {Math.max(1, report.daysUntilPayday)} days
                </span>
              </div>
            </div>
            <span className="text-xl font-extrabold tabular-nums">
              {formatNaira(report.dailySafeCap)}
            </span>
          </div>
        </section>

        <section
          aria-label="Smart Cost-Cutting Review"
          className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/80 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#00B875] flex items-center justify-center">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Smart Cost-Cutting Review
                </h2>
                <p className="text-xs text-slate-500">
                  Actionable advice to make your balance last until{' '}
                  {report.formattedPaydayDate}
                </p>
              </div>
            </div>

            <div className="mt-4 p-4 rounded-2xl bg-[#F4F6F8] space-y-2">
              <p className="text-sm font-bold text-slate-900">
                {report.smartAdvice.headline}
              </p>
              <p className="text-sm text-slate-700 leading-relaxed tabular-nums">
                {report.smartAdvice.recommendation}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-slate-100">
            <div>
              <span className="text-xs text-slate-500 block">Top Category</span>
              <span className="text-sm sm:text-base font-bold text-slate-900 mt-0.5 block">
                {report.smartAdvice.topCategory ?? 'None'}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">
                Recommended Cut
              </span>
              <span className="text-sm sm:text-base font-bold text-[#008F5B] tabular-nums mt-0.5 block">
                {report.smartAdvice.estimatedSavingsText}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">
                Next Payday Date
              </span>
              <span className="text-sm sm:text-base font-bold text-slate-900 tabular-nums mt-0.5 flex items-center gap-1">
                <CalendarClock className="w-3.5 h-3.5 text-[#00B875]" />
                <span>{report.formattedPaydayDate}</span>
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Category Breakdown Chart + Table */}
      <section
        aria-label="Category Spending Breakdown"
        className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Category Breakdown
            </h2>
            <p className="text-xs text-slate-500">
              Share of daily outflow across Transport, Food, Data, Airtime, Bills, Academics, and Other
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600 tabular-nums">
            Total Outflow: {formatNaira(report.totalOutflow)}
          </span>
        </div>

        {report.totalOutflow === 0 ? (
          <div className="py-10 text-center space-y-2 bg-[#F4F6F8] rounded-2xl">
            <FileSpreadsheet className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">
              No spending recorded on {report.formattedDate}
            </p>
            <p className="text-xs text-slate-500">
              Select another date or make a payment in Services to view charts.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={report.categoryBreakdown}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#E2E8F0"
                  />
                  <XAxis
                    type="number"
                    tickFormatter={(v) => `₦${Number(v).toLocaleString()}`}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={84}
                    tick={{ fontSize: 12, fontWeight: 600, fill: '#0F172A' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [formatNaira(Number(value)), 'Spent']}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="amount" radius={[0, 8, 8, 0]} barSize={22}>
                    {report.categoryBreakdown.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="lg:col-span-5 divide-y divide-slate-100">
              {report.categoryBreakdown.map((cat) => (
                <div
                  key={cat.category}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIcon category={cat.category} size="sm" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {cat.category}
                      </p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {cat.count} {cat.count === 1 ? 'item' : 'items'} ·{' '}
                        {cat.percentage}% of spend
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {formatNaira(cat.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Itemized Daily Transactions */}
      {report.transactionsForDate.length > 0 && (
        <section
          aria-label="Daily Itemized Transactions"
          className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80"
        >
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Itemized Ledger ({report.formattedDate})
          </h2>
          <div className="divide-y divide-slate-100">
            {report.transactionsForDate.map((tx) => (
              <div
                key={tx.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {tx.description}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {tx.category} · {tx.status} · Ref: {tx.referenceId}
                  </p>
                </div>
                <span
                  className={`text-sm font-bold tabular-nums whitespace-nowrap ${
                    tx.type === 'credit' ? 'text-[#008F5B]' : 'text-rose-600'
                  }`}
                >
                  {formatNairaSigned(tx.amount, tx.type)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
