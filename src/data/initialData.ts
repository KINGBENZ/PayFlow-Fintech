import { CurrencyCode, Invoice, MonthlyCashflowPoint } from '../types/payflow';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rateFromUsd: number;
  locale: string;
  label: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: {
    code: 'USD',
    symbol: '$',
    rateFromUsd: 1,
    locale: 'en-US',
    label: 'US Dollar',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    rateFromUsd: 0.79,
    locale: 'en-GB',
    label: 'British Pound',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    rateFromUsd: 0.92,
    locale: 'en-IE',
    label: 'Euro',
  },
  NGN: {
    code: 'NGN',
    symbol: '₦',
    rateFromUsd: 1580,
    locale: 'en-NG',
    label: 'Nigerian Naira',
  },
};

export function convertFromUsd(amountUsd: number, currency: CurrencyCode): number {
  return amountUsd * CURRENCIES[currency].rateFromUsd;
}

export function convertToUsd(amountInCurrency: number, currency: CurrencyCode): number {
  return amountInCurrency / CURRENCIES[currency].rateFromUsd;
}

export function formatMoney(
  amountUsd: number,
  currency: CurrencyCode,
  options?: { decimals?: number }
): string {
  const cfg = CURRENCIES[currency];
  const converted = convertFromUsd(amountUsd, currency);
  const decimals = options?.decimals ?? (currency === 'NGN' ? 0 : 2);

  return `${cfg.symbol}${converted.toLocaleString(cfg.locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatCompactMoney(amountUsd: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency];
  const converted = convertFromUsd(amountUsd, currency);
  const abs = Math.abs(converted);
  const sign = converted < 0 ? '-' : '';

  if (abs >= 1_000_000) {
    return `${sign}${cfg.symbol}${(abs / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${cfg.symbol}${(abs / 1_000).toFixed(abs >= 10_000 ? 0 : 1)}k`;
  }
  return `${sign}${cfg.symbol}${Math.round(abs)}`;
}

export const MONTHLY_OPERATING_COSTS_USD = 8400;

export const HISTORICAL_CASHFLOW_BASE: MonthlyCashflowPoint[] = [
  {
    monthKey: '2026-07',
    label: 'Jul',
    fullLabel: 'July 2026',
    collectedUsd: 24800,
    pendingUsd: 6400,
    expensesUsd: 8100,
  },
  {
    monthKey: '2026-08',
    label: 'Aug',
    fullLabel: 'August 2026',
    collectedUsd: 29400,
    pendingUsd: 8200,
    expensesUsd: 8300,
  },
  {
    monthKey: '2026-09',
    label: 'Sep',
    fullLabel: 'September 2026',
    collectedUsd: 26900,
    pendingUsd: 9100,
    expensesUsd: 8000,
  },
  {
    monthKey: '2026-10',
    label: 'Oct',
    fullLabel: 'October 2026',
    collectedUsd: 33600,
    pendingUsd: 7800,
    expensesUsd: 8600,
  },
  {
    monthKey: '2026-11',
    label: 'Nov',
    fullLabel: 'November 2026',
    collectedUsd: 36800,
    pendingUsd: 11200,
    expensesUsd: 8500,
  },
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'inv-1046',
    invoiceNumber: 'INV-1046',
    clientName: 'Northstar Studio',
    clientEmail: 'billing@northstar.studio',
    issuedDate: '2026-12-10',
    dueDate: '2026-12-24',
    lineItems: [
      {
        id: 'li-1',
        description: 'Design System Architecture & Component Tokens',
        quantity: 1,
        unitPriceUsd: 11200,
      },
      {
        id: 'li-2',
        description: 'Figma-to-React Handoff Workshop (3 Sessions)',
        quantity: 3,
        unitPriceUsd: 1200,
      },
    ],
    taxRate: 0,
    subtotalUsd: 14800,
    taxUsd: 0,
    totalUsd: 14800,
    status: 'Pending',
    paymentLink: 'https://payflow.app/pay/inv-1046-nrth',
  },
  {
    id: 'inv-1045',
    invoiceNumber: 'INV-1045',
    clientName: 'Meridian Health Tech',
    clientEmail: 'ap@meridianhealth.io',
    issuedDate: '2026-12-02',
    dueDate: '2026-12-16',
    lineItems: [
      {
        id: 'li-3',
        description: 'Patient Portal Frontend Re-architecture',
        quantity: 1,
        unitPriceUsd: 18500,
      },
      {
        id: 'li-4',
        description: 'WCAG AA Accessibility Remediation & Audit',
        quantity: 1,
        unitPriceUsd: 3900,
      },
    ],
    taxRate: 0,
    subtotalUsd: 22400,
    taxUsd: 0,
    totalUsd: 22400,
    status: 'Paid',
    paymentLink: 'https://payflow.app/pay/inv-1045-mrdn',
    paidAt: '2026-12-11',
  },
  {
    id: 'inv-1044',
    invoiceNumber: 'INV-1044',
    clientName: 'Kestrel Logistics',
    clientEmail: 'finance@kestrellogistics.com',
    issuedDate: '2026-11-20',
    dueDate: '2026-12-04',
    lineItems: [
      {
        id: 'li-5',
        description: 'Live Dispatch Telemetry Dashboard Sprint',
        quantity: 1,
        unitPriceUsd: 8935.19,
      },
    ],
    taxRate: 8,
    subtotalUsd: 8935.19,
    taxUsd: 714.81,
    totalUsd: 9650,
    status: 'Overdue',
    paymentLink: 'https://payflow.app/pay/inv-1044-kstl',
  },
  {
    id: 'inv-1043',
    invoiceNumber: 'INV-1043',
    clientName: 'Solace Architecture',
    clientEmail: 'accounts@solacearch.co',
    issuedDate: '2026-11-18',
    dueDate: '2026-12-02',
    lineItems: [
      {
        id: 'li-6',
        description: 'Editorial Portfolio & Interactive Monograph',
        quantity: 1,
        unitPriceUsd: 14200,
      },
      {
        id: 'li-7',
        description: 'Custom WebGL Project Viewer Module',
        quantity: 1,
        unitPriceUsd: 4000,
      },
    ],
    taxRate: 0,
    subtotalUsd: 18200,
    taxUsd: 0,
    totalUsd: 18200,
    status: 'Paid',
    paymentLink: 'https://payflow.app/pay/inv-1043-slce',
    paidAt: '2026-11-30',
  },
  {
    id: 'inv-1042',
    invoiceNumber: 'INV-1042',
    clientName: 'Vespera Cloud Systems',
    clientEmail: 'invoices@vesperacloud.dev',
    issuedDate: '2026-12-12',
    dueDate: '2026-12-28',
    lineItems: [
      {
        id: 'li-8',
        description: 'API Developer Console & Webhook Inspector UI',
        quantity: 1,
        unitPriceUsd: 11500,
      },
    ],
    taxRate: 0,
    subtotalUsd: 11500,
    taxUsd: 0,
    totalUsd: 11500,
    status: 'Pending',
    paymentLink: 'https://payflow.app/pay/inv-1042-vspr',
  },
  {
    id: 'inv-1041',
    invoiceNumber: 'INV-1041',
    clientName: 'Harbor & Co. Advisory',
    clientEmail: 'treasury@harboradvisory.com',
    issuedDate: '2026-11-14',
    dueDate: '2026-11-28',
    lineItems: [
      {
        id: 'li-9',
        description: 'Q4 LP Reporting Data Visualization Suite',
        quantity: 1,
        unitPriceUsd: 6900,
      },
    ],
    taxRate: 0,
    subtotalUsd: 6900,
    taxUsd: 0,
    totalUsd: 6900,
    status: 'Overdue',
    paymentLink: 'https://payflow.app/pay/inv-1041-hrbr',
  },
];

export function generatePaymentSlug(invoiceNumber: string): string {
  const randomSuffix = Math.random().toString(36).substring(2, 6);
  return `https://payflow.app/pay/${invoiceNumber.toLowerCase()}-${randomSuffix}`;
}

export function getClientInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'CL';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

const AVATAR_PALETTES = [
  'bg-violet-100 text-violet-700 border-violet-200',
  'bg-sky-100 text-sky-700 border-sky-200',
  'bg-emerald-100 text-emerald-700 border-emerald-200',
  'bg-amber-100 text-amber-800 border-amber-200',
  'bg-rose-100 text-rose-700 border-rose-200',
  'bg-indigo-100 text-indigo-700 border-indigo-200',
];

export function getAvatarPalette(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length];
}
