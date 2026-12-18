import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type {
  Category,
  CategoryStat,
  DailyReportData,
  DiscoProvider,
  ParsedSmsResult,
  PaydayConfig,
  SmartAdvice,
  TelecomNetwork,
  Transaction,
  TransactionType,
} from '../types/finance';

export const CATEGORIES: Category[] = [
  'Food',
  'Transport',
  'Data',
  'Airtime',
  'Bills',
  'Academics',
  'Rent',
  'Other',
];

export const REPORT_CATEGORIES: Category[] = [
  'Food',
  'Transport',
  'Data',
  'Airtime',
  'Bills',
  'Academics',
  'Rent',
  'Other',
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#00B875',
  Transport: '#0EA5E9',
  Data: '#6366F1',
  Airtime: '#8B5CF6',
  Bills: '#F97316',
  Academics: '#F59E0B',
  Rent: '#EC4899',
  Other: '#64748B',
};

export const DEFAULT_BALANCE = 25000;
export const DEFAULT_WEEKLY_BUDGET = 15000;
export const DEFAULT_PAYDAY_AMOUNT = 40000;

export function getDefaultPaydayConfig(): PaydayConfig {
  return {
    nextPaydayDate: addDaysToIsoDate(getLocalIsoDate(), 14),
    expectedAmount: DEFAULT_PAYDAY_AMOUNT,
    label: 'Monthly Allowance / Payday',
  };
}

export const NIGERIAN_BANKS = [
  'OPay',
  'GTBank',
  'Access Bank',
  'First Bank',
  'Zenith Bank',
  'Kuda',
  'PalmPay',
  'UBA',
] as const;

export const TELECOM_NETWORKS: {
  id: TelecomNetwork;
  name: string;
  accentBg: string;
  accentText: string;
  border: string;
}[] = [
  {
    id: 'MTN',
    name: 'MTN',
    accentBg: 'bg-[#FFCC00]',
    accentText: 'text-slate-950',
    border: 'border-[#E5B800]',
  },
  {
    id: 'Airtel',
    name: 'Airtel',
    accentBg: 'bg-[#E60000]',
    accentText: 'text-white',
    border: 'border-[#C40000]',
  },
  {
    id: 'Glo',
    name: 'Glo',
    accentBg: 'bg-[#16A34A]',
    accentText: 'text-white',
    border: 'border-[#15803D]',
  },
  {
    id: '9mobile',
    name: '9mobile',
    accentBg: 'bg-[#006B46]',
    accentText: 'text-white',
    border: 'border-[#005236]',
  },
];

export interface DataPlan {
  id: string;
  tier: 'Daily' | 'Weekly' | 'Monthly' | 'Night/Campus';
  label: string;
  validity: string;
  price: number;
}

export const DATA_PLANS: DataPlan[] = [
  { id: 'd-1', tier: 'Daily', label: '500MB Daily', validity: '1 Day', price: 150 },
  { id: 'd-2', tier: 'Daily', label: '1.5GB 2-Day', validity: '2 Days', price: 500 },
  { id: 'd-3', tier: 'Daily', label: '2.5GB 2-Day', validity: '2 Days', price: 750 },
  { id: 'w-1', tier: 'Weekly', label: '1.5GB Weekly', validity: '7 Days', price: 600 },
  { id: 'w-2', tier: 'Weekly', label: '2.5GB Weekly', validity: '7 Days', price: 1000 },
  { id: 'w-3', tier: 'Weekly', label: '6GB Weekly', validity: '7 Days', price: 1800 },
  { id: 'm-1', tier: 'Monthly', label: '6GB Monthly', validity: '30 Days', price: 2500 },
  { id: 'm-2', tier: 'Monthly', label: '15GB Monthly', validity: '30 Days', price: 4500 },
  { id: 'm-3', tier: 'Monthly', label: '35GB Monthly', validity: '30 Days', price: 9000 },
  { id: 'n-1', tier: 'Night/Campus', label: '2GB Night Owl', validity: '12am–5am', price: 200 },
  { id: 'n-2', tier: 'Night/Campus', label: '4GB Campus Study', validity: '7 Days (Off-Peak)', price: 700 },
  { id: 'n-3', tier: 'Night/Campus', label: '10GB Hostel Stream', validity: '14 Days (11pm–6am)', price: 1500 },
];

export const DISCO_PROVIDERS: { id: DiscoProvider; name: string; region: string }[] = [
  { id: 'IKEDC', name: 'IKEDC', region: 'Ikeja Electric' },
  { id: 'EKEDC', name: 'EKEDC', region: 'Eko Electric' },
  { id: 'IBEDC', name: 'IBEDC', region: 'Ibadan Electric' },
  { id: 'AEDC', name: 'AEDC', region: 'Abuja Electric' },
];

export const STUDENT_QUICK_PRESETS: {
  id: string;
  label: string;
  merchant: string;
  amount: number;
  category: Category;
}[] = [
  {
    id: 'qp-danfo',
    label: 'Danfo / Bus Fare',
    merchant: 'Campus Gate Shuttle / Danfo',
    amount: 400,
    category: 'Transport',
  },
  {
    id: 'qp-bolt',
    label: 'Bolt / Uber Ride',
    merchant: 'Bolt Ride Yaba–Akoka',
    amount: 2200,
    category: 'Transport',
  },
  {
    id: 'qp-eatery',
    label: 'Eatery / Shawarma',
    merchant: 'Mama Put / Shawarma Spot',
    amount: 1650,
    category: 'Food',
  },
  {
    id: 'qp-handout',
    label: 'Handout / Printing',
    merchant: 'Faculty Cybercafe & Press',
    amount: 1200,
    category: 'Academics',
  },
  {
    id: 'qp-supermarket',
    label: 'Supermarket',
    merchant: 'Hostel Mini-Mart Groceries',
    amount: 2800,
    category: 'Food',
  },
];

