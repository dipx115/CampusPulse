export type Category =
  | 'Food'
  | 'Transport'
  | 'Data'
  | 'Airtime'
  | 'Bills'
  | 'Academics'
  | 'Rent'
  | 'Other';

export type TransactionType = 'debit' | 'credit';

export type ServiceTab =
  | 'airtime'
  | 'data'
  | 'transfer'
  | 'bills'
  | 'quickpay'
  | 'import';

export type AppTab = 'home' | 'services' | 'report' | 'history';

export type TelecomNetwork = 'MTN' | 'Airtel' | 'Glo' | '9mobile';

export type DiscoProvider = 'IKEDC' | 'EKEDC' | 'IBEDC' | 'AEDC';

export interface PaydayConfig {
  nextPaydayDate: string; // YYYY-MM-DD
  expectedAmount: number;
  label: string;
}

export interface TransactionMeta {
  network?: TelecomNetwork;
  phone?: string;
  planName?: string;
  cashback?: number;
  bankName?: string;
  accountNumber?: string;
  accountName?: string;
  disco?: DiscoProvider;
  meterType?: 'Prepaid' | 'Postpaid';
  meterNumber?: string;
  meterToken?: string;
  merchantName?: string;
}

export interface Transaction {
  id: string;
  referenceId: string;
  amount: number;
  type: TransactionType;
  category: Category;
  description: string;
  date: string; // YYYY-MM-DD (local)
  timestamp: string; // ISO string
  status: 'Success';
  source:
    | 'airtime'
    | 'data'
    | 'transfer'
    | 'bills'
    | 'quickpay'
    | 'sms'
    | 'csv'
    | 'topup'
    | 'demo';
  meta?: TransactionMeta;
}

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  variant: 'debit' | 'credit' | 'info' | 'warning';
}

export interface CategoryStat {
  category: Category;
  amount: number;
  percentage: number;
  count: number;
  color: string;
}

export interface SmartAdvice {
  headline: string;
  recommendation: string;
  estimatedSavingsText: string;
  dailyCutNeeded: number;
  runwayExtensionDays: number;
  topCategory: Category | null;
  topCategoryPercentage: number;
  topCategoryAmount: number;
  targetTomorrowSpend: number;
  statusLevel: 'safe' | 'caution' | 'critical';
}

export interface DailyReportData {
  date: string;
  formattedDate: string;
  totalInflow: number;
  totalOutflow: number;
  remainingBalance: number;
  weeklyBudget: number;
  weeklyOutflow: number;
  burnRate: number;
  burnRateBasis: 'today' | '7-day-avg' | 'none';
  daysUntilBroke: number | null;
  projectedBrokeIsoDate: string | null;
  projectedBrokeDate: string | null;
  nextPaydayDate: string;
  formattedPaydayDate: string;
  expectedPaydayAmount: number;
  paydayLabel: string;
  daysUntilPayday: number;
  dailySafeCap: number;
  isOverCapToday: boolean;
  brokeBeforePayday: boolean;
  daysShortfallBeforePayday: number;
  categoryBreakdown: CategoryStat[];
  transactionsForDate: Transaction[];
  smartAdvice: SmartAdvice;
}

export interface ParsedSmsResult {
  amount: number;
  type: TransactionType;
  description: string;
  category: Category;
  confidence: 'high' | 'medium';
}

export interface PendingPayment {
  title: string;
  subtitle: string;
  amount: number;
  category: Category;
  description: string;
  source: Transaction['source'];
  meta?: TransactionMeta;
}
