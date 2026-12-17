import { Check, Copy, Eye, Link2, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CURRENCIES,
  formatMoney,
  getAvatarPalette,
  getClientInitials,
} from '../data/initialData';
import { CurrencyCode, Invoice, WorkspaceSettings } from '../types/payflow';
import { CashflowChart } from './CashflowChart';

interface ClientsViewProps {
  invoices: Invoice[];
  currency: CurrencyCode;
  onOpenBuilder: () => void;
  onSelectInvoice: (inv: Invoice) => void;
}

export function ClientsView({
  invoices,
  currency,
  onOpenBuilder,
  onSelectInvoice,
}: ClientsViewProps) {
  const clients = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        email: string;
        totalUsd: number;
        paidUsd: number;
        openUsd: number;
        invoiceCount: number;
        latestInvoice: Invoice;
      }
    >();

    for (const inv of invoices) {
      const existing = map.get(inv.clientEmail);
      const isPaid = inv.status === 'Paid';
      if (!existing) {
        map.set(inv.clientEmail, {
          name: inv.clientName,
          email: inv.clientEmail,
          totalUsd: inv.totalUsd,
          paidUsd: isPaid ? inv.totalUsd : 0,
          openUsd: isPaid ? 0 : inv.totalUsd,
          invoiceCount: 1,
          latestInvoice: inv,
        });
      } else {
        existing.totalUsd += inv.totalUsd;
        existing.paidUsd += isPaid ? inv.totalUsd : 0;
        existing.openUsd += isPaid ? 0 : inv.totalUsd;
        existing.invoiceCount += 1;
      }
    }

    return Array.from(map.values());
  }, [invoices]);

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {clients.map((client) => {
          const initials = getClientInitials(client.name);
          const avatarStyle = getAvatarPalette(client.name);
          return (
            <div
              key={client.email}
              className="bg-white border border-[#E5E7EB] rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_24px_-12px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full border font-display text-xs font-bold flex items-center justify-center shrink-0 ${avatarStyle}`}
                  >
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-semibold text-[#0F172A] truncate">
                      {client.name}
                    </h3>
                    <p className="text-xs text-[#64748B] truncate">{client.email}</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-[#64748B] shrink-0">
                  {client.invoiceCount} inv
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E5E7EB]">
                <div>
                  <div className="text-[11px] text-[#64748B]">Settled</div>
                  <div className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums mt-0.5">
                    {formatMoney(client.paidUsd, currency)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#64748B]">Open Balance</div>
                  <div
                    className={`font-mono text-sm font-semibold tabular-nums mt-0.5 ${
                      client.openUsd > 0 ? 'text-[#B45309]' : 'text-[#15803D]'
                    }`}
                  >
                    {formatMoney(client.openUsd, currency)}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onSelectInvoice(client.latestInvoice)}
                  className="text-xs font-medium text-[#475569] hover:text-[#0F172A] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  Latest ({client.latestInvoice.invoiceNumber})
                </button>
                <button
                  type="button"
                  onClick={onOpenBuilder}
                  className="text-xs font-semibold text-[#6D28D9] hover:text-[#7C3AED] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Bill Client
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface PaymentLinksViewProps {
  invoices: Invoice[];
  currency: CurrencyCode;
  onCopyLink: (link: string, invoiceNumber: string) => void;
  onSelectInvoice: (inv: Invoice) => void;
  onOpenBuilder: () => void;
}

export function PaymentLinksView({
  invoices,
  currency,
  onCopyLink,
  onSelectInvoice,
  onOpenBuilder,
}: PaymentLinksViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (inv: Invoice) => {
    onCopyLink(inv.paymentLink, inv.invoiceNumber);
    setCopiedId(inv.id);
    window.setTimeout(() => {
      setCopiedId((curr) => (curr === inv.id ? null : curr));
    }, 1800);
  };

  return (
    <section className="bg-white border border-[#E5E7EB] rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_24px_-12px_rgba(15,23,42,0.08)] overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#0F172A]">
            Hosted Payment Links
          </h2>
          <p className="text-sm text-[#64748B] mt-0.5">
            Instant shareable checkout URLs synced with your active invoices
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenBuilder}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#6D28D9] hover:bg-[#7C3AED] rounded-xl transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Generate New Link
        </button>
      </div>

      <div className="divide-y divide-[#E5E7EB]">
        {invoices.map((inv) => {
          const isCopied = copiedId === inv.id;
          return (
            <div
              key={inv.id}
              className="p-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#F9FAFB] transition-colors"
            >
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9] flex items-center justify-center shrink-0">
                  <Link2 className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-[#0F172A]">
                      {inv.clientName}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#F4F5F8] border border-[#E5E7EB] font-mono text-[11px] font-semibold text-[#334155]">
                      {inv.invoiceNumber}
                    </span>
                  </div>
                  <div className="font-mono text-xs text-[#64748B] truncate mt-0.5">
                    {inv.paymentLink}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
                <span className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                  {formatMoney(inv.totalUsd, currency)}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(inv)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-white hover:bg-[#F4F5F8] border border-[#E5E7EB] rounded-lg transition-colors cursor-pointer"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
                      <span className="text-[#16A34A]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectInvoice(inv)}
                  className="px-3 py-1.5 text-xs font-medium text-[#6D28D9] bg-[#F5F3FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] rounded-lg transition-colors cursor-pointer"
                >
                  Preview
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface AnalyticsViewProps {
  invoices: Invoice[];
  currency: CurrencyCode;
}

export function AnalyticsView({ invoices, currency }: AnalyticsViewProps) {
  const totalUsd = invoices.reduce((s, i) => s + i.totalUsd, 0);
  const paidUsd = invoices
    .filter((i) => i.status === 'Paid')
    .reduce((s, i) => s + i.totalUsd, 0);
  const pendingUsd = invoices
    .filter((i) => i.status === 'Pending')
    .reduce((s, i) => s + i.totalUsd, 0);
  const overdueUsd = invoices
    .filter((i) => i.status === 'Overdue')
    .reduce((s, i) => s + i.totalUsd, 0);

  const avgInvoiceUsd = invoices.length > 0 ? totalUsd / invoices.length : 0;

  const breakdown = [
    { label: 'Collected', amountUsd: paidUsd, color: 'bg-emerald-500' },
    { label: 'Pending', amountUsd: pendingUsd, color: 'bg-amber-500' },
    { label: 'Overdue', amountUsd: overdueUsd, color: 'bg-rose-500' },
  ];

  return (
    <div className="space-y-6">
      <CashflowChart invoices={invoices} currency={currency} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_24px_-12px_rgba(15,23,42,0.08)] space-y-4">
          <h3 className="font-display text-base font-semibold text-[#0F172A]">
            Receivables Mix
          </h3>
          <div className="space-y-3.5">
            {breakdown.map((row) => {
              const pct = totalUsd > 0 ? Math.round((row.amountUsd / totalUsd) * 100) : 0;
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-medium text-[#334155]">{row.label}</span>
                    <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                      {formatMoney(row.amountUsd, currency)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#F4F5F8] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${row.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_24px_-12px_rgba(15,23,42,0.08)] flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-semibold text-[#0F172A]">
              Billing Benchmarks
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Live averages computed from your active ledger
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#F4F5F8] border border-[#E5E7EB]">
              <div className="text-xs text-[#64748B]">Avg. Invoice Value</div>
              <div className="font-mono text-lg font-bold text-[#0F172A] tabular-nums mt-1">
                {formatMoney(avgInvoiceUsd, currency)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#F4F5F8] border border-[#E5E7EB]">
              <div className="text-xs text-[#64748B]">Total Ledger Volume</div>
              <div className="font-mono text-lg font-bold text-[#0F172A] tabular-nums mt-1">
                {formatMoney(totalUsd, currency)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SettingsViewProps {
  settings: WorkspaceSettings;
  currency: CurrencyCode;
  onUpdateSettings: (next: WorkspaceSettings) => void;
  onCurrencyChange: (next: CurrencyCode) => void;
  onNotify: (msg: string) => void;
}

export function SettingsView({
  settings,
  currency,
  onUpdateSettings,
  onCurrencyChange,
  onNotify,
}: SettingsViewProps) {
  const [draft, setDraft] = useState<WorkspaceSettings>(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(draft);
    onNotify('Workspace billing preferences saved');
  };

  return (
    <section className="max-w-2xl bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_24px_-12px_rgba(15,23,42,0.08)]">
      <h2 className="font-display text-lg font-semibold text-[#0F172A]">
        Workspace &amp; Billing Settings
      </h2>
      <p className="text-sm text-[#64748B] mt-0.5">
        Configure default invoicing preferences and display currency
      </p>

      <form onSubmit={handleSave} className="mt-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="ws-name"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Agency / Business Name
            </label>
            <input
              id="ws-name"
              type="text"
              value={draft.companyName}
              onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#6D28D9]"
            />
          </div>
          <div>
            <label
              htmlFor="ws-email"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Billing Reply-To Email
            </label>
            <input
              id="ws-email"
              type="email"
              value={draft.billingEmail}
              onChange={(e) => setDraft({ ...draft, billingEmail: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#6D28D9]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="ws-currency"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Active Display Currency
            </label>
            <select
              id="ws-currency"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#6D28D9]"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol}) — {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="ws-tax"
              className="block text-xs font-semibold text-[#0F172A] mb-1.5"
            >
              Default Invoice Tax Rate (%)
            </label>
            <input
              id="ws-tax"
              type="number"
              min="0"
              max="50"
              step="0.5"
              value={draft.defaultTaxRate}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  defaultTaxRate: Math.max(0, parseFloat(e.target.value) || 0),
                })
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#E5E7EB] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#6D28D9]"
            />
          </div>
        </div>

        <label className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#F4F5F8] border border-[#E5E7EB] cursor-pointer">
          <div>
            <div className="text-sm font-semibold text-[#0F172A]">
              Automated Overdue Reminders
            </div>
            <div className="text-xs text-[#64748B]">
              Send polite payment link reminders 3 days after due date
            </div>
          </div>
          <input
            type="checkbox"
            checked={draft.autoPaymentReminders}
            onChange={(e) =>
              setDraft({ ...draft, autoPaymentReminders: e.target.checked })
            }
            className="w-4 h-4 accent-[#6D28D9]"
          />
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-4 py-2 text-sm font-semibold text-white bg-[#6D28D9] hover:bg-[#7C3AED] rounded-xl transition-colors cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </form>
    </section>
  );
}