export function detectNetworkFromPhone(phone: string): TelecomNetwork | null {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return null;
  const p4 = digits.slice(0, 4);
  const p5 = digits.slice(0, 5);

  if (
    [
      '0803',
      '0806',
      '0703',
      '0706',
      '0813',
      '0816',
      '0810',
      '0814',
      '0903',
      '0906',
      '0913',
      '0916',
      '0704',
    ].includes(p4) ||
    p5 === '07025' ||
    p5 === '07026'
  ) {
    return 'MTN';
  }
  if (
    [
      '0802',
      '0808',
      '0708',
      '0812',
      '0701',
      '0901',
      '0902',
      '0904',
      '0907',
      '0912',
    ].includes(p4)
  ) {
    return 'Airtel';
  }
  if (
    ['0805', '0807', '0705', '0811', '0815', '0905', '0915'].includes(p4)
  ) {
    return 'Glo';
  }
  if (['0809', '0817', '0818', '0908', '0909'].includes(p4)) {
    return '9mobile';
  }
  return null;
}

const SIMULATED_ACCOUNT_NAMES = [
  'CHUKWUEMEKA DANIEL OKAFOR',
  'ZAINAB AMINA BELLO',
  'TOBILOBA SAMUEL ADEYEMI',
  'FUNMILAYO GRACE ADESINA',
  'IBRAHIM MUSA DANJUMA',
  'CHIAMAKA ESTHER NWOSU',
  'OLUWASEUN DAVID BAKARE',
  'BLESSING EKAETTE BASSEY',
];

export function lookupSimulatedAccountName(
  accountNumber: string,
  bankName: string
): string {
  const digits = accountNumber.replace(/\D/g, '');
  const seed = digits
    .split('')
    .reduce((acc, ch, i) => acc + Number(ch) * (i + 3), bankName.length * 7);
  return SIMULATED_ACCOUNT_NAMES[seed % SIMULATED_ACCOUNT_NAMES.length];
}

