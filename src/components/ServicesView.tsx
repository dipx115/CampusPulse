import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  PhoneCall,
  Sparkles,
  Upload,
  Utensils,
  Wifi,
  Zap,
} from 'lucide-react';
import type {
  Category,
  DiscoProvider,
  PendingPayment,
  ServiceTab,
  TelecomNetwork,
  Transaction,
} from '../types/finance';
import {
  CATEGORIES,
  CsvImportCandidate,
  DATA_PLANS,
  DISCO_PROVIDERS,
  DataPlan,
  NIGERIAN_BANKS,
  SAMPLE_SMS_ALERTS,
  STUDENT_QUICK_PRESETS,
  TELECOM_NETWORKS,
  detectNetworkFromPhone,
  formatNaira,
  generateMeterToken,
  getLocalIsoDate,
  getSampleCsvText,
  lookupSimulatedAccountName,
  parseCsvTransactions,
  parseNigerianBankSms,
} from '../utils/finance';

interface ServicesViewProps {
  balance: number;
  activeTab: ServiceTab;
  onChangeTab: (tab: ServiceTab) => void;
  onInitiatePayment: (payment: PendingPayment) => void;
  onRecordDirectTransaction: (
    tx: Omit<Transaction, 'id' | 'referenceId' | 'timestamp' | 'status'>
  ) => void;
  onImportTransactions: (
    txs: Omit<Transaction, 'id' | 'referenceId' | 'timestamp' | 'status'>[]
  ) => void;
}

const SERVICE_TABS: {
  id: ServiceTab;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: 'airtime', label: 'Airtime', icon: <PhoneCall className="w-4 h-4" /> },
  { id: 'data', label: 'Data', icon: <Wifi className="w-4 h-4" /> },
  { id: 'transfer', label: 'To Bank', icon: <Building2 className="w-4 h-4" /> },
  { id: 'bills', label: 'Electricity', icon: <Zap className="w-4 h-4" /> },
  { id: 'quickpay', label: 'Food & Ride', icon: <Utensils className="w-4 h-4" /> },
  { id: 'import', label: 'SMS / CSV', icon: <FileSpreadsheet className="w-4 h-4" /> },
];

const AIRTIME_AMOUNTS = [100, 200, 500, 1000, 2000, 5000];
const BILL_AMOUNTS = [1000, 2000, 5000, 10000];
const TRANSFER_CATEGORIES: Category[] = [
  'Food',
  'Transport',
  'Academics',
  'Rent',
  'Other',
];

