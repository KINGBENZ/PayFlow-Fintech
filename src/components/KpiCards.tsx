import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { formatMoney, MONTHLY_OPERATING_COSTS_USD } from '../data/initialData';
import { CurrencyCode, Invoice } from '../types/payflow';

interface KpiCardsProps {
  invoices: Invoice[];
  currency: CurrencyCode;
}

function MiniSparkline({
  points,
  stroke,
  fillId,
  fillTop,
}: {
  points: number[];
  stroke: string;
  fillId: string;
  fillTop: string;
}) {
  const w = 100;
  const h = 28;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;

  const coords = points.map((val, idx) => {
    const x = (idx / (points.length - 1)) * w;
    const y = h - 4 - ((val - min) / span) * (h - 8);
    return { x, y };
  });

  const linePath = coords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${w} ${h} L 0 ${h} Z`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-full h-7 overflow-visible"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fillTop} stopOpacity="0.28" />
          <stop offset="100%" stopColor={fillTop} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${fillId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function KpiCards({ invoices, currency }: KpiCardsProps) {
  const paidInvoices = invoices.filter((inv) => inv.status === 'Paid');
  const pendingInvoices = invoices.filter((inv) => inv.status === 'Pending');
  const overdueInvoices = invoices.filter((inv) => inv.status === 'Overdue');

  const totalCollectedUsd = paidInvoices.reduce((sum, inv) => sum + inv.totalUsd, 0);
  const pendingPayoutsUsd = pendingInvoices.reduce((sum, inv) => sum + inv.totalUsd, 0);
  const overdueUsd = overdueInvoices.reduce((sum, inv) => sum + inv.totalUsd, 0);

  const totalBilledUsd = totalCollectedUsd + pendingPayoutsUsd + overdueUsd;
  const netMonthlyCashflowUsd = totalCollectedUsd - MONTHLY_OPERATING_COSTS_USD;
  const collectionRatePct =
    totalBilledUsd > 0 ? Math.round((totalCollectedUsd / totalBilledUsd) * 100) : 0;
  const overdueSharePct =
    totalBilledUsd > 0 ? Math.round((overdueUsd / totalBilledUsd) * 100) : 0;

  return (
    <section id="overview" aria-label="Key Financial Metrics">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* 1. Hero Gradient Card: Total Collected */}
        <div
          style={{
            background: 'linear-gradient(135deg, #4C1D95 0%, #6D28D9 60%, #7C3AED 100%)',
          }}
          className="relative overflow-hidden rounded-2xl p-4 sm:p-5 text-white shadow-[0_6px_20px_-6px_rgba(109,40,217,0.55),0_2px_6px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-3"
        >
          <div
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(circle, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 70%)',
            }}
            className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full"
          />

          <div className="relative flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-violet-100 leading-tight">
              Total Collected
            </span>
            <span className="w-8 h-8 rounded-xl bg-emerald-400/20 border border-emerald-300/30 flex items-center justify-center text-emerald-200 shrink-0">
              <Wallet className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>

          <div className="relative">
            <div className="font-display text-lg sm:text-2xl font-bold tracking-tight text-white tabular-nums truncate">
              {formatMoney(totalCollectedUsd, currency)}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 text-emerald-200 tabular-nums">
                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                +14.2%
              </span>
              <span className="text-[11px] text-violet-200 truncate">
                {paidInvoices.length} settled
              </span>
            </div>
          </div>

          <div className="relative pt-1">
            <MiniSparkline
              points={[24, 29, 27, 33, 37, Math.max(28, Math.round(totalCollectedUsd / 1000))]}
              stroke="#FFFFFF"
              fillId="spark-hero"
              fillTop="#FFFFFF"
            />
          </div>
        </div>

        {/* 2. Pending Payouts */}
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_24px_-12px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-[#475569] leading-tight">
              Pending Payouts
            </span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shrink-0">
              <Clock className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>

          <div>
            <div className="font-display text-lg sm:text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums truncate">
              {formatMoney(pendingPayoutsUsd, currency)}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/70 tabular-nums">
                <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                +6.4%
              </span>
              <span className="text-[11px] text-[#64748B] truncate">
                {pendingInvoices.length} awaiting
              </span>
            </div>
          </div>

          <div className="pt-1">
            <MiniSparkline
              points={[14, 18, 15, 22, 19, Math.max(8, Math.round(pendingPayoutsUsd / 1000))]}
              stroke="#D97706"
              fillId="spark-pending"
              fillTop="#F59E0B"
            />
          </div>
        </div>

        {/* 3. Overdue Invoices */}
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_24px_-12px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-[#475569] leading-tight">
              Overdue Invoices
            </span>
            <span className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>

          <div>
            <div className="font-display text-lg sm:text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums truncate">
              {formatMoney(overdueUsd, currency)}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                  overdueInvoices.length > 0
                    ? 'bg-rose-50 text-rose-700 border border-rose-200/70'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                }`}
              >
                {overdueInvoices.length > 0 ? (
                  <>
                    <ArrowDownRight className="w-3 h-3" aria-hidden="true" />
                    -11.5%
                  </>
                ) : (
                  '0.0%'
                )}
              </span>
              <span className="text-[11px] text-[#64748B] truncate">
                {overdueInvoices.length > 0
                  ? `${overdueInvoices.length} past due`
                  : 'All settled'}
              </span>
            </div>
          </div>

          <div className="pt-2 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#64748B]">
              <span>Share of ledger</span>
              <span className="font-mono tabular-nums font-medium text-[#0F172A]">
                {overdueSharePct}%
              </span>
            </div>
            <div className="h-1.5 w-full bg-[#F4F5F8] rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-500 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(overdueSharePct, overdueInvoices.length > 0 ? 6 : 0))}%` }}
              />
            </div>
          </div>
        </div>

        {/* 4. Net Cashflow */}
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_24px_-12px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-[#475569] leading-tight">
              Net Cashflow
            </span>
            <span className="w-8 h-8 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center text-[#6D28D9] shrink-0">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>

          <div>
            <div className="font-display text-lg sm:text-2xl font-bold tracking-tight text-[#0F172A] tabular-nums truncate">
              {formatMoney(netMonthlyCashflowUsd, currency)}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                  netMonthlyCashflowUsd >= 0
                    ? 'bg-violet-50 text-[#6D28D9] border border-violet-200/70'
                    : 'bg-rose-50 text-rose-700 border border-rose-200/70'
                }`}
              >
                {netMonthlyCashflowUsd >= 0 ? (
                  <>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    +18.6%
                  </>
                ) : (
                  <>
                    <ArrowDownRight className="w-3 h-3" aria-hidden="true" />
                    -4.2%
                  </>
                )}
              </span>
              <span className="text-[11px] text-[#64748B] truncate">
                {collectionRatePct}% collected
              </span>
            </div>
          </div>

          <div className="pt-1">
            <MiniSparkline
              points={[16, 21, 19, 25, 28, Math.max(10, Math.round(netMonthlyCashflowUsd / 1000))]}
              stroke="#7C3AED"
              fillId="spark-net"
              fillTop="#7C3AED"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