export function generateReferenceId(): string {
  const now = new Date();
  const stamp = `${String(now.getFullYear()).slice(-2)}${String(
    now.getMonth() + 1
  ).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `CP${stamp}${rand}`;
}

export function generateMeterToken(): string {
  const block = () => String(Math.floor(1000 + Math.random() * 9000));
  return `${block()}-${block()}-${block()}-${block()}-${block()}`;
}

export function getLocalIsoDate(dateObj: Date = new Date()): string {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return getLocalIsoDate(dt);
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const [y1, m1, d1] = fromIso.split('-').map(Number);
  const [y2, m2, d2] = toIso.split('-').map(Number);
  const dt1 = new Date(y1, (m1 || 1) - 1, d1 || 1);
  const dt2 = new Date(y2, (m2 || 1) - 1, d2 || 1);
  const ms = dt2.getTime() - dt1.getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export function formatReadableDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-NG', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function formatShortMonthDay(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-NG', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatMonthDayYear(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-NG', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDateTime(isoDate: string, timestamp: string): string {
  const today = getLocalIsoDate();
  const yesterday = addDaysToIsoDate(today, -1);
  const timeStr = new Date(timestamp).toLocaleTimeString('en-NG', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  if (isoDate === today) return `Today, ${timeStr}`;
  if (isoDate === yesterday) return `Yesterday, ${timeStr}`;

  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const dayLabel = dt.toLocaleDateString('en-NG', {
    month: 'short',
    day: 'numeric',
  });
  return `${dayLabel}, ${timeStr}`;
}

export function formatNaira(amount: number, showDecimals = false): string {
  const abs = Math.abs(amount);
  const hasFraction = Math.abs(abs - Math.round(abs)) > 0.005;
  const formatted = abs.toLocaleString('en-NG', {
    minimumFractionDigits: showDecimals || hasFraction ? 2 : 0,
    maximumFractionDigits: showDecimals || hasFraction ? 2 : 0,
  });
  return `₦${formatted}`;
}

export function formatNairaPdf(amount: number): string {
  const abs = Math.abs(amount);
  const hasFraction = Math.abs(abs - Math.round(abs)) > 0.005;
  const formatted = abs.toLocaleString('en-NG', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  });
  return `NGN ${formatted}`;
}

export function formatNairaSigned(amount: number, type: TransactionType): string {
  const prefix = type === 'credit' ? '+' : '-';
  return `${prefix}${formatNaira(amount)}`;
}

export function classifyCategory(text: string): Category {
  const lower = text.toLowerCase();

  if (
    /(airtime|recharge|vtu|call\s?credit|topup\s?080|topup\s?081|topup\s?090|topup\s?070)/.test(
      lower
    )
  ) {
    return 'Airtime';
  }

  if (/(mtn|airtel|glo|9mobile|data|bundle|wifi|starlink|internet|mb|gb)/.test(lower)) {
    return 'Data';
  }

  if (
    /(ikedc|ekedc|ibedc|aedc|electric|prepaid|postpaid|meter|nepa|phcn|power|bill|dstv|gotv|water\s?bill)/.test(
      lower
    )
  ) {
    return 'Bills';
  }

  if (/(rent|hostel\s?fee|accommodation|lodge|house\s?rent)/.test(lower)) {
    return 'Rent';
  }

  if (
    /(food|buka|mama\s?put|cassava|shawarma|rice|suya|eatery|chicken|kitchen|restaurant|snack|bread|indomie|tea|lunch|dinner|breakfast|cafe|cafeteria|canteen|drink|water|burger|pizza|amala|jollof|supermarket|grocer)/.test(
      lower
    )
  ) {
    return 'Food';
  }

  if (
    /(bolt|uber|indrive|keke|okada|danfo|bus|shuttle|transport|cab|ride|fare|fuel|petrol|brt|park|transit|trip)/.test(
      lower
    )
  ) {
    return 'Transport';
  }

  if (
    /(print|photocopy|handout|book|textbook|library|lab|tuition|dues|faculty|dept|department|school|exam|stationary|pen|notebook|project|course|assignment|fee)/.test(
      lower
    )
  ) {
    return 'Academics';
  }

  return 'Other';
}

export const SAMPLE_SMS_ALERTS = [
  {
    label: 'GTBank Food POS Debit',
    text: 'Acct: 012***890 Amt: NGN 2,850.00 DR Desc: POS/MAMA CASSAVA BUKA YABA Date: 17-Dec-2026 Avail Bal: NGN 17,150.00',
  },
  {
    label: 'OPay MTN Data Debit',
    text: 'Debit Alert! ₦2,500.00 spent on MTN NIG 6GB DATA BUNDLE via OPay Wallet. Ref: OP884210. Bal: ₦14,650.00',
  },
];

export function parseNigerianBankSms(rawText: string): ParsedSmsResult | null {
  const cleaned = rawText.trim();
  if (!cleaned) return null;

  const amountRegex =
    /(?:amt[:\s]*)?(?:NGN|₦|N)\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})?|[0-9]+(?:\.[0-9]{1,2})?)/i;
  const fallbackNumRegex =
    /\b([0-9]{1,3}(?:,[0-9]{3})+(?:\.[0-9]{1,2})?|[0-9]{3,}(?:\.[0-9]{1,2})?)\b/;

  const amtMatch = cleaned.match(amountRegex) || cleaned.match(fallbackNumRegex);
  if (!amtMatch) return null;

  const amount = parseFloat(amtMatch[1].replace(/,/g, ''));
  if (!Number.isFinite(amount) || amount <= 0) return null;

  const isCredit =
    /\b(CR|credit|credited|received|inflow|deposited|refund)\b/i.test(cleaned) &&
    !/\b(DR|debit|debited|spent|sent)\b/i.test(cleaned);
  const type: TransactionType = isCredit ? 'credit' : 'debit';

  let description = '';
  const descMatch = cleaned.match(
    /Desc[:\s]+([A-Za-z0-9\s/*._-]+?)(?=\s*(?:Date|Val|Avail|Bal|Ref|$))/i
  );
  const spentMatch = cleaned.match(
    /(?:spent\s+(?:at|on)|paid\s+to|sent\s+to)\s+([A-Za-z0-9\s/*._-]+?)(?=\s*(?:via|on|Date|Ref|Bal|\.|$))/i
  );
  const fromMatch = cleaned.match(
    /(?:from)\s+([A-Za-z0-9\s/*._-]+?)(?=\s*(?:via|on|Date|Ref|Bal|\.|$))/i
  );

  if (descMatch?.[1]) {
    description = descMatch[1].trim();
  } else if (spentMatch?.[1]) {
    description = spentMatch[1].trim();
  } else if (fromMatch?.[1] && type === 'credit') {
    description = fromMatch[1].trim();
  } else {
    description =
      cleaned
        .replace(amountRegex, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 48) || 'Bank SMS Transaction';
  }

  description = description.replace(/^POS\//i, '').replace(/\s+/g, ' ').trim();
  const category =
    type === 'credit' ? 'Other' : classifyCategory(`${description} ${cleaned}`);

  return {
    amount,
    type,
    description: description || 'Bank Alert Transaction',
    category,
    confidence: amtMatch === cleaned.match(amountRegex) ? 'high' : 'medium',
  };
}

export function getSampleCsvText(): string {
  const today = getLocalIsoDate();
  const y1 = addDaysToIsoDate(today, -1);
  const y2 = addDaysToIsoDate(today, -2);
  return [
    'date,description,amount',
    `${today},Shawarma Spot Late Lunch,1800`,
    `${today},Campus Shuttle to Senate Building,400`,
    `${y1},Airtel 4GB Weekly Data Plan,1500`,
    `${y1},IKEDC Hostel Prepaid Token,2000`,
    `${y2},Uncle Tunde Stipend Credit,+5000`,
    `${y2},Buka Rice & Chicken,1600`,
  ].join('\n');
}

export interface CsvImportCandidate {
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
}

export function parseCsvTransactions(csvText: string): CsvImportCandidate[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const rows: CsvImportCandidate[] = [];
  const today = getLocalIsoDate();

  lines.forEach((line, index) => {
    const cols = line
      .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
      .map((c) => c.replace(/^"|"$/g, '').trim());

    if (cols.length < 2) return;

    if (
      index === 0 &&
      /date|desc|amount/i.test(cols.join(' ')) &&
      !/\d{4}-\d{2}-\d{2}/.test(cols[0])
    ) {
      return;
    }

    const rawDate = cols[0];
    const rawDesc = cols[1] || 'CSV Transaction';
    const rawAmount = cols[2] ?? cols[1];
    const rawType = cols[3]?.toLowerCase() ?? '';

    const normalizedAmtStr = String(rawAmount).replace(/[₦NGN,\s]/gi, '');
    const parsedNum = parseFloat(normalizedAmtStr);
    if (!Number.isFinite(parsedNum) || parsedNum === 0) return;

    let type: TransactionType = 'debit';
    if (rawType.includes('credit') || rawType.includes('inflow')) {
      type = 'credit';
    } else if (String(rawAmount).trim().startsWith('+')) {
      type = 'credit';
    } else if (parsedNum < 0) {
      type = 'debit';
    } else if (
      /\b(allowance|stipend|credit|inflow|deposit|refund|top\s?up)\b/i.test(
        rawDesc
      )
    ) {
      type = 'credit';
    }

    let isoDate = today;
    if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
      isoDate = rawDate;
    } else {
      const parsedDate = new Date(rawDate);
      if (!Number.isNaN(parsedDate.getTime())) {
        isoDate = getLocalIsoDate(parsedDate);
      }
    }

    rows.push({
      date: isoDate,
      description: rawDesc,
      amount: Math.abs(parsedNum),
      type,
      category: type === 'credit' ? 'Other' : classifyCategory(rawDesc),
    });
  });

  return rows;
}

export function getDemoStudentWeek(): {
  balance: number;
  weeklyBudget: number;
  payday: PaydayConfig;
  transactions: Transaction[];
} {
  const today = getLocalIsoDate();
  const d1 = addDaysToIsoDate(today, -1);
  const d2 = addDaysToIsoDate(today, -2);
  const d3 = addDaysToIsoDate(today, -3);
  const d4 = addDaysToIsoDate(today, -4);
  const d5 = addDaysToIsoDate(today, -5);

  const makeTs = (isoDate: string, hour: number, minute: number) => {
    const [y, m, d] = isoDate.split('-').map(Number);
    return new Date(y, m - 1, d, hour, minute, 0).toISOString();
  };

  const transactions: Transaction[] = [
    {
      id: 'demo-1',
      referenceId: 'CP2612174091',
      amount: 1650,
      type: 'debit',
      category: 'Food',
      description: 'Mama Put Rice, Plantain & Beef',
      date: today,
      timestamp: makeTs(today, 13, 20),
      status: 'Success',
      source: 'demo',
      meta: { merchantName: 'Mama Cassava Buka' },
    },
    {
      id: 'demo-2',
      referenceId: 'CP2612173812',
      amount: 750,
      type: 'debit',
      category: 'Food',
      description: 'Chicken & Shawarma Snack',
      date: today,
      timestamp: makeTs(today, 11, 15),
      status: 'Success',
      source: 'demo',
      meta: { merchantName: 'Campus Shawarma Spot' },
    },
    {
      id: 'demo-3',
      referenceId: 'CP2612172104',
      amount: 1000,
      type: 'debit',
      category: 'Data',
      description: 'MTN 2.5GB Weekly Data Bundle',
      date: today,
      timestamp: makeTs(today, 9, 45),
      status: 'Success',
      source: 'demo',
      meta: {
        network: 'MTN',
        phone: '08034567890',
        planName: '2.5GB Weekly',
      },
    },
    {
      id: 'demo-4',
      referenceId: 'CP2612171189',
      amount: 800,
      type: 'debit',
      category: 'Transport',
      description: 'Danfo & Campus Shuttle to Science Complex',
      date: today,
      timestamp: makeTs(today, 8, 5),
      status: 'Success',
      source: 'demo',
      meta: { merchantName: 'Campus Gate Shuttle' },
    },
    {
      id: 'demo-5',
      referenceId: 'CP2612169021',
      amount: 2000,
      type: 'debit',
      category: 'Bills',
      description: 'IKEDC Prepaid Meter Token (Hostel)',
      date: d1,
      timestamp: makeTs(d1, 19, 10),
      status: 'Success',
      source: 'demo',
      meta: {
        disco: 'IKEDC',
        meterType: 'Prepaid',
        meterNumber: '45029183746',
        meterToken: '4829-1034-9921-5504-1182',
      },
    },
    {
      id: 'demo-6',
      referenceId: 'CP2612165520',
      amount: 1800,
      type: 'debit',
      category: 'Academics',
      description: 'CSC 301 Spiral Bound Handout & Print',
      date: d1,
      timestamp: makeTs(d1, 14, 5),
      status: 'Success',
      source: 'demo',
      meta: { merchantName: 'Faculty Press' },
    },
    {
      id: 'demo-7',
      referenceId: 'CP2612158831',
      amount: 1400,
      type: 'debit',
      category: 'Food',
      description: 'Evening Amala & Turkey',
      date: d2,
      timestamp: makeTs(d2, 20, 15),
      status: 'Success',
      source: 'demo',
    },
    {
      id: 'demo-8',
      referenceId: 'CP2612154410',
      amount: 2200,
      type: 'debit',
      category: 'Transport',
      description: 'Bolt Shared Ride from Yaba Gate',
      date: d2,
      timestamp: makeTs(d2, 16, 40),
      status: 'Success',
      source: 'demo',
    },
    {
      id: 'demo-9',
      referenceId: 'CP2612149012',
      amount: 15000,
      type: 'credit',
      category: 'Other',
      description: 'Mid-Month Pocket Allowance from Home',
      date: d3,
      timestamp: makeTs(d3, 11, 0),
      status: 'Success',
      source: 'demo',
      meta: { bankName: 'GTBank', accountName: 'MUM ALLOWANCE' },
    },
    {
      id: 'demo-10',
      referenceId: 'CP2612143120',
      amount: 1500,
      type: 'debit',
      category: 'Food',
      description: 'Cafeteria Breakfast & Coffee',
      date: d3,
      timestamp: makeTs(d3, 9, 25),
      status: 'Success',
      source: 'demo',
    },
    {
      id: 'demo-11',
      referenceId: 'CP2612137718',
      amount: 1200,
      type: 'debit',
      category: 'Other',
      description: 'Hostel Toiletries & Laundry Soap',
      date: d4,
      timestamp: makeTs(d4, 17, 30),
      status: 'Success',
      source: 'demo',
    },
    {
      id: 'demo-12',
      referenceId: 'CP2612126641',
      amount: 950,
      type: 'debit',
      category: 'Academics',
      description: 'Graph Sheets & Lab Coat Press',
      date: d5,
      timestamp: makeTs(d5, 12, 50),
      status: 'Success',
      source: 'demo',
    },
  ];

  // ₦29,400? Wait: with ₦29,400 / 14 days = ₦2,100 cap; with ₦4,200 today -> 7 days until broke (Dec 24 = 7 days before Dec 31)!
  return {
    balance: 29400,
    weeklyBudget: 15000,
    payday: {
      nextPaydayDate: addDaysToIsoDate(today, 14),
      expectedAmount: 40000,
      label: 'Monthly Allowance / Payday',
    },
    transactions,
  };
}

function buildAdviceForCategories(
  categoryBreakdown: CategoryStat[],
  totalOutflow: number,
  burnRate: number,
  balance: number,
  dailySafeCap: number,
  formattedPaydayShort: string,
  daysUntilPayday: number
): SmartAdvice {
  const topCat = categoryBreakdown[0]?.amount > 0 ? categoryBreakdown[0] : null;
  if (!topCat || burnRate <= 0) {
    return {
      headline: 'Zero Outflow Recorded for This Date',
      recommendation: `No spending was logged on this date. Staying at or below your ${formatNaira(
        dailySafeCap
      )}/day cap keeps your wallet funded through your ${formattedPaydayShort} payday.`,
      estimatedSavingsText: '₦0/day',
      dailyCutNeeded: 0,
      runwayExtensionDays: 0,
      topCategory: null,
      topCategoryPercentage: 0,
      topCategoryAmount: 0,
      targetTomorrowSpend: dailySafeCap,
      statusLevel: 'safe',
    };
  }

  const currentDays = balance > 0 ? balance / burnRate : 0;
  const dailyCutNeeded = Math.max(0, Math.round((burnRate - dailySafeCap) / 50) * 50);

  const dataAmt =
    categoryBreakdown.find((c) => c.category === 'Data')?.amount ?? 0;
  const airtimeAmt =
    categoryBreakdown.find((c) => c.category === 'Airtime')?.amount ?? 0;
  const telecomAmt = dataAmt + airtimeAmt;
  const telecomPct =
    totalOutflow > 0 ? Math.round((telecomAmt / totalOutflow) * 100) : 0;

  let actionTip = '';
  let suggestedCut = Math.max(300, Math.round((topCat.amount * 0.4) / 50) * 50);

  if (
    topCat.category === 'Data' ||
    topCat.category === 'Airtime' ||
    (telecomAmt >= topCat.amount && telecomPct >= 30)
  ) {
    suggestedCut = Math.max(
      dailyCutNeeded > 0 ? Math.min(dailyCutNeeded, Math.round(telecomAmt * 0.6)) : 400,
      Math.round((telecomAmt * 0.35) / 50) * 50
    );
    actionTip = `Data & Airtime took ${telecomPct}% of today's spend (${formatNaira(
      telecomAmt
    )}). Switching from daily bundles to a single weekly plan and cutting ${formatNaira(
      suggestedCut
    )}/day`;
  } else {
    if (dailyCutNeeded > 0 && dailyCutNeeded <= topCat.amount) {
      suggestedCut = Math.max(300, dailyCutNeeded);
    }
    switch (topCat.category) {
      case 'Food':
        actionTip = `Food took ${topCat.percentage}% of today's spend (${formatNaira(
          topCat.amount
        )}). Swapping eatery meals for budget buka/home cooking and cutting ${formatNaira(
          suggestedCut
        )}/day`;
        break;
      case 'Transport':
        actionTip = `Transport took ${topCat.percentage}% of today's spend (${formatNaira(
          topCat.amount
        )}). Taking campus shuttles or shared rides instead of solo trips and cutting ${formatNaira(
          suggestedCut
        )}/day`;
        break;
      case 'Bills':
        actionTip = `Bills took ${topCat.percentage}% of today's spend (${formatNaira(
          topCat.amount
        )}). Splitting hostel prepaid meter top-ups and trimming ${formatNaira(
          suggestedCut
        )}/day`;
        break;
      case 'Academics':
        actionTip = `Academics took ${topCat.percentage}% of today's spend (${formatNaira(
          topCat.amount
        )}). Sharing digital course PDFs before printing and saving ${formatNaira(
          suggestedCut
        )}/day`;
        break;
      case 'Rent':
        actionTip = `Rent took ${topCat.percentage}% of today's spend (${formatNaira(
          topCat.amount
        )}). Spreading accommodation reserves evenly and reducing daily spend by ${formatNaira(
          suggestedCut
        )}/day`;
        break;
      default:
        actionTip = `Other transfers took ${topCat.percentage}% of today's spend (${formatNaira(
          topCat.amount
        )}). Pausing impulse POS transfers and cutting ${formatNaira(
          suggestedCut
        )}/day`;
        break;
    }
  }

  const reducedBurn = Math.max(250, burnRate - suggestedCut);
  const newDays = balance > 0 ? balance / reducedBurn : 0;
  const runwayExtensionDays = Math.max(1, Math.round(newDays - currentDays));
  const reachesPayday = newDays >= daysUntilPayday;

  const recommendation = reachesPayday
    ? `${actionTip} pushes your runway past your ${formattedPaydayShort} payday (+${runwayExtensionDays} ${
        runwayExtensionDays === 1 ? 'day' : 'days'
      }).`
    : `${actionTip} extends your runway by +${runwayExtensionDays} ${
        runwayExtensionDays === 1 ? 'day' : 'days'
      } toward your ${formattedPaydayShort} payday.`;

  const statusLevel: SmartAdvice['statusLevel'] =
    currentDays < daysUntilPayday * 0.65 || burnRate > dailySafeCap * 1.5
      ? 'critical'
      : burnRate > dailySafeCap
      ? 'caution'
      : 'safe';

  const headline =
    statusLevel === 'critical'
      ? `Over Payday Cap: Trim ${topCat.category} Spend Now`
      : statusLevel === 'caution'
      ? `Slightly Above ${formatNaira(dailySafeCap)}/day Safe Cap`
      : `On Track for Your ${formattedPaydayShort} Payday`;

  return {
    headline,
    recommendation,
    estimatedSavingsText: `${formatNaira(suggestedCut)}/day`,
    dailyCutNeeded,
    runwayExtensionDays,
    topCategory: topCat.category,
    topCategoryPercentage: topCat.percentage,
    topCategoryAmount: topCat.amount,
    targetTomorrowSpend: dailySafeCap,
    statusLevel,
  };
}

export function computeDailyReport(
  transactions: Transaction[],
  balance: number,
  weeklyBudget: number,
  selectedDate: string,
  paydayConfig: PaydayConfig
): DailyReportData {
  const transactionsForDate = transactions
    .filter((t) => t.date === selectedDate)
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

  const totalInflow = transactionsForDate
    .filter((t) => t.type === 'credit')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalOutflow = transactionsForDate
    .filter((t) => t.type === 'debit')
    .reduce((sum, t) => sum + t.amount, 0);

  const windowStart = addDaysToIsoDate(selectedDate, -6);
  const weekDebits = transactions.filter(
    (t) => t.type === 'debit' && t.date >= windowStart && t.date <= selectedDate
  );
  const weeklyOutflow = weekDebits.reduce((sum, t) => sum + t.amount, 0);

  const uniqueActiveDays = new Set(weekDebits.map((t) => t.date)).size;
  const rollingAvg =
    uniqueActiveDays > 0 ? Math.round(weeklyOutflow / uniqueActiveDays) : 0;

  let burnRate = 0;
  let burnRateBasis: DailyReportData['burnRateBasis'] = 'none';
  if (totalOutflow > 0) {
    burnRate = totalOutflow;
    burnRateBasis = 'today';
  } else if (rollingAvg > 0) {
    burnRate = rollingAvg;
    burnRateBasis = '7-day-avg';
  }

  // Payday calculations anchored to selectedDate (or today)
  const rawDaysToPayday = diffDaysIso(selectedDate, paydayConfig.nextPaydayDate);
  const daysUntilPayday = Math.max(1, rawDaysToPayday);
  const dailySafeCap = Math.round(Math.max(0, balance) / daysUntilPayday);

  let daysUntilBroke: number | null = null;
  let projectedBrokeIsoDate: string | null = null;
  let projectedBrokeDate: string | null = null;

  if (burnRate > 0) {
    if (balance <= 0) {
      daysUntilBroke = 0;
      projectedBrokeIsoDate = selectedDate;
      projectedBrokeDate = formatShortMonthDay(selectedDate);
    } else {
      daysUntilBroke = Math.max(0, Math.floor(balance / burnRate));
      const exactDays = Math.max(1, Math.round(balance / burnRate));
      projectedBrokeIsoDate = addDaysToIsoDate(selectedDate, exactDays);
      projectedBrokeDate = formatShortMonthDay(projectedBrokeIsoDate);
    }
  }

  const isOverCapToday = totalOutflow > dailySafeCap && dailySafeCap >= 0;
  const brokeBeforePayday =
    daysUntilBroke !== null && daysUntilBroke < daysUntilPayday;
  const daysShortfallBeforePayday =
    brokeBeforePayday && daysUntilBroke !== null
      ? Math.max(1, daysUntilPayday - daysUntilBroke)
      : 0;

  const categoryBreakdown: CategoryStat[] = REPORT_CATEGORIES.map((cat) => {
    const matching = transactionsForDate.filter(
      (t) => t.type === 'debit' && t.category === cat
    );
    const amount = matching.reduce((sum, t) => sum + t.amount, 0);
    const percentage =
      totalOutflow > 0 ? Math.round((amount / totalOutflow) * 100) : 0;
    return {
      category: cat,
      amount,
      percentage,
      count: matching.length,
      color: CATEGORY_COLORS[cat],
    };
  })
    .filter(
      (c) =>
        c.amount > 0 ||
        [
          'Food',
          'Transport',
          'Data',
          'Airtime',
          'Bills',
          'Academics',
          'Other',
        ].includes(c.category)
    )
    .sort((a, b) => b.amount - a.amount);

  const formattedPaydayDate = formatMonthDayYear(paydayConfig.nextPaydayDate);
  const formattedPaydayShort = formatShortMonthDay(paydayConfig.nextPaydayDate);

  const smartAdvice = buildAdviceForCategories(
    categoryBreakdown,
    totalOutflow,
    burnRate,
    balance,
    dailySafeCap,
    formattedPaydayShort,
    daysUntilPayday
  );

  return {
    date: selectedDate,
    formattedDate: formatReadableDate(selectedDate),
    totalInflow,
    totalOutflow,
    remainingBalance: balance,
    weeklyBudget,
    weeklyOutflow,
    burnRate,
    burnRateBasis,
    daysUntilBroke,
    projectedBrokeIsoDate,
    projectedBrokeDate,
    nextPaydayDate: paydayConfig.nextPaydayDate,
    formattedPaydayDate,
    expectedPaydayAmount: paydayConfig.expectedAmount,
    paydayLabel: paydayConfig.label,
    daysUntilPayday: Math.max(0, rawDaysToPayday),
    dailySafeCap,
    isOverCapToday,
    brokeBeforePayday,
    daysShortfallBeforePayday,
    categoryBreakdown,
    transactionsForDate,
    smartAdvice,
  };
}

export function createDailyReportPdfDoc(report: DailyReportData): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Branded Emerald Header
  doc.setFillColor(0, 184, 117);
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('CampusPulse Daily Financial Report', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `Report Date: ${report.formattedDate} (${report.date})   |   Demo Mode - Virtual Funds`,
    14,
    24
  );

  // Wallet Summary Cards Row
  let y = 44;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('1. Wallet Summary', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['Remaining Balance', 'Total Inflow', 'Total Outflow', 'Expected Payday Income']],
    body: [
      [
        formatNairaPdf(report.remainingBalance),
        `+${formatNairaPdf(report.totalInflow)}`,
        `-${formatNairaPdf(report.totalOutflow)}`,
        formatNairaPdf(report.expectedPaydayAmount),
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [244, 246, 248], textColor: [71, 85, 105], fontSize: 9 },
    bodyStyles: { fontStyle: 'bold', fontSize: 10, textColor: [15, 23, 42] },
    margin: { left: 14, right: 14 },
  });

  y = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 20;
  y += 10;

  // Payday Cap & Broke Countdown
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('2. Payday Cap & Broke Countdown', 14, y);
  y += 4;

  const runwayText =
    report.burnRate > 0 && report.projectedBrokeDate
      ? report.brokeBeforePayday
        ? `At ${formatNairaPdf(report.burnRate)}/day, you hit NGN 0 on ${
            report.projectedBrokeDate
          } (${report.daysShortfallBeforePayday} days BEFORE your ${
            report.formattedPaydayDate
          } payday).`
        : `On track! Projected runway extends past your ${report.formattedPaydayDate} payday.`
      : 'No outflow recorded on this date.';

  autoTable(doc, {
    startY: y,
    head: [['Next Payday Date', 'Days Left', 'Daily Safe Cap', 'Actual Spend Today']],
    body: [
      [
        report.formattedPaydayDate,
        `${report.daysUntilPayday} days`,
        `${formatNairaPdf(report.dailySafeCap)}/day`,
        `${formatNairaPdf(report.totalOutflow)}`,
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [0, 184, 117], textColor: [255, 255, 255], fontSize: 9 },
    bodyStyles: { fontStyle: 'bold', fontSize: 10, textColor: [15, 23, 42] },
    margin: { left: 14, right: 14 },
  });

  y = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 20;
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(report.brokeBeforePayday ? 190 : 0, report.brokeBeforePayday ? 18 : 143, report.brokeBeforePayday ? 60 : 91);
  const runwayLines = doc.splitTextToSize(`Runway Forecast: ${runwayText}`, pageWidth - 28);
  doc.text(runwayLines, 14, y);
  y += runwayLines.length * 5 + 5;

  // Category Breakdown Table
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('3. Category Breakdown', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['Category', 'Transactions', 'Amount', 'Share (%)']],
    body: report.categoryBreakdown.map((c) => [
      c.category,
      String(c.count),
      formatNairaPdf(c.amount),
      `${c.percentage}%`,
    ]),
    theme: 'striped',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 9 },
    bodyStyles: { fontSize: 9.5 },
    margin: { left: 14, right: 14 },
  });

  y = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 30;
  y += 10;

  // Itemized Transactions Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('4. Itemized Transactions', 14, y);
  y += 4;

  if (report.transactionsForDate.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text('No transactions recorded for this date.', 14, y + 4);
    y += 12;
  } else {
    autoTable(doc, {
      startY: y,
      head: [['Ref ID', 'Description', 'Category', 'Type', 'Amount']],
      body: report.transactionsForDate.map((tx) => [
        tx.referenceId,
        tx.description,
        tx.category,
        tx.type.toUpperCase(),
        `${tx.type === 'credit' ? '+' : '-'}${formatNairaPdf(tx.amount)}`,
      ]),
      theme: 'striped',
      headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      margin: { left: 14, right: 14 },
    });
    y = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 25;
    y += 10;
  }

  // Personalized Smart Cost-Cutting Review
  if (y > 250) {
    doc.addPage();
    y = 20;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('5. Smart Cost-Cutting Review', 14, y);
  y += 5;

  doc.setFillColor(244, 246, 248);
  const adviceClean = report.smartAdvice.recommendation.replace(/₦/g, 'NGN ');
  const headlineClean = report.smartAdvice.headline.replace(/₦/g, 'NGN ');
  const wrappedAdvice = doc.splitTextToSize(adviceClean, pageWidth - 36);
  const boxHeight = 14 + wrappedAdvice.length * 5;
  doc.roundedRect(14, y, pageWidth - 28, boxHeight, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(0, 143, 91);
  doc.text(headlineClean, 18, y + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  doc.text(wrappedAdvice, 18, y + 13);

  return doc;
}

export function downloadDailyReportPdf(report: DailyReportData): void {
  const doc = createDailyReportPdfDoc(report);
  doc.save(`CampusPulse-Report-${report.date}.pdf`);
}

export function exportDailyReportCsv(report: DailyReportData): void {
  const escapeCsv = (val: string | number) => {
    const str = String(val);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines: string[] = [];
  lines.push('CampusPulse Daily Financial Report');
  lines.push(`Report Date,${escapeCsv(report.formattedDate)} (${report.date})`);
  lines.push(`Remaining Wallet Balance,${report.remainingBalance}`);
  lines.push(`Total Inflow,${report.totalInflow}`);
  lines.push(`Total Outflow,${report.totalOutflow}`);
  lines.push(`Next Payday Date,${report.formattedPaydayDate} (${report.nextPaydayDate})`);
  lines.push(`Days Until Payday,${report.daysUntilPayday}`);
  lines.push(`Expected Payday Income,${report.expectedPaydayAmount}`);
  lines.push(`Daily Safe Spending Cap,${report.dailySafeCap}`);
  lines.push(
    `Broke Countdown Forecast,${
      report.daysUntilBroke !== null
        ? `${report.daysUntilBroke} days (${report.projectedBrokeDate})`
        : 'N/A'
    }`
  );
  lines.push(
    `Cost-Cutting Summary,${escapeCsv(report.smartAdvice.recommendation)}`
  );
  lines.push('');
  lines.push('Category Breakdown');
  lines.push('Category,Amount (NGN),Share (%),Transactions');
  report.categoryBreakdown.forEach((cat) => {
    lines.push(`${cat.category},${cat.amount},${cat.percentage}%,${cat.count}`);
  });
  lines.push('');
  lines.push('Itemized Transactions');
  lines.push('Ref ID,Date,Time,Status,Type,Category,Description,Amount (NGN)');
  report.transactionsForDate.forEach((tx) => {
    const timeStr = new Date(tx.timestamp).toLocaleTimeString('en-NG', {
      hour: '2-digit',
      minute: '2-digit',
    });
    lines.push(
      [
        tx.referenceId,
        tx.date,
        timeStr,
        tx.status,
        tx.type.toUpperCase(),
        tx.category,
        escapeCsv(tx.description),
        tx.type === 'credit' ? tx.amount : -tx.amount,
      ].join(',')
    );
  });

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `CampusPulse-Report-${report.date}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadTransactionReceiptFile(tx: Transaction): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(0, 184, 117);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('CampusPulse Transaction Receipt', 12, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Demo Mode - Virtual Funds', 12, 19);

  const timeStr = new Date(tx.timestamp).toLocaleString('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const rows: [string, string][] = [
    ['Status', tx.status],
    ['Reference ID', tx.referenceId],
    ['Date & Time', timeStr],
    ['Type', tx.type === 'credit' ? 'Credit (Inflow)' : 'Debit (Outflow)'],
    ['Amount', `${tx.type === 'credit' ? '+' : '-'}${formatNairaPdf(tx.amount)}`],
    ['Category', tx.category],
    ['Description', tx.description],
  ];

  if (tx.meta?.network) rows.push(['Network', tx.meta.network]);
  if (tx.meta?.phone) rows.push(['Phone Number', tx.meta.phone]);
  if (tx.meta?.planName) rows.push(['Data Plan', tx.meta.planName]);
  if (tx.meta?.cashback) rows.push(['Demo Cashback', `+${formatNairaPdf(tx.meta.cashback)}`]);
  if (tx.meta?.bankName) rows.push(['Bank', tx.meta.bankName]);
  if (tx.meta?.accountNumber) rows.push(['Account Number', tx.meta.accountNumber]);
  if (tx.meta?.accountName) rows.push(['Account Name', tx.meta.accountName]);
  if (tx.meta?.disco) rows.push(['Disco', `${tx.meta.disco} (${tx.meta.meterType ?? 'Prepaid'})`]);
  if (tx.meta?.meterNumber) rows.push(['Meter Number', tx.meta.meterNumber]);
  if (tx.meta?.meterToken) rows.push(['Meter Token', tx.meta.meterToken]);

  autoTable(doc, {
    startY: 34,
    head: [['Receipt Field', 'Details']],
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 9 },
    bodyStyles: { fontSize: 9.5, textColor: [15, 23, 42] },
    margin: { left: 12, right: 12 },
  });

  doc.save(`CampusPulse-Receipt-${tx.referenceId}.pdf`);
}