export const ServicesView: React.FC<ServicesViewProps> = ({
  balance,
  activeTab,
  onChangeTab,
  onInitiatePayment,
  onRecordDirectTransaction,
  onImportTransactions,
}) => {
  // 1. Airtime state
  const [airtimeNetwork, setAirtimeNetwork] = useState<TelecomNetwork>('MTN');
  const [airtimePhone, setAirtimePhone] = useState('08034567890');
  const [airtimeAmount, setAirtimeAmount] = useState('1000');
  const [airtimeError, setAirtimeError] = useState('');

  // 2. Data state
  const [dataNetwork, setDataNetwork] = useState<TelecomNetwork>('MTN');
  const [dataPhone, setDataPhone] = useState('08034567890');
  const [dataTier, setDataTier] = useState<DataPlan['tier']>('Weekly');
  const [selectedPlan, setSelectedPlan] = useState<DataPlan>(DATA_PLANS[4]);
  const [dataError, setDataError] = useState('');

  // 3. Bank Transfer state
  const [bankName, setBankName] = useState<string>('OPay');
  const [accountNumber, setAccountNumber] = useState('');
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [resolvedName, setResolvedName] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferRemark, setTransferRemark] = useState('');
  const [transferCategory, setTransferCategory] = useState<Category>('Food');
  const [transferError, setTransferError] = useState('');

  // 4. Electricity / Bills state
  const [disco, setDisco] = useState<DiscoProvider>('IKEDC');
  const [meterType, setMeterType] = useState<'Prepaid' | 'Postpaid'>('Prepaid');
  const [meterNumber, setMeterNumber] = useState('45029183746');
  const [billAmount, setBillAmount] = useState('2000');
  const [billError, setBillError] = useState('');

  // 5. Food & Transport Quick-Pay state
  const [quickMerchant, setQuickMerchant] = useState(
    STUDENT_QUICK_PRESETS[2].merchant
  );
  const [quickAmount, setQuickAmount] = useState(
    String(STUDENT_QUICK_PRESETS[2].amount)
  );
  const [quickCategory, setQuickCategory] = useState<Category>(
    STUDENT_QUICK_PRESETS[2].category
  );
  const [quickPayError, setQuickPayError] = useState('');

  // 6. SMS / CSV Import state
  const [importMode, setImportMode] = useState<'sms' | 'csv'>('sms');
  const [smsText, setSmsText] = useState('');
  const [smsCategoryOverride, setSmsCategoryOverride] =
    useState<Category | null>(null);
  const [csvText, setCsvText] = useState('');
  const [csvFileName, setCsvFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Auto-detect network when typing 11-digit phone
  const handleAirtimePhoneChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 11);
    setAirtimePhone(digits);
    setAirtimeError('');
    const detected = detectNetworkFromPhone(digits);
    if (detected) setAirtimeNetwork(detected);
  };

  const handleDataPhoneChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 11);
    setDataPhone(digits);
    setDataError('');
    const detected = detectNetworkFromPhone(digits);
    if (detected) setDataNetwork(detected);
  };

  // Simulated Account Name Lookup for 10-digit account numbers
  useEffect(() => {
    const digits = accountNumber.replace(/\D/g, '');
    if (digits.length !== 10) {
      setResolvedName('');
      setIsLookingUp(false);
      return;
    }

    setIsLookingUp(true);
    setResolvedName('');
    const timer = window.setTimeout(() => {
      setResolvedName(lookupSimulatedAccountName(digits, bankName));
      setIsLookingUp(false);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [accountNumber, bankName]);

  const filteredDataPlans = useMemo(
    () => DATA_PLANS.filter((p) => p.tier === dataTier),
    [dataTier]
  );

  const parsedSms = useMemo(() => parseNigerianBankSms(smsText), [smsText]);
  const effectiveSmsCategory: Category =
    smsCategoryOverride ?? parsedSms?.category ?? 'Other';

  const parsedCsvRows: CsvImportCandidate[] = useMemo(
    () => parseCsvTransactions(csvText),
    [csvText]
  );

  const checkBalanceValid = (amt: number, setErr: (m: string) => void) => {
    if (!Number.isFinite(amt) || amt <= 0) {
      setErr('Enter a valid amount greater than ₦0.');
      return false;
    }
    if (amt > balance) {
      setErr(
        `Insufficient virtual balance (${formatNaira(balance)} available). Top up on Home to continue.`
      );
      return false;
    }
    return true;
  };

  // Submit handlers
  const handleAirtimeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (airtimePhone.length !== 11) {
      setAirtimeError('Enter a valid 11-digit Nigerian phone number.');
      return;
    }
    const amt = parseFloat(airtimeAmount);
    if (!checkBalanceValid(amt, setAirtimeError)) return;

    const cashback = Math.round(amt * 0.02);
    onInitiatePayment({
      title: `${airtimeNetwork} Airtime Top-Up`,
      subtitle: airtimePhone,
      amount: amt,
      category: 'Airtime',
      description: `${airtimeNetwork} Airtime (${airtimePhone})`,
      source: 'airtime',
      meta: {
        network: airtimeNetwork,
        phone: airtimePhone,
        cashback: cashback > 0 ? cashback : undefined,
      },
    });
  };

  const handleDataSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (dataPhone.length !== 11) {
      setDataError('Enter a valid 11-digit Nigerian phone number.');
      return;
    }
    if (!checkBalanceValid(selectedPlan.price, setDataError)) return;

    onInitiatePayment({
      title: `${dataNetwork} Data Bundle`,
      subtitle: `${selectedPlan.label} · ${dataPhone}`,
      amount: selectedPlan.price,
      category: 'Data',
      description: `${dataNetwork} ${selectedPlan.label} (${dataPhone})`,
      source: 'data',
      meta: {
        network: dataNetwork,
        phone: dataPhone,
        planName: `${selectedPlan.label} (${selectedPlan.validity})`,
      },
    });
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (accountNumber.length !== 10) {
      setTransferError('Enter a valid 10-digit NUBAN account number.');
      return;
    }
    if (isLookingUp || !resolvedName) {
      setTransferError('Waiting for recipient account name lookup...');
      return;
    }
    const amt = parseFloat(transferAmount);
    if (!checkBalanceValid(amt, setTransferError)) return;

    const cleanRemark = transferRemark.trim();
    onInitiatePayment({
      title: `Transfer to ${bankName}`,
      subtitle: `${resolvedName} · ${accountNumber}`,
      amount: amt,
      category: transferCategory,
      description: cleanRemark
        ? `${cleanRemark} (${resolvedName.split(' ')[0]})`
        : `Transfer to ${resolvedName}`,
      source: 'transfer',
      meta: {
        bankName,
        accountNumber,
        accountName: resolvedName,
      },
    });
  };

  const handleBillsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedMeter = meterNumber.replace(/\D/g, '');
    if (cleanedMeter.length < 10) {
      setBillError('Enter a valid meter number (10–13 digits).');
      return;
    }
    const amt = parseFloat(billAmount);
    if (!checkBalanceValid(amt, setBillError)) return;

    const token = meterType === 'Prepaid' ? generateMeterToken() : undefined;
    onInitiatePayment({
      title: `${disco} Electricity (${meterType})`,
      subtitle: `Meter ${cleanedMeter}`,
      amount: amt,
      category: 'Bills',
      description: `${disco} ${meterType} Meter (${cleanedMeter})`,
      source: 'bills',
      meta: {
        disco,
        meterType,
        meterNumber: cleanedMeter,
        meterToken: token,
      },
    });
  };

  const handleQuickPaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(quickAmount);
    if (!checkBalanceValid(amt, setQuickPayError)) return;
    const merchant = quickMerchant.trim() || 'Campus Merchant';

    onInitiatePayment({
      title: 'Quick Merchant Pay',
      subtitle: `${merchant} · ${quickCategory}`,
      amount: amt,
      category: quickCategory,
      description: merchant,
      source: 'quickpay',
      meta: {
        merchantName: merchant,
      },
    });
  };

  const handleSmsConfirm = () => {
    if (!parsedSms) return;
    onRecordDirectTransaction({
      amount: parsedSms.amount,
      type: parsedSms.type,
      category: effectiveSmsCategory,
      description: parsedSms.description,
      date: getLocalIsoDate(),
      source: 'sms',
    });
    setSmsText('');
    setSmsCategoryOverride(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCsvText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleImportCsv = () => {
    if (parsedCsvRows.length === 0) return;
    onImportTransactions(
      parsedCsvRows.map((row) => ({
        ...row,
        source: 'csv',
      }))
    );
    setCsvText('');
    setCsvFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const airtimeAmtNum = parseFloat(airtimeAmount) || 0;
  const airtimeCashbackPreview = Math.round(airtimeAmtNum * 0.02);

  return (
    <div className="space-y-5">
      {/* Services Header & Horizontal Tab Strip */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Banking Services
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              Available Virtual Balance:{' '}
              <span className="font-bold text-[#008F5B]">
                {formatNaira(balance)}
              </span>
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            PIN-protected flows · Instant receipts
          </span>
        </div>

        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Banking services"
        >
          {SERVICE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeTab(tab.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#00B875] text-white shadow-xs'
                    : 'bg-[#F4F6F8] text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. AIRTIME TAB */}
      {activeTab === 'airtime' && (
        <form
          onSubmit={handleAirtimeSubmit}
          className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 space-y-5"
        >
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-3">
              Select Network
            </h2>
            <div className="grid grid-cols-4 gap-2.5">
              {TELECOM_NETWORKS.map((net) => {
                const selected = airtimeNetwork === net.id;
                return (
                  <button
                    key={net.id}
                    type="button"
                    onClick={() => setAirtimeNetwork(net.id)}
                    className={`min-h-[56px] p-2.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all ${
                      selected
                        ? `${net.accentBg} ${net.accentText} ${net.border} shadow-sm`
                        : 'bg-[#F4F6F8] border-transparent text-slate-700 hover:border-slate-200'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-extrabold">
                      {net.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="airtime-phone"
                className="block text-sm font-bold text-slate-900 mb-2"
              >
                Phone Number (11 digits)
              </label>
              <input
                id="airtime-phone"
                type="tel"
                inputMode="numeric"
                value={airtimePhone}
                onChange={(e) => handleAirtimePhoneChange(e.target.value)}
                placeholder="0803 456 7890"
                className="w-full px-4 py-3.5 text-base font-mono font-semibold rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875] focus:ring-2 focus:ring-[#00B875]/20"
              />
              <p className="text-xs text-slate-500 mt-1.5">
                Auto-detects MTN, Airtel, Glo, or 9mobile prefix.
              </p>
            </div>

            <div>
              <label
                htmlFor="airtime-amount"
                className="block text-sm font-bold text-slate-900 mb-2"
              >
                Amount (₦)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
                  ₦
                </span>
                <input
                  id="airtime-amount"
                  type="number"
                  min="50"
                  value={airtimeAmount}
                  onChange={(e) => {
                    setAirtimeAmount(e.target.value);
                    setAirtimeError('');
                  }}
                  placeholder="1000"
                  className="w-full pl-9 pr-4 py-3.5 text-lg font-bold tabular-nums rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875] focus:ring-2 focus:ring-[#00B875]/20"
                />
              </div>
              {airtimeCashbackPreview > 0 && (
                <p className="text-xs font-semibold text-[#008F5B] mt-1.5 flex items-center gap-1 tabular-nums">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    +{formatNaira(airtimeCashbackPreview)} demo cashback (2%)
                  </span>
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {AIRTIME_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => {
                  setAirtimeAmount(String(amt));
                  setAirtimeError('');
                }}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold tabular-nums transition-colors ${
                  Number(airtimeAmount) === amt
                    ? 'bg-emerald-50 text-[#008F5B] border border-emerald-200'
                    : 'bg-[#F4F6F8] text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                {formatNaira(amt)}
              </button>
            ))}
          </div>

          {airtimeError && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
              {airtimeError}
            </p>
          )}

          <button
            type="submit"
            className="w-full sm:w-auto min-w-[220px] min-h-[48px] px-6 py-3 rounded-2xl bg-[#00B875] text-white text-sm font-bold hover:bg-[#00A166] active:scale-[0.98] transition-all"
          >
            Buy {airtimeNetwork} Airtime
          </button>
        </form>
      )}

      {/* 2. DATA TAB */}
      {activeTab === 'data' && (
        <form
          onSubmit={handleDataSubmit}
          className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <span className="block text-sm font-bold text-slate-900 mb-2">
                Network
              </span>
              <div className="grid grid-cols-4 gap-2">
                {TELECOM_NETWORKS.map((net) => {
                  const selected = dataNetwork === net.id;
                  return (
                    <button
                      key={net.id}
                      type="button"
                      onClick={() => setDataNetwork(net.id)}
                      className={`min-h-[46px] rounded-xl border-2 text-xs font-extrabold transition-all ${
                        selected
                          ? `${net.accentBg} ${net.accentText} ${net.border}`
                          : 'bg-[#F4F6F8] border-transparent text-slate-700'
                      }`}
                    >
                      {net.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="data-phone"
                className="block text-sm font-bold text-slate-900 mb-2"
              >
                Phone Number (11 digits)
              </label>
              <input
                id="data-phone"
                type="tel"
                inputMode="numeric"
                value={dataPhone}
                onChange={(e) => handleDataPhoneChange(e.target.value)}
                placeholder="0803 456 7890"
                className="w-full px-4 py-3 text-base font-mono font-semibold rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875] focus:ring-2 focus:ring-[#00B875]/20"
              />
            </div>
          </div>

          {/* Plan Category Sub-Tabs */}
          <div>
            <div className="flex items-center gap-1.5 p-1 bg-[#F4F6F8] rounded-2xl overflow-x-auto mb-4">
              {(['Daily', 'Weekly', 'Monthly', 'Night/Campus'] as const).map(
                (tier) => {
                  const active = dataTier === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        setDataTier(tier);
                        const firstMatch = DATA_PLANS.find(
                          (p) => p.tier === tier
                        );
                        if (firstMatch) setSelectedPlan(firstMatch);
                        setDataError('');
                      }}
                      className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tier}
                    </button>
                  );
                }
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {filteredDataPlans.map((plan) => {
                const active = selectedPlan.id === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => {
                      setSelectedPlan(plan);
                      setDataError('');
                    }}
                    className={`p-4 rounded-2xl border-2 text-left transition-all ${
                      active
                        ? 'border-[#00B875] bg-emerald-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className="text-sm font-extrabold text-slate-900">
                      {plan.label}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Validity: {plan.validity}
                    </p>
                    <p className="text-lg font-extrabold text-[#008F5B] tabular-nums mt-2">
                      {formatNaira(plan.price)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {dataError && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
              {dataError}
            </p>
          )}

          <button
            type="submit"
            className="w-full sm:w-auto min-w-[220px] min-h-[48px] px-6 py-3 rounded-2xl bg-[#00B875] text-white text-sm font-bold hover:bg-[#00A166] active:scale-[0.98] transition-all tabular-nums"
          >
            Pay {formatNaira(selectedPlan.price)} for {selectedPlan.label}
          </button>
        </form>
      )}

      {/* 3. BANK TRANSFER TAB */}
      {activeTab === 'transfer' && (
        <form
          onSubmit={handleTransferSubmit}
          className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="transfer-bank"
                className="block text-sm font-bold text-slate-900 mb-2"
              >
                Recipient Bank
              </label>
              <select
                id="transfer-bank"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-4 py-3.5 text-sm font-semibold rounded-2xl border border-slate-200 bg-white focus:outline-none focus:border-[#00B875]"
              >
                {NIGERIAN_BANKS.map((bank) => (
                  <option key={bank} value={bank}>
                    {bank}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="transfer-acct"
                className="block text-sm font-bold text-slate-900 mb-2"
              >
                Account Number (10 digits)
              </label>
              <input
                id="transfer-acct"
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={accountNumber}
                onChange={(e) => {
                  setAccountNumber(
                    e.target.value.replace(/\D/g, '').slice(0, 10)
                  );
                  setTransferError('');
                }}
                placeholder="e.g. 8034567890"
                className="w-full px-4 py-3.5 text-base font-mono font-semibold rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875] focus:ring-2 focus:ring-[#00B875]/20"
              />
              {isLookingUp && (
                <div className="mt-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00B875]" />
                  <span>Verifying account name with {bankName}...</span>
                </div>
              )}
              {!isLookingUp && resolvedName && (
                <div className="mt-2 flex items-center gap-2 text-xs font-bold text-[#008F5B] bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{resolvedName}</span>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="transfer-amount"
                className="block text-sm font-bold text-slate-900 mb-2"
              >
                Amount (₦)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
                  ₦
                </span>
                <input
                  id="transfer-amount"
                  type="number"
                  min="50"
                  value={transferAmount}
                  onChange={(e) => {
                    setTransferAmount(e.target.value);
                    setTransferError('');
                  }}
                  placeholder="2,500"
                  className="w-full pl-9 pr-4 py-3.5 text-lg font-bold tabular-nums rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="transfer-remark"
                className="block text-sm font-bold text-slate-900 mb-2"
              >
                Remark / Narration (Optional)
              </label>
              <input
                id="transfer-remark"
                type="text"
                value={transferRemark}
                onChange={(e) => setTransferRemark(e.target.value)}
                placeholder="e.g. Hostel group food split"
                className="w-full px-4 py-3.5 text-sm rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875]"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-bold text-slate-900 mb-2">
              Spending Category Tag
            </span>
            <div className="flex flex-wrap gap-2">
              {TRANSFER_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTransferCategory(cat)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                    transferCategory === cat
                      ? 'bg-emerald-50 text-[#008F5B] border border-emerald-200'
                      : 'bg-[#F4F6F8] text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {transferError && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
              {transferError}
            </p>
          )}

          <button
            type="submit"
            className="w-full sm:w-auto min-w-[220px] min-h-[48px] px-6 py-3 rounded-2xl bg-[#00B875] text-white text-sm font-bold hover:bg-[#00A166] active:scale-[0.98] transition-all"
          >
            Send Money Now
          </button>
        </form>
      )}

      {/* 4. ELECTRICITY / BILLS TAB */}
      {activeTab === 'bills' && (
        <form
          onSubmit={handleBillsSubmit}
          className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 space-y-5"
        >
          <div>
            <span className="block text-sm font-bold text-slate-900 mb-2.5">
              Select Electricity Disco
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {DISCO_PROVIDERS.map((item) => {
                const active = disco === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDisco(item.id)}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all ${
                      active
                        ? 'border-[#00B875] bg-emerald-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className="text-sm font-extrabold text-slate-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.region}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="block text-sm font-bold text-slate-900 mb-2">
                Meter Type
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F4F6F8] rounded-2xl">
                {(['Prepaid', 'Postpaid'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setMeterType(type)}
                    className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                      meterType === type
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="meter-number"
                className="block text-sm font-bold text-slate-900 mb-2"
              >
                Meter Number
              </label>
              <input
                id="meter-number"
                type="text"
                inputMode="numeric"
                value={meterNumber}
                onChange={(e) => {
                  setMeterNumber(e.target.value.replace(/\D/g, '').slice(0, 13));
                  setBillError('');
                }}
                placeholder="45029183746"
                className="w-full px-4 py-3 text-base font-mono font-semibold rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="bill-amount"
              className="block text-sm font-bold text-slate-900 mb-2"
            >
              Amount (₦)
            </label>
            <div className="relative max-w-sm">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
                ₦
              </span>
              <input
                id="bill-amount"
                type="number"
                min="500"
                value={billAmount}
                onChange={(e) => {
                  setBillAmount(e.target.value);
                  setBillError('');
                }}
                className="w-full pl-9 pr-4 py-3.5 text-lg font-bold tabular-nums rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875]"
              />
            </div>
            <div className="flex flex-wrap gap-2 mt-2.5">
              {BILL_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setBillAmount(String(amt));
                    setBillError('');
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#F4F6F8] text-xs font-bold text-slate-700 tabular-nums hover:bg-emerald-50 hover:text-[#008F5B]"
                >
                  {formatNaira(amt)}
                </button>
              ))}
            </div>
          </div>

          {billError && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
              {billError}
            </p>
          )}

          <button
            type="submit"
            className="w-full sm:w-auto min-w-[220px] min-h-[48px] px-6 py-3 rounded-2xl bg-[#00B875] text-white text-sm font-bold hover:bg-[#00A166] active:scale-[0.98] transition-all"
          >
            Pay Electricity Bill
          </button>
        </form>
      )}

      {/* 5. FOOD & TRANSPORT QUICK-PAY */}
      {activeTab === 'quickpay' && (
        <form
          onSubmit={handleQuickPaySubmit}
          className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 space-y-5"
        >
          <div>
            <h2 className="text-sm font-bold text-slate-900 mb-2.5">
              Campus Quick-Pay Presets
            </h2>
            <div className="flex flex-wrap gap-2">
              {STUDENT_QUICK_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setQuickMerchant(preset.merchant);
                    setQuickAmount(String(preset.amount));
                    setQuickCategory(preset.category);
                    setQuickPayError('');
                  }}
                  className="min-h-[42px] px-3.5 py-2 rounded-2xl bg-[#F4F6F8] hover:bg-emerald-50 hover:text-[#008F5B] text-xs font-semibold text-slate-700 transition-colors tabular-nums"
                >
                  {preset.label} · {formatNaira(preset.amount)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="qp-merchant"
                className="block text-sm font-bold text-slate-900 mb-2"
              >
                Merchant / Vendor Name
              </label>
              <input
                id="qp-merchant"
                type="text"
                value={quickMerchant}
                onChange={(e) => setQuickMerchant(e.target.value)}
                className="w-full px-4 py-3 text-sm rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875]"
              />
            </div>

            <div>
              <label
                htmlFor="qp-amount"
                className="block text-sm font-bold text-slate-900 mb-2"
              >
                Amount (₦)
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-bold text-slate-400">
                  ₦
                </span>
                <input
                  id="qp-amount"
                  type="number"
                  min="50"
                  value={quickAmount}
                  onChange={(e) => {
                    setQuickAmount(e.target.value);
                    setQuickPayError('');
                  }}
                  className="w-full pl-9 pr-4 py-3 text-base font-bold tabular-nums rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="qp-category"
                className="block text-sm font-bold text-slate-900 mb-2"
              >
                Category
              </label>
              <select
                id="qp-category"
                value={quickCategory}
                onChange={(e) => setQuickCategory(e.target.value as Category)}
                className="w-full px-4 py-3 text-sm font-semibold rounded-2xl border border-slate-200 bg-white focus:outline-none focus:border-[#00B875]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {quickPayError && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
              {quickPayError}
            </p>
          )}

          <button
            type="submit"
            className="w-full sm:w-auto min-w-[220px] min-h-[48px] px-6 py-3 rounded-2xl bg-[#00B875] text-white text-sm font-bold hover:bg-[#00A166] active:scale-[0.98] transition-all"
          >
            Pay Merchant Now
          </button>
        </form>
      )}

      {/* 6. IMPORT BANK SMS / CSV TAB */}
      {activeTab === 'import' && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 space-y-5">
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F4F6F8] rounded-2xl max-w-sm">
            <button
              type="button"
              onClick={() => setImportMode('sms')}
              className={`min-h-[40px] rounded-xl text-xs font-bold transition-colors ${
                importMode === 'sms'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Paste Bank SMS
            </button>
            <button
              type="button"
              onClick={() => setImportMode('csv')}
              className={`min-h-[40px] rounded-xl text-xs font-bold transition-colors ${
                importMode === 'csv'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Upload CSV File
            </button>
          </div>

          {importMode === 'sms' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500">
                  Sample Nigerian alerts:
                </span>
                {SAMPLE_SMS_ALERTS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => {
                      setSmsText(sample.text);
                      setSmsCategoryOverride(null);
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-50 text-[#008F5B] text-xs font-semibold hover:bg-emerald-100 transition-colors"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              <textarea
                rows={4}
                value={smsText}
                onChange={(e) => {
                  setSmsText(e.target.value);
                  setSmsCategoryOverride(null);
                }}
                placeholder="Paste e.g. Acct: 012***890 Amt: NGN 2,850.00 DR Desc: POS/MAMA CASSAVA BUKA..."
                className="w-full p-4 text-sm rounded-2xl border border-slate-200 focus:outline-none focus:border-[#00B875] font-mono"
              />

              {parsedSms && (
                <div className="rounded-2xl bg-[#F4F6F8] p-4 border border-slate-200 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <span className="text-xs text-slate-500 block">
                        Extracted Amount
                      </span>
                      <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                        {formatNaira(parsedSms.amount)}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">
                        Description
                      </span>
                      <span className="text-sm font-semibold text-slate-900 block truncate">
                        {parsedSms.description}
                      </span>
                    </div>
                    <div>
                      <label
                        htmlFor="sms-cat-select"
                        className="text-xs text-slate-500 block mb-1"
                      >
                        Category
                      </label>
                      <select
                        id="sms-cat-select"
                        value={effectiveSmsCategory}
                        onChange={(e) =>
                          setSmsCategoryOverride(e.target.value as Category)
                        }
                        className="w-full px-3 py-1.5 text-sm font-semibold rounded-xl bg-white border border-slate-200"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSmsConfirm}
                    className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#00B875] text-white text-sm font-bold hover:bg-[#00A166]"
                  >
                    Import Extracted Alert
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-500">
                  CSV format: <code className="font-mono">date, description, amount</code>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCsvText(getSampleCsvText());
                    setCsvFileName('sample-student-week.csv');
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-50 text-[#008F5B] text-xs font-semibold hover:bg-emerald-100"
                >
                  Load Sample CSV
                </button>
              </div>

              <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed border-slate-200 hover:border-[#00B875] cursor-pointer text-center">
                <Upload className="w-6 h-6 text-slate-500" />
                <span className="text-sm font-semibold text-slate-800">
                  {csvFileName || 'Click to choose a .csv file'}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              {parsedCsvRows.length > 0 && (
                <div className="space-y-3">
                  <div className="overflow-x-auto rounded-2xl border border-slate-200">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-[#F4F6F8] text-slate-600 border-b border-slate-200">
                          <th className="py-2.5 px-3">Date</th>
                          <th className="py-2.5 px-3">Description</th>
                          <th className="py-2.5 px-3">Category</th>
                          <th className="py-2.5 px-3 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {parsedCsvRows.map((row, idx) => (
                          <tr key={`${row.date}-${idx}`}>
                            <td className="py-2 px-3 tabular-nums text-slate-500">
                              {row.date}
                            </td>
                            <td className="py-2 px-3 font-medium text-slate-900">
                              {row.description}
                            </td>
                            <td className="py-2 px-3 text-slate-600">
                              {row.category}
                            </td>
                            <td
                              className={`py-2 px-3 text-right font-bold tabular-nums ${
                                row.type === 'credit'
                                  ? 'text-[#008F5B]'
                                  : 'text-rose-600'
                              }`}
                            >
                              {row.type === 'credit' ? '+' : '-'}
                              {formatNaira(row.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <button
                    type="button"
                    onClick={handleImportCsv}
                    className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#00B875] text-white text-sm font-bold hover:bg-[#00A166]"
                  >
                    Import {parsedCsvRows.length} Transactions
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
