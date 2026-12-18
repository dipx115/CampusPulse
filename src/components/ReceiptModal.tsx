import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import type { Category, Transaction } from '../types/finance';
import {
  CATEGORIES,
  downloadTransactionReceiptFile,
  formatNaira,
  formatNairaSigned,
} from '../utils/finance';

interface ReceiptModalProps {
  transaction: Transaction;
  allowEdit?: boolean;
  onClose: () => void;
  onRecategorize?: (id: string, category: Category) => void;
  onDelete?: (id: string) => void;
  onShareFeedback?: (title: string, message: string) => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  transaction,
  allowEdit = false,
  onClose,
  onRecategorize,
  onDelete,
  onShareFeedback,
}) => {
  const [copiedToken, setCopiedToken] = useState(false);

  const formattedTime = new Date(transaction.timestamp).toLocaleString(
    'en-NG',
    {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }
  );

  const handleCopyToken = async (token: string) => {
    try {
      await navigator.clipboard.writeText(token);
      setCopiedToken(true);
      onShareFeedback?.('Token Copied', `Meter token ${token} copied to clipboard.`);
      window.setTimeout(() => setCopiedToken(false), 2000);
    } catch {
      onShareFeedback?.('Meter Token', token);
    }
  };

  const handleShare = async () => {
    const shareText = `CampusPulse Receipt (${transaction.status})\nRef: ${
      transaction.referenceId
    }\nAmount: ${formatNaira(transaction.amount)}\nDescription: ${
      transaction.description
    }${
      transaction.meta?.meterToken
        ? `\nMeter Token: ${transaction.meta.meterToken}`
        : ''
    }\nDate: ${formattedTime}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `CampusPulse Receipt ${transaction.referenceId}`,
          text: shareText,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      onShareFeedback?.(
        'Receipt Copied',
        `Receipt ${transaction.referenceId} copied to share.`
      );
    } catch {
      downloadTransactionReceiptFile(transaction);
    }
  };

  const handleDownload = () => {
    try {
      downloadTransactionReceiptFile(transaction);
      onShareFeedback?.(
        'PDF Receipt Downloaded',
        `Saved CampusPulse-Receipt-${transaction.referenceId}.pdf`
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to generate receipt PDF.';
      onShareFeedback?.('PDF Receipt Failed', msg);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
            Transaction Receipt
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] -mr-2 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close receipt"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Hero */}
        <div className="text-center py-3 border-b border-dashed border-slate-200">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#00B875] flex items-center justify-center mx-auto mb-2.5">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <p
            id="receipt-modal-title"
            className="text-xs font-bold text-[#008F5B] uppercase tracking-wider"
          >
            {transaction.status} · Virtual Funds
          </p>
          <p
            className={`text-3xl font-extrabold tabular-nums mt-1 ${
              transaction.type === 'credit'
                ? 'text-[#008F5B]'
                : 'text-slate-900'
            }`}
          >
            {formatNairaSigned(transaction.amount, transaction.type)}
          </p>
          <p className="text-sm font-semibold text-slate-700 mt-1">
            {transaction.description}
          </p>
        </div>

        {/* Meter Token Highlight (if Electricity Bill) */}
        {transaction.meta?.meterToken && (
          <div className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-[#008F5B] block">
                Prepaid Meter Token
              </span>
              <span className="text-base font-extrabold font-mono text-slate-900 tracking-wider">
                {transaction.meta.meterToken}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopyToken(transaction.meta!.meterToken!)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white text-[#008F5B] text-xs font-bold border border-emerald-200 hover:bg-emerald-100 flex items-center gap-1.5 shrink-0"
            >
              {copiedToken ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
        )}

        {/* Metadata Table */}
        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Reference ID</dt>
            <dd className="font-mono font-semibold text-slate-900">
              {transaction.referenceId}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Date &amp; Time</dt>
            <dd className="font-medium text-slate-800 text-right">
              {formattedTime}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500">Category</dt>
            <dd className="font-semibold text-slate-900">
              {allowEdit && onRecategorize ? (
                <select
                  value={transaction.category}
                  onChange={(e) =>
                    onRecategorize(transaction.id, e.target.value as Category)
                  }
                  aria-label="Recategorize transaction"
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 bg-[#F4F6F8] text-slate-800 focus:outline-none focus:border-[#00B875]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              ) : (
                transaction.category
              )}
            </dd>
          </div>

          {transaction.meta?.network && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Network</dt>
              <dd className="font-semibold text-slate-900">
                {transaction.meta.network}
              </dd>
            </div>
          )}
          {transaction.meta?.phone && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Phone Number</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {transaction.meta.phone}
              </dd>
            </div>
          )}
          {transaction.meta?.planName && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Bundle Plan</dt>
              <dd className="font-semibold text-slate-900">
                {transaction.meta.planName}
              </dd>
            </div>
          )}
          {transaction.meta?.cashback && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Demo Cashback</dt>
              <dd className="font-bold text-[#008F5B]">
                +{formatNaira(transaction.meta.cashback)}
              </dd>
            </div>
          )}
          {transaction.meta?.bankName && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Bank</dt>
              <dd className="font-semibold text-slate-900">
                {transaction.meta.bankName}
              </dd>
            </div>
          )}
          {transaction.meta?.accountNumber && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Account Number</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {transaction.meta.accountNumber}
              </dd>
            </div>
          )}
          {transaction.meta?.accountName && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Account Name</dt>
              <dd className="font-semibold text-slate-900 text-right">
                {transaction.meta.accountName}
              </dd>
            </div>
          )}
          {transaction.meta?.disco && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Disco / Meter</dt>
              <dd className="font-semibold text-slate-900">
                {transaction.meta.disco} ({transaction.meta.meterType ?? 'Prepaid'})
              </dd>
            </div>
          )}
          {transaction.meta?.meterNumber && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Meter Number</dt>
              <dd className="font-mono font-semibold text-slate-900">
                {transaction.meta.meterNumber}
              </dd>
            </div>
          )}
        </dl>

        {/* Actions */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#00B875] text-white text-xs sm:text-sm font-bold hover:bg-[#00A166] flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download Receipt</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-slate-900 text-white text-xs sm:text-sm font-bold hover:bg-slate-800 flex items-center justify-center gap-2 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Receipt</span>
          </button>
        </div>

        {allowEdit && onDelete && (
          <button
            type="button"
            onClick={() => {
              onDelete(transaction.id);
              onClose();
            }}
            className="mt-3 w-full min-h-[44px] px-4 py-2 rounded-2xl border border-rose-200 text-rose-600 text-xs font-bold hover:bg-rose-50 flex items-center justify-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete Transaction &amp; Refund Balance</span>
          </button>
        )}
      </div>
    </div>
  );
};
