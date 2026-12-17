import {
  Check,
  Copy,
  Eye,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  formatMoney,
  getAvatarPalette,
  getClientInitials,
} from '../data/initialData';
import { CurrencyCode, Invoice, InvoiceStatus } from '../types/payflow';

interface InvoiceLedgerProps {
  invoices: Invoice[];
  currency: CurrencyCode;
  onMarkPaid: (invoiceId: string) => void;
  onCopyLink: (link: string, invoiceNumber: string) => void;
  onSelectInvoice: (invoice: Invoice) => void;
  onOpenBuilder: () => void;
}

type FilterTab = 'All' | InvoiceStatus;

const TABS: FilterTab[] = ['All', 'Paid', 'Pending', 'Overdue'];

function formatDateLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function InvoiceLedger({
  invoices,
  currency,
  onMarkPaid,
  onCopyLink,
  onSelectInvoice,
  onOpenBuilder,
}: InvoiceLedgerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const counts = useMemo(() => {
    return {
      All: invoices.length,
      Paid: invoices.filter((i) => i.status === 'Paid').length,
      Pending: invoices.filter((i) => i.status === 'Pending').length,
      Overdue: invoices.filter((i) => i.status === 'Overdue').length,
    };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      const matchesTab = activeTab === 'All' || inv.status === activeTab;
      if (!matchesTab) return false;
      if (!q) return true;
      return (
        inv.clientName.toLowerCase().includes(q) ||
        inv.clientEmail.toLowerCase().includes(q) ||
        inv.invoiceNumber.toLowerCase().includes(q)
      );
    });
  }, [invoices, activeTab, searchQuery]);

  const handleCopy = (inv: Invoice) => {
    onCopyLink(inv.paymentLink, inv.invoiceNumber);
    setCopiedId(inv.id);
    window.setTimeout(() => {
      setCopiedId((current) => (current === inv.id ? null : current));
    }, 1800);
  };

  return (
    <section
      id="invoices"
      aria-label="Transactions and Invoice Ledger"
      className="bg-white border border-[#E5E7EB] rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_24px_-12px_rgba(15,23,42,0.08)] overflow-hidden"
    >
      <div className="p-5 sm:p-6 border-b border-[#E5E7EB] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#0F172A] tracking-tight">
            Transactions &amp; Invoice Ledger
          </h2>
          <p className="text-sm text-[#64748B] mt-0.5">
            {invoices.length} client invoices · Click any Pending or Overdue badge to settle in real time
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search client or invoice..."
              aria-label="Search invoices by client name, email, or invoice number"
              className="w-full sm:w-64 pl-9 pr-8 py-2 text-sm bg-[#F4F5F8] border border-[#E5E7EB] rounded-xl text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/15 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter invoices by status"
            className="flex items-center p-1 bg-[#F4F5F8] border border-[#E5E7EB] rounded-full overflow-x-auto"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? 'bg-white text-[#0F172A] font-semibold shadow-xs border border-[#E5E7EB]'
                      : 'text-[#64748B] hover:text-[#0F172A] border border-transparent'
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-[#6D28D9]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {counts[tab]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filteredInvoices.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="font-display text-base font-semibold text-[#0F172A]">
            No invoices match your current filters
          </p>
          <p className="text-sm text-[#64748B] mt-1 max-w-md mx-auto">
            Try clearing your search query or switching status tabs, or issue a new client invoice.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveTab('All');
              }}
              className="px-4 py-2 text-sm font-medium text-[#0F172A] bg-white border border-[#E5E7EB] hover:bg-[#F4F5F8] rounded-xl transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={onOpenBuilder}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#6D28D9] hover:bg-[#7C3AED] rounded-xl transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Create Invoice
            </button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-xs font-semibold text-[#475569]">
                <th scope="col" className="py-3 pl-5 sm:pl-6 pr-3 whitespace-nowrap">
                  Client
                </th>
                <th scope="col" className="py-3 px-3 whitespace-nowrap">
                  Invoice ID
                </th>
                <th scope="col" className="py-3 px-3 whitespace-nowrap">
                  Due Date
                </th>
                <th scope="col" className="py-3 px-3 text-right whitespace-nowrap">
                  Amount
                </th>
                <th scope="col" className="py-3 px-3 whitespace-nowrap">
                  Status
                </th>
                <th scope="col" className="py-3 pl-3 pr-5 sm:pr-6 text-right whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] text-sm">
              {filteredInvoices.map((inv) => {
                const isActionable = inv.status !== 'Paid';
                const isCopied = copiedId === inv.id;
                const initials = getClientInitials(inv.clientName);
                const avatarStyle = getAvatarPalette(inv.clientName);

                return (
                  <tr
                    key={inv.id}
                    className="hover:bg-[#F9FAFB] transition-colors"
                  >
                    <td className="py-3.5 pl-5 sm:pl-6 pr-3 align-middle min-w-[230px]">
                      <div className="flex items-center gap-3">
                        <div
                          aria-hidden="true"
                          className={`w-9 h-9 rounded-full border font-display text-xs font-bold flex items-center justify-center shrink-0 ${avatarStyle}`}
                        >
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-[#0F172A] truncate">
                            {inv.clientName}
                          </div>
                          <div className="text-xs text-[#64748B] truncate max-w-[220px]">
                            {inv.clientEmail}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F4F5F8] border border-[#E5E7EB] font-mono text-xs font-semibold text-[#334155] tabular-nums">
                        {inv.invoiceNumber}
                      </span>
                      <div className="text-[11px] text-[#64748B] mt-1">
                        Issued {formatDateLabel(inv.issuedDate)}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                      <span className="text-sm font-medium text-[#0F172A] tabular-nums">
                        {formatDateLabel(inv.dueDate)}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 align-middle text-right whitespace-nowrap">
                      <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                        {formatMoney(inv.totalUsd, currency)}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                      {inv.status === 'Paid' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Paid</span>
                        </span>
                      ) : inv.status === 'Pending' ? (
                        <button
                          type="button"
                          onClick={() => onMarkPaid(inv.id)}
                          title="Click to mark invoice as Paid"
                          className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200/80 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 transition-colors cursor-pointer"
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-amber-500 group-hover:bg-emerald-500 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="group-hover:hidden">Pending</span>
                          <span className="hidden group-hover:inline">Mark Paid</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onMarkPaid(inv.id)}
                          title="Click to mark overdue invoice as Paid"
                          className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 transition-colors cursor-pointer"
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-rose-500 group-hover:bg-emerald-500 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="group-hover:hidden">Overdue</span>
                          <span className="hidden group-hover:inline">Mark Paid</span>
                        </button>
                      )}
                    </td>

                    <td className="py-3.5 pl-3 pr-5 sm:pr-6 align-middle text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        {isActionable && (
                          <button
                            type="button"
                            onClick={() => onMarkPaid(inv.id)}
                            className="px-2.5 py-1.5 text-xs font-semibold text-[#6D28D9] bg-[#F5F3FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] rounded-lg transition-colors cursor-pointer"
                          >
                            Mark Paid
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopy(inv)}
                          title={`Copy payment link for ${inv.invoiceNumber}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#475569] bg-white hover:bg-[#F4F5F8] hover:text-[#0F172A] border border-[#E5E7EB] rounded-lg transition-colors cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check
                                className="w-3.5 h-3.5 text-[#16A34A]"
                                aria-hidden="true"
                              />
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
                          aria-label={`View details for ${inv.invoiceNumber}`}
                          title="View invoice & payment link"
                          className="p-1.5 text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F5F8] rounded-lg transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
