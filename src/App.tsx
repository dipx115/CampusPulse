import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Clock,
  Grid2x2,
  Home,
  Plus,
  Shield,
  Wallet,
} from 'lucide-react';
import { HistoryView } from './components/HistoryView';
import { HomeView } from './components/HomeView';
import { PaydayModal } from './components/PaydayModal';
import { PinModal } from './components/PinModal';
import { ReceiptModal } from './components/ReceiptModal';
import { ReportView } from './components/ReportView';
import { ServicesView } from './components/ServicesView';
import { ToastContainer } from './components/ToastContainer';
import { TopUpModal } from './components/TopUpModal';
import type {
  AppTab,
  Category,
  PaydayConfig,
  PendingPayment,
  ServiceTab,
  ToastMessage,
  Transaction,
} from './types/finance';
import {
  DEFAULT_BALANCE,
  DEFAULT_WEEKLY_BUDGET,
  computeDailyReport,
  formatNaira,
  generateReferenceId,
  getDefaultPaydayConfig,
  getDemoStudentWeek,
  getLocalIsoDate,
} from './utils/finance';

const STORAGE_KEYS = {
  balance: 'campuspulse_balance_v3',
  weeklyBudget: 'campuspulse_weekly_budget_v3',
  payday: 'campuspulse_payday_v3',
  transactions: 'campuspulse_transactions_v3',
  hideBalance: 'campuspulse_hide_balance_v3',
};

function readStorageNumber(key: string, fallback: number): number {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function readStorageBoolean(key: string, fallback: boolean): boolean {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === 'true';
  } catch {
    return fallback;
  }
}

function readStoragePayday(): PaydayConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.payday);
    if (!raw) return getDefaultPaydayConfig();
    const parsed = JSON.parse(raw) as Partial<PaydayConfig>;
    if (parsed.nextPaydayDate && typeof parsed.expectedAmount === 'number') {
      return {
        nextPaydayDate: parsed.nextPaydayDate,
        expectedAmount: parsed.expectedAmount,
        label: parsed.label || 'Monthly Allowance / Payday',
      };
    }
    return getDefaultPaydayConfig();
  } catch {
    return getDefaultPaydayConfig();
  }
}

function readStorageTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.transactions);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [serviceTab, setServiceTab] = useState<ServiceTab>('transfer');

  const [balance, setBalance] = useState<number>(() =>
    readStorageNumber(STORAGE_KEYS.balance, DEFAULT_BALANCE)
  );
  const [weeklyBudget, setWeeklyBudget] = useState<number>(() =>
    readStorageNumber(STORAGE_KEYS.weeklyBudget, DEFAULT_WEEKLY_BUDGET)
  );
  const [payday, setPayday] = useState<PaydayConfig>(() => readStoragePayday());
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    readStorageTransactions()
  );
  const [hideBalance, setHideBalance] = useState<boolean>(() =>
    readStorageBoolean(STORAGE_KEYS.hideBalance, false)
  );

  const [reportDate, setReportDate] = useState<string>(() => getLocalIsoDate());
  const [modalMode, setModalMode] = useState<'topup' | 'budget' | null>(null);
  const [showPaydayModal, setShowPaydayModal] = useState(false);
  const [pendingPayment, setPendingPayment] = useState<PendingPayment | null>(
    null
  );
  const [activeReceipt, setActiveReceipt] = useState<{
    tx: Transaction;
    allowEdit: boolean;
  } | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.balance, String(balance));
    } catch {
      // ignore
    }
  }, [balance]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.weeklyBudget, String(weeklyBudget));
    } catch {
      // ignore
    }
  }, [weeklyBudget]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.payday, JSON.stringify(payday));
    } catch {
      // ignore
    }
  }, [payday]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.transactions,
        JSON.stringify(transactions)
      );
    } catch {
      // ignore
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.hideBalance, String(hideBalance));
    } catch {
      // ignore
    }
  }, [hideBalance]);

  const addToast = useCallback(
    (
      title: string,
      message: string,
      variant: ToastMessage['variant'] = 'info'
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [{ id, title, message, variant }, ...prev].slice(0, 3));
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const sortedTransactions = useMemo(
    () =>
      [...transactions].sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ),
    [transactions]
  );

  const todayReport = useMemo(
    () =>
      computeDailyReport(
        sortedTransactions,
        balance,
        weeklyBudget,
        getLocalIsoDate(),
        payday
      ),
    [sortedTransactions, balance, weeklyBudget, payday]
  );

  const selectedDailyReport = useMemo(
    () =>
      computeDailyReport(
        sortedTransactions,
        balance,
        weeklyBudget,
        reportDate,
        payday
      ),
    [sortedTransactions, balance, weeklyBudget, reportDate, payday]
  );

  const availableDates = useMemo(() => {
    const today = getLocalIsoDate();
    const dates = new Set<string>([today]);
    sortedTransactions.forEach((t) => dates.add(t.date));
    return Array.from(dates).sort((a, b) => b.localeCompare(a));
  }, [sortedTransactions]);

  const recordTransaction = useCallback(
    (
      txInput: Omit<Transaction, 'id' | 'referenceId' | 'timestamp' | 'status'>,
      showReceiptModal = false
    ): Transaction => {
      const now = new Date();
      const [y, m, d] = txInput.date.split('-').map(Number);
      const isToday = txInput.date === getLocalIsoDate(now);
      const timestamp = isToday
        ? now.toISOString()
        : new Date(y, m - 1, d, 12, 0, 0).toISOString();

      const newTx: Transaction = {
        ...txInput,
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        referenceId: generateReferenceId(),
        timestamp,
        status: 'Success',
      };

      const cashback = txInput.meta?.cashback ?? 0;

      setTransactions((prev) => [newTx, ...prev]);
      setBalance((prev) => {
        const base =
          newTx.type === 'credit'
            ? prev + newTx.amount
            : Math.max(0, prev - newTx.amount);
        return base + cashback;
      });

      if (newTx.type === 'debit') {
        addToast(
          `Debit Alert: ${formatNaira(newTx.amount)} (${newTx.category})`,
          `${newTx.description}${
            cashback > 0 ? ` · +${formatNaira(cashback)} cashback credited!` : ''
          }`,
          'debit'
        );
      } else {
        addToast(
          `Credit Alert: +${formatNaira(newTx.amount)} received`,
          `${newTx.description} added to your available balance.`,
          'credit'
        );
      }

      if (showReceiptModal) {
        setActiveReceipt({ tx: newTx, allowEdit: false });
      }

      return newTx;
    },
    [addToast]
  );

  const handleConfirmPinPayment = useCallback(() => {
    if (!pendingPayment) return;
    recordTransaction(
      {
        amount: pendingPayment.amount,
        type: 'debit',
        category: pendingPayment.category,
        description: pendingPayment.description,
        date: getLocalIsoDate(),
        source: pendingPayment.source,
        meta: pendingPayment.meta,
      },
      true
    );
    setPendingPayment(null);
  }, [pendingPayment, recordTransaction]);

  const handleImportTransactions = useCallback(
    (
      inputs: Omit<Transaction, 'id' | 'referenceId' | 'timestamp' | 'status'>[]
    ) => {
      const now = Date.now();
      const newTxs: Transaction[] = inputs.map((item, idx) => {
        const [y, m, d] = item.date.split('-').map(Number);
        const ts = new Date(y, m - 1, d, 12, idx, 0).toISOString();
        return {
          ...item,
          id: `csv-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          referenceId: generateReferenceId(),
          timestamp: ts,
          status: 'Success',
        };
      });

      const netDelta = newTxs.reduce(
        (sum, t) => (t.type === 'credit' ? sum + t.amount : sum - t.amount),
        0
      );

      setTransactions((prev) => [...newTxs, ...prev]);
      setBalance((prev) => Math.max(0, prev + netDelta));

      addToast(
        `Imported ${newTxs.length} Transactions`,
        'Your ledger, daily cap, and wallet balance have been updated.',
        'info'
      );
      setActiveTab('home');
    },
    [addToast]
  );

  const handleTopUp = useCallback(
    (amount: number, sourceNote: string) => {
      recordTransaction({
        amount,
        type: 'credit',
        category: 'Other',
        description: sourceNote,
        date: getLocalIsoDate(),
        source: 'topup',
      });
    },
    [recordTransaction]
  );

  const handleUpdateBudget = useCallback(
    (newBudget: number) => {
      setWeeklyBudget(newBudget);
      addToast(
        'Weekly Budget Updated',
        `New weekly spending limit set to ${formatNaira(newBudget)}.`,
        'info'
      );
    },
    [addToast]
  );

  const handleSavePayday = useCallback(
    (nextConfig: PaydayConfig) => {
      setPayday(nextConfig);
      addToast(
        'Next Payday Updated',
        `Updated payday to ${nextConfig.nextPaydayDate} (${formatNaira(
          nextConfig.expectedAmount
        )}). Daily safe cap recalculated.`,
        'info'
      );
    },
    [addToast]
  );

  const handleRecategorize = useCallback(
    (id: string, newCategory: Category) => {
      setTransactions((prev) =>
        prev.map((tx) => (tx.id === id ? { ...tx, category: newCategory } : tx))
      );
      setActiveReceipt((prev) =>
        prev && prev.tx.id === id
          ? { ...prev, tx: { ...prev.tx, category: newCategory } }
          : prev
      );
      addToast(
        'Category Updated',
        `Transaction moved to ${newCategory}. Reports and PDF export updated.`,
        'info'
      );
    },
    [addToast]
  );

  const handleDeleteTransaction = useCallback(
    (id: string) => {
      const target = transactions.find((t) => t.id === id);
      if (!target) return;

      setTransactions((prev) => prev.filter((t) => t.id !== id));
      setBalance((prev) =>
        target.type === 'debit'
          ? prev + target.amount - (target.meta?.cashback ?? 0)
          : Math.max(0, prev - target.amount)
      );

      addToast(
        'Transaction Deleted',
        `Removed "${target.description}" (${formatNaira(target.amount)}).`,
        'warning'
      );
    },
    [transactions, addToast]
  );

  const handleLoadDemoWeek = useCallback(() => {
    const demo = getDemoStudentWeek();
    setBalance(demo.balance);
    setWeeklyBudget(demo.weeklyBudget);
    setPayday(demo.payday);
    setTransactions(demo.transactions);
    setReportDate(getLocalIsoDate());
    addToast(
      'Demo Student Week Loaded',
      'Loaded 12 realistic campus transactions, Payday Cap alerts, and PDF report data.',
      'info'
    );
  }, [addToast]);

  const handleResetApp = useCallback(() => {
    setBalance(DEFAULT_BALANCE);
    setWeeklyBudget(DEFAULT_WEEKLY_BUDGET);
    setPayday(getDefaultPaydayConfig());
    setTransactions([]);
    setReportDate(getLocalIsoDate());
    addToast(
      'Wallet Reset',
      `Restored ${formatNaira(DEFAULT_BALANCE)} balance and cleared ledger.`,
      'info'
    );
  }, [addToast]);

  const navItems: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    {
      id: 'services',
      label: 'Services',
      icon: <Grid2x2 className="w-5 h-5" />,
    },
    {
      id: 'report',
      label: 'Report',
      icon: <BarChart3 className="w-5 h-5" />,
    },
    {
      id: 'history',
      label: 'History',
      icon: <Clock className="w-5 h-5" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-slate-900 flex flex-col lg:flex-row">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Desktop Left Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/80 p-5 justify-between">
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2.5 px-2">
              <div className="w-9 h-9 rounded-2xl bg-[#00B875] text-white flex items-center justify-center font-extrabold text-base shadow-xs">
                ₦
              </div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
                CampusPulse
              </span>
            </div>
            <div className="mt-2.5 px-2 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <Shield className="w-3.5 h-3.5 text-[#00B875]" />
              <span>Demo Mode • Virtual Funds</span>
            </div>
          </div>

          <nav aria-label="Primary navigation" className="space-y-1.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-2xl text-sm font-semibold flex items-center gap-3 transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-emerald-50 text-[#008F5B]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="rounded-2xl bg-[#F4F6F8] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Wallet Balance</span>
            <Wallet className="w-4 h-4 text-[#00B875]" />
          </div>
          <p className="text-xl font-extrabold text-slate-900 tabular-nums">
            {hideBalance ? '₦ ••••••' : formatNaira(balance)}
          </p>
          <button
            type="button"
            onClick={() => setModalMode('topup')}
            className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#00B875] text-white text-xs font-bold hover:bg-[#00A166] transition-colors flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Money
          </button>
        </div>
      </aside>

      {/* Main Content Container */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Mobile Non-Sticky Top Bar */}
        <header className="no-print lg:hidden bg-white border-b border-slate-200/80 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#00B875] text-white flex items-center justify-center font-extrabold text-sm shrink-0">
              ₦
            </div>
            <div className="min-w-0">
              <span className="text-base font-extrabold tracking-tight text-slate-900 block leading-none">
                CampusPulse
              </span>
              <span className="text-[10px] font-medium text-slate-500 block mt-0.5 truncate">
                Demo Mode • Virtual Funds
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setModalMode('topup')}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-emerald-50 text-[#008F5B] text-xs font-bold hover:bg-emerald-100 transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Money</span>
          </button>
        </header>

        {/* Scrollable Screen Body */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-24 lg:pb-8">
          {activeTab === 'home' && (
            <HomeView
              balance={balance}
              hideBalance={hideBalance}
              onToggleHideBalance={() => setHideBalance((v) => !v)}
              onOpenTopUp={() => setModalMode('topup')}
              onOpenPaydayModal={() => setShowPaydayModal(true)}
              report={todayReport}
              transactions={sortedTransactions}
              onOpenService={(tab) => {
                setServiceTab(tab);
                setActiveTab('services');
              }}
              onOpenReport={() => {
                setReportDate(getLocalIsoDate());
                setActiveTab('report');
              }}
              onOpenHistory={() => setActiveTab('history')}
              onSelectTransaction={(tx) =>
                setActiveReceipt({ tx, allowEdit: true })
              }
              onLoadDemoWeek={handleLoadDemoWeek}
              onResetApp={handleResetApp}
            />
          )}

          {activeTab === 'services' && (
            <ServicesView
              balance={balance}
              activeTab={serviceTab}
              onChangeTab={setServiceTab}
              onInitiatePayment={(payment) => setPendingPayment(payment)}
              onRecordDirectTransaction={(tx) => recordTransaction(tx, true)}
              onImportTransactions={handleImportTransactions}
            />
          )}

          {activeTab === 'report' && (
            <ReportView
              selectedDate={reportDate}
              onChangeDate={setReportDate}
              availableDates={availableDates}
              report={selectedDailyReport}
              onOpenPaydayModal={() => setShowPaydayModal(true)}
              onNotify={(title, msg, variant = 'info') =>
                addToast(title, msg, variant)
              }
            />
          )}

          {activeTab === 'history' && (
            <HistoryView
              transactions={sortedTransactions}
              onSelectTransaction={(tx) =>
                setActiveReceipt({ tx, allowEdit: true })
              }
            />
          )}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90"
      >
        <div className="grid grid-cols-4 items-center h-16 max-w-lg mx-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors ${
                  active
                    ? 'text-[#00B875]'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.icon}
                <span className="text-[11px] font-semibold tracking-tight leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      {modalMode && (
        <TopUpModal
          mode={modalMode}
          currentBalance={balance}
          currentWeeklyBudget={weeklyBudget}
          onClose={() => setModalMode(null)}
          onTopUp={handleTopUp}
          onUpdateBudget={handleUpdateBudget}
        />
      )}

      {showPaydayModal && (
        <PaydayModal
          currentPayday={payday}
          onClose={() => setShowPaydayModal(false)}
          onSave={handleSavePayday}
        />
      )}

      {pendingPayment && (
        <PinModal
          payment={pendingPayment}
          onCancel={() => setPendingPayment(null)}
          onConfirm={handleConfirmPinPayment}
        />
      )}

      {activeReceipt && (
        <ReceiptModal
          transaction={activeReceipt.tx}
          allowEdit={activeReceipt.allowEdit}
          onClose={() => setActiveReceipt(null)}
          onRecategorize={handleRecategorize}
          onDelete={handleDeleteTransaction}
          onShareFeedback={(title, msg) => addToast(title, msg, 'info')}
        />
      )}
    </div>
  );
}
