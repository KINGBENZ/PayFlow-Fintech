import { useMemo, useState } from 'react';
import {
  formatCompactMoney,
  formatMoney,
  HISTORICAL_CASHFLOW_BASE,
  MONTHLY_OPERATING_COSTS_USD,
} from '../data/initialData';
import { CurrencyCode, Invoice, MonthlyCashflowPoint } from '../types/payflow';

interface CashflowChartProps {
  invoices: Invoice[];
  currency: CurrencyCode;
}

type SeriesFilter = 'all' | 'collected' | 'pending';

export function CashflowChart({ invoices, currency }: CashflowChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [seriesFilter, setSeriesFilter] = useState<SeriesFilter>('all');

  const data: MonthlyCashflowPoint[] = useMemo(() => {
    const decCollectedUsd = invoices
      .filter((inv) => inv.status === 'Paid')
      .reduce((sum, inv) => sum + inv.totalUsd, 0);

    const decPendingUsd = invoices
      .filter((inv) => inv.status === 'Pending' || inv.status === 'Overdue')
      .reduce((sum, inv) => sum + inv.totalUsd, 0);

    return [
      ...HISTORICAL_CASHFLOW_BASE,
      {
        monthKey: '2026-12',
        label: 'Dec',
        fullLabel: 'December 2026',
        collectedUsd: decCollectedUsd,
        pendingUsd: decPendingUsd,
        expensesUsd: MONTHLY_OPERATING_COSTS_USD,
      },
    ];
  }, [invoices]);

  const sixMonthCollectedUsd = useMemo(
    () => data.reduce((sum, item) => sum + item.collectedUsd, 0),
    [data]
  );

  const sixMonthPendingUsd = useMemo(
    () => data.reduce((sum, item) => sum + item.pendingUsd, 0),
    [data]
  );

  const svgWidth = 820;
  const svgHeight = 340;
  const padLeft = 72;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 46;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;

  const maxValueUsd = useMemo(() => {
    const rawMax = Math.max(
      ...data.map((d) => {
        if (seriesFilter === 'collected') return d.collectedUsd;
        if (seriesFilter === 'pending') return d.pendingUsd;
        return Math.max(d.collectedUsd, d.pendingUsd);
      }),
      10000
    );
    const step = rawMax > 40000 ? 15000 : 10000;
    return Math.ceil((rawMax * 1.15) / step) * step;
  }, [data, seriesFilter]);

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => maxValueUsd * ratio);
  const slotWidth = plotWidth / data.length;
  const barWidth = seriesFilter === 'all' ? 30 : 44;
  const barGap = 8;

  const activePoint = activeIndex !== null ? data[activeIndex] : null;

  return (
    <section
      id="cashflow"
      aria-label="Monthly Cashflow Chart"
      className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_24px_-12px_rgba(15,23,42,0.08)]"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-[#E5E7EB]">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#0F172A] tracking-tight">
            Monthly Cashflow
          </h2>
          <p className="text-sm text-[#64748B] mt-0.5">
            6-month collected revenue vs. pending receivables (Jul – Dec 2026)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-5 text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full bg-[#6D28D9] shrink-0"
                aria-hidden="true"
              />
              <span className="text-[#475569]">Collected</span>
              <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                {formatMoney(sixMonthCollectedUsd, currency, { decimals: 0 })}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full bg-[#C4B5FD] shrink-0"
                aria-hidden="true"
              />
              <span className="text-[#475569]">Pending</span>
              <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                {formatMoney(sixMonthPendingUsd, currency, { decimals: 0 })}
              </span>
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter cashflow series"
            className="flex items-center p-1 bg-[#F4F5F8] border border-[#E5E7EB] rounded-full"
          >
            {(
              [
                { id: 'all', label: 'Both' },
                { id: 'collected', label: 'Collected' },
                { id: 'pending', label: 'Pending' },
              ] as const
            ).map((option) => {
              const active = seriesFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSeriesFilter(option.id)}
                  aria-pressed={active}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#0F172A] font-semibold shadow-xs border border-[#E5E7EB]'
                      : 'text-[#64748B] hover:text-[#0F172A] border border-transparent'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="relative mt-5">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto min-h-[240px] sm:min-h-[300px] overflow-visible select-none"
          role="img"
          aria-label="Interactive bar chart comparing collected revenue and pending invoices over 6 months"
        >
          <defs>
            <linearGradient id="grad-collected" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#4C1D95" />
            </linearGradient>
            <linearGradient id="grad-collected-hover" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#5B21B6" />
            </linearGradient>
            <linearGradient id="grad-pending" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DDD6FE" />
              <stop offset="100%" stopColor="#C4B5FD" />
            </linearGradient>
            <linearGradient id="grad-pending-hover" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C4B5FD" />
              <stop offset="100%" stopColor="#A78BFA" />
            </linearGradient>
          </defs>

          {yTicks.map((tickVal, idx) => {
            const y = padTop + plotHeight - (tickVal / maxValueUsd) * plotHeight;
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={svgWidth - padRight}
                  y2={y}
                  stroke={idx === 0 ? '#CBD5E1' : '#E5E7EB'}
                  strokeWidth="1"
                  strokeDasharray={idx === 0 ? undefined : '4 4'}
                />
                <text
                  x={padLeft - 12}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#64748B] text-[12px] font-mono tabular-nums"
                >
                  {formatCompactMoney(tickVal, currency)}
                </text>
              </g>
            );
          })}

          {data.map((point, index) => {
            const slotX = padLeft + index * slotWidth;
            const centerX = slotX + slotWidth / 2;
            const isActive = activeIndex === index;

            const collectedHeight = (point.collectedUsd / maxValueUsd) * plotHeight;
            const pendingHeight = (point.pendingUsd / maxValueUsd) * plotHeight;

            const collectedY = padTop + plotHeight - collectedHeight;
            const pendingY = padTop + plotHeight - pendingHeight;

            const showCollected = seriesFilter === 'all' || seriesFilter === 'collected';
            const showPending = seriesFilter === 'all' || seriesFilter === 'pending';

            const collectedX =
              seriesFilter === 'all'
                ? centerX - barWidth - barGap / 2
                : centerX - barWidth / 2;
            const pendingX =
              seriesFilter === 'all' ? centerX + barGap / 2 : centerX - barWidth / 2;

            return (
              <g
                key={point.monthKey}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
                onClick={() =>
                  setActiveIndex((prev) => (prev === index ? null : index))
                }
                onFocus={() => setActiveIndex(index)}
                onBlur={() => setActiveIndex(null)}
                tabIndex={0}
                className="outline-none cursor-pointer"
                aria-label={`${point.fullLabel}: Collected ${formatMoney(
                  point.collectedUsd,
                  currency
                )}, Pending ${formatMoney(point.pendingUsd, currency)}`}
              >
                <rect
                  x={slotX + 8}
                  y={padTop}
                  width={slotWidth - 16}
                  height={plotHeight}
                  rx="10"
                  fill={isActive ? '#F4F5F8' : 'transparent'}
                  className="transition-colors duration-150"
                />

                {showCollected && (
                  <rect
                    x={collectedX}
                    y={collectedY}
                    width={barWidth}
                    height={Math.max(collectedHeight, 3)}
                    rx="7"
                    fill={
                      isActive ? 'url(#grad-collected-hover)' : 'url(#grad-collected)'
                    }
                  />
                )}

                {showPending && (
                  <rect
                    x={pendingX}
                    y={pendingY}
                    width={barWidth}
                    height={Math.max(pendingHeight, 3)}
                    rx="7"
                    fill={isActive ? 'url(#grad-pending-hover)' : 'url(#grad-pending)'}
                  />
                )}

                <text
                  x={centerX}
                  y={svgHeight - 14}
                  textAnchor="middle"
                  className={`text-[13px] font-medium transition-colors ${
                    isActive ? 'fill-[#6D28D9] font-semibold' : 'fill-[#334155]'
                  }`}
                >
                  {point.label}
                  {index === data.length - 1 ? ' (Live)' : ''}
                </text>
              </g>
            );
          })}
        </svg>

        {activePoint && activeIndex !== null && (
          <div
            role="tooltip"
            style={{
              left: `${((activeIndex + 0.5) / data.length) * 100}%`,
            }}
            className={`pointer-events-none absolute top-2 z-20 w-64 bg-white border border-[#E5E7EB] shadow-[0_10px_30px_-8px_rgba(15,23,42,0.18)] rounded-xl p-3.5 transition-opacity duration-150 ${
              activeIndex >= data.length - 2
                ? '-translate-x-full -ml-2'
                : activeIndex <= 1
                  ? 'translate-x-0 ml-2'
                  : '-translate-x-1/2'
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2 mb-2.5">
              <span className="font-display text-xs font-semibold text-[#0F172A]">
                {activePoint.fullLabel}
              </span>
              {activeIndex === data.length - 1 && (
                <span className="px-2 py-0.5 rounded-full bg-[#F5F3FF] text-[#6D28D9] text-[10px] font-semibold">
                  Live
                </span>
              )}
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#475569]">
                  <span className="w-2 h-2 rounded-full bg-[#6D28D9]" aria-hidden="true" />
                  Collected Revenue
                </span>
                <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                  {formatMoney(activePoint.collectedUsd, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[#475569]">
                  <span className="w-2 h-2 rounded-full bg-[#C4B5FD]" aria-hidden="true" />
                  Pending Invoices
                </span>
                <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                  {formatMoney(activePoint.pendingUsd, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#F4F5F8]">
                <span className="text-[#475569] font-medium">Net Cashflow</span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    activePoint.collectedUsd - activePoint.expensesUsd >= 0
                      ? 'text-[#16A34A]'
                      : 'text-[#DC2626]'
                  }`}
                >
                  {formatMoney(activePoint.collectedUsd - activePoint.expensesUsd, currency)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
