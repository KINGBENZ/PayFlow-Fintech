import { Plus } from 'lucide-react';
import { CURRENCIES } from '../data/initialData';
import { CurrencyCode, NavSection } from '../types/payflow';

interface NavbarProps {
  activeSection: NavSection;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onOpenBuilder: () => void;
}

const CURRENCY_ORDER: CurrencyCode[] = ['USD', 'GBP', 'EUR', 'NGN'];

const SECTION_LABELS: Record<NavSection, string> = {
  overview: 'Overview',
  invoices: 'Invoices',
  clients: 'Clients',
  'payment-links': 'Payment Links',
  analytics: 'Analytics',
  settings: 'Settings',
};

export function Navbar({
  activeSection,
  currency,
  onCurrencyChange,
  onOpenBuilder,
}: NavbarProps) {
  return (
    <header className="bg-white border-b border-[#E5E7EB] lg:sticky lg:top-0 z-20">
      {/* Primary Top Row */}
      <div className="px-4 sm:px-6 lg:px-8 h-14 lg:h-16 flex items-center justify-between gap-3">
        {/* Mobile Brand Mark / Desktop Breadcrumb */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <svg
              width="26"
              height="26"
              viewBox="0 0 28 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="28" height="28" rx="8" fill="#6D28D9" />
              <path
                d="M8.5 19.5V8.5H15.25C17.4591 8.5 19.25 10.2909 19.25 12.5C19.25 14.7091 17.4591 16.5 15.25 16.5H11.5"
                stroke="white"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M13 13.5H19.5"
                stroke="#DDD6FE"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-display text-base font-bold tracking-tight text-[#0F172A]">
              PayFlow
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-sm min-w-0">
            <span className="text-[#64748B] font-medium">PayFlow</span>
            <span className="text-[#CBD5E1]" aria-hidden="true">
              /
            </span>
            <span className="font-display font-semibold text-[#0F172A] truncate">
              {SECTION_LABELS[activeSection]}
            </span>
          </div>
        </div>

        {/* Right Controls: Desktop Currency Switcher + Responsive CTA */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Desktop / Tablet Currency Segmented Pill Bar */}
          <div
            role="group"
            aria-label="Display currency"
            className="hidden sm:flex items-center p-1 bg-[#F4F5F8] border border-[#E5E7EB] rounded-full"
          >
            {CURRENCY_ORDER.map((code) => {
              const active = currency === code;
              const cfg = CURRENCIES[code];
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onCurrencyChange(code)}
                  aria-pressed={active}
                  title={`Switch currency to ${cfg.label} (${cfg.code})`}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
                    active
                      ? 'bg-white text-[#6D28D9] font-semibold shadow-xs border border-[#E5E7EB]'
                      : 'text-[#475569] hover:text-[#0F172A] border border-transparent'
                  }`}
                >
                  <span className="font-mono">{cfg.symbol}</span> {code}
                </button>
              );
            })}
          </div>

          {/* Primary CTA: compact "+ New" on mobile, "+ Create Invoice" on desktop */}
          <button
            type="button"
            onClick={onOpenBuilder}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white bg-[#6D28D9] hover:bg-[#7C3AED] active:bg-[#5B21B6] rounded-xl shadow-[0_1px_2px_rgba(109,40,217,0.3)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">New</span>
            <span className="hidden sm:inline">Create Invoice</span>
          </button>
        </div>
      </div>

      {/* Mobile Currency Switcher Row */}
      <div className="sm:hidden px-4 pb-3 pt-0.5">
        <div
          role="group"
          aria-label="Display currency mobile"
          className="grid grid-cols-4 gap-1 p-1 bg-[#F4F5F8] border border-[#E5E7EB] rounded-full"
        >
          {CURRENCY_ORDER.map((code) => {
            const active = currency === code;
            const cfg = CURRENCIES[code];
            return (
              <button
                key={code}
                type="button"
                onClick={() => onCurrencyChange(code)}
                aria-pressed={active}
                className={`py-1.5 text-xs font-medium rounded-full transition-all whitespace-nowrap text-center cursor-pointer ${
                  active
                    ? 'bg-white text-[#6D28D9] font-semibold shadow-xs border border-[#E5E7EB]'
                    : 'text-[#475569] border border-transparent'
                }`}
              >
                <span className="font-mono">{cfg.symbol}</span> {code}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
