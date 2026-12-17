import { Check, Copy, Link2, Plus, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  convertToUsd,
  CURRENCIES,
  formatMoney,
  generatePaymentSlug,
} from '../data/initialData';
import { CurrencyCode, Invoice, LineItem } from '../types/payflow';

interface InvoiceBuilderDrawerProps {
  isOpen: boolean;
  currency: CurrencyCode;
  nextInvoiceNumber: string;
  defaultTaxRate?: number;
  onClose: () => void;
  onCreateInvoice: (invoice: Invoice) => void;
  onCopyLink: (link: string, invoiceNumber: string) => void;
}

interface DraftLineItem {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
}

export function InvoiceBuilderDrawer({
  isOpen,
  currency,
  nextInvoiceNumber,
  defaultTaxRate = 0,
  onClose,
  onCreateInvoice,
  onCopyLink,
}: InvoiceBuilderDrawerProps) {
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [dueDate, setDueDate] = useState('2026-12-30');
  const [taxRate, setTaxRate] = useState(String(defaultTaxRate));
  const [items, setItems] = useState<DraftLineItem[]>([
    { id: 'draft-1', description: '', quantity: '1', unitPrice: '' },
  ]);
  const [previewLink, setPreviewLink] = useState(() =>
    generatePaymentSlug(nextInvoiceNumber)
  );
  const [createdInvoice, setCreatedInvoice] = useState<Invoice | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedLocal, setCopiedLocal] = useState(false);

  // Reset form cleanly when opened
  useEffect(() => {
    if (isOpen) {
      setPreviewLink(generatePaymentSlug(nextInvoiceNumber));
      setTaxRate(String(defaultTaxRate));
      setCreatedInvoice(null);
      setErrorMsg(null);
      setCopiedLocal(false);
    }
  }, [isOpen, nextInvoiceNumber, defaultTaxRate]);

  const currencyCfg = CURRENCIES[currency];

  const calculations = useMemo(() => {
    const subtotalInCurrency = items.reduce((sum, item) => {
      const qty = Math.max(0, parseFloat(item.quantity) || 0);
      const price = Math.max(0, parseFloat(item.unitPrice) || 0);
      return sum + qty * price;
    }, 0);

    const parsedTax = Math.min(100, Math.max(0, parseFloat(taxRate) || 0));
    const taxInCurrency = subtotalInCurrency * (parsedTax / 100);
    const totalInCurrency = subtotalInCurrency + taxInCurrency;

    return {
      subtotalUsd: convertToUsd(subtotalInCurrency, currency),
      taxUsd: convertToUsd(taxInCurrency, currency),
      totalUsd: convertToUsd(totalInCurrency, currency),
      parsedTax,
    };
  }, [items, taxRate, currency]);

  if (!isOpen) return null;

  const handleAddLineItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `draft-${Date.now()}-${prev.length}`,
        description: '',
        quantity: '1',
        unitPrice: '',
      },
    ]);
  };

  const handleRemoveLineItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateItem = (
    id: string,
    field: keyof DraftLineItem,
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleCopyCurrentLink = (linkToCopy: string, invNum: string) => {
    onCopyLink(linkToCopy, invNum);
    setCopiedLocal(true);
    window.setTimeout(() => setCopiedLocal(false), 1800);
  };

  const handleResetForAnother = () => {
    setClientName('');
    setClientEmail('');
    setDueDate('2026-12-30');
    setTaxRate('0');
    setItems([{ id: `draft-${Date.now()}`, description: '', quantity: '1', unitPrice: '' }]);
    setCreatedInvoice(null);
    setErrorMsg(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!clientName.trim()) {
      setErrorMsg('Please enter a client or company name.');
      return;
    }
    if (!clientEmail.trim() || !clientEmail.includes('@')) {
      setErrorMsg('Please enter a valid client email address.');
      return;
    }
    if (!dueDate) {
      setErrorMsg('Please select an invoice due date.');
      return;
    }

    const validLineItems: LineItem[] = items
      .map((item, idx) => {
        const qty = Math.max(0, parseFloat(item.quantity) || 0);
        const priceInCurrency = Math.max(0, parseFloat(item.unitPrice) || 0);
        return {
          id: `li-${Date.now()}-${idx}`,
          description: item.description.trim(),
          quantity: qty,
          unitPriceUsd: convertToUsd(priceInCurrency, currency),
        };
      })
      .filter((item) => item.description.length > 0 && item.quantity > 0 && item.unitPriceUsd > 0);

    if (validLineItems.length === 0) {
      setErrorMsg(
        'Add at least one line item with a description, quantity, and unit price greater than 0.'
      );
      return;
    }

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: nextInvoiceNumber,
      clientName: clientName.trim(),
      clientEmail: clientEmail.trim(),
      issuedDate: '2026-12-16',
      dueDate,
      lineItems: validLineItems,
      taxRate: calculations.parsedTax,
      subtotalUsd: calculations.subtotalUsd,
      taxUsd: calculations.taxUsd,
      totalUsd: calculations.totalUsd,
      status: 'Pending',
      paymentLink: previewLink,
    };

    onCreateInvoice(newInvoice);
    setCreatedInvoice(newInvoice);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-[#0F172A]/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="builder-title"
    >
      {/* Backdrop click closes */}
      <div className="flex-1" onClick={onClose} aria-hidden="true" />

      <div className="w-full max-w-xl bg-white h-full border-l border-[#E2E8F0] shadow-2xl flex flex-col overflow-hidden">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#6D28D9]">
              <span>{createdInvoice ? createdInvoice.invoiceNumber : nextInvoiceNumber}</span>
              <span aria-hidden="true">·</span>
              <span>Entry in {currencyCfg.code}</span>
            </div>
            <h2
              id="builder-title"
              className="font-display text-lg font-semibold text-[#0F172A] mt-0.5"
            >
              {createdInvoice
                ? 'Invoice & Payment Link Created'
                : 'Create Invoice & Payment Link'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close invoice builder"
            className="p-2 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        {createdInvoice ? (
          <div className="p-6 flex-1 overflow-y-auto space-y-6">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#15803D] inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Added to Ledger as Pending
                </span>
                <span className="font-mono text-xs text-[#64748B]">
                  Due {createdInvoice.dueDate}
                </span>
              </div>

              <div>
                <div className="text-xs text-[#64748B]">Billed To</div>
                <div className="font-display text-base font-semibold text-[#0F172A] mt-0.5">
                  {createdInvoice.clientName}
                </div>
                <div className="text-sm text-[#475569]">{createdInvoice.clientEmail}</div>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex items-baseline justify-between">
                <span className="text-sm font-medium text-[#475569]">Total Amount Due</span>
                <span className="font-mono text-2xl font-bold text-[#0F172A] tabular-nums">
                  {formatMoney(createdInvoice.totalUsd, currency)}
                </span>
              </div>
            </div>

            {/* Shareable Payment Link Box */}
            <div className="bg-white border border-[#DDD6FE] rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                <Link2 className="w-4 h-4 text-[#6D28D9]" aria-hidden="true" />
                <span>Shareable Payment Link</span>
              </div>
              <p className="text-xs text-[#64748B]">
                Send this hosted checkout link to your client for instant card or bank settlement.
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={createdInvoice.paymentLink}
                  aria-label="Generated shareable payment link"
                  className="flex-1 px-3 py-2 text-xs font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleCopyCurrentLink(
                      createdInvoice.paymentLink,
                      createdInvoice.invoiceNumber
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#6D28D9] hover:bg-[#7C3AED] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedLocal ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleResetForAnother}
                className="px-4 py-2 text-sm font-medium text-[#0F172A] bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer"
              >
                Create Another
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#6D28D9] hover:bg-[#7C3AED] rounded-lg transition-colors cursor-pointer"
              >
                Done &amp; View Ledger
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="p-6 flex-1 overflow-y-auto space-y-6">
              {errorMsg && (
                <div
                  role="alert"
                  className="px-4 py-3 text-sm text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg"
                >
                  {errorMsg}
                </div>
              )}

              {/* Client Details */}
              <div className="space-y-4">
                <h3 className="text-xs font-semibold text-[#475569]">Client Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="client-name"
                      className="block text-xs font-medium text-[#0F172A] mb-1.5"
                    >
                      Client Name
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Acme Digital Labs"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/15"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="client-email"
                      className="block text-xs font-medium text-[#0F172A] mb-1.5"
                    >
                      Client Email
                    </label>
                    <input
                      id="client-email"
                      type="email"
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="billing@acmedigital.io"
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="due-date"
                      className="block text-xs font-medium text-[#0F172A] mb-1.5"
                    >
                      Due Date
                    </label>
                    <input
                      id="due-date"
                      type="date"
                      required
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/15"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="tax-rate"
                      className="block text-xs font-medium text-[#0F172A] mb-1.5"
                    >
                      Tax Rate (%)
                    </label>
                    <input
                      id="tax-rate"
                      type="number"
                      min="0"
                      max="50"
                      step="0.5"
                      value={taxRate}
                      onChange={(e) => setTaxRate(e.target.value)}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#6D28D9] focus:ring-2 focus:ring-[#6D28D9]/15"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Line Items */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-[#475569]">
                    Line Items ({currencyCfg.symbol} {currencyCfg.code})
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddLineItem}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#6D28D9] hover:text-[#7C3AED] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Add Line Item
                  </button>
                </div>

                <div className="space-y-2.5">
                  {items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) =>
                            handleUpdateItem(item.id, 'description', e.target.value)
                          }
                          placeholder={`Item ${idx + 1} description (e.g. Brand Strategy Sprint)`}
                          aria-label={`Line item ${idx + 1} description`}
                          className="flex-1 px-3 py-1.5 text-sm bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6D28D9]"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveLineItem(item.id)}
                          disabled={items.length <= 1}
                          aria-label={`Remove line item ${idx + 1}`}
                          className="p-1.5 text-[#64748B] hover:text-[#DC2626] disabled:opacity-30 disabled:cursor-not-allowed rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                            Quantity
                          </label>
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={item.quantity}
                            onChange={(e) =>
                              handleUpdateItem(item.id, 'quantity', e.target.value)
                            }
                            className="w-full px-3 py-1.5 text-sm font-mono tabular-nums bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#6D28D9]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                            Unit Price ({currencyCfg.symbol})
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            placeholder="0.00"
                            value={item.unitPrice}
                            onChange={(e) =>
                              handleUpdateItem(item.id, 'unitPrice', e.target.value)
                            }
                            className="w-full px-3 py-1.5 text-sm font-mono tabular-nums bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#6D28D9]"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Totals Summary */}
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 space-y-2 text-sm">
                <div className="flex items-center justify-between text-[#475569]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">
                    {formatMoney(calculations.subtotalUsd, currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#475569]">
                  <span>Tax ({calculations.parsedTax}%)</span>
                  <span className="font-mono tabular-nums">
                    {formatMoney(calculations.taxUsd, currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-[#0F172A] font-semibold">
                  <span>Total Due</span>
                  <span className="font-mono text-lg tabular-nums">
                    {formatMoney(calculations.totalUsd, currency)}
                  </span>
                </div>
              </div>

              {/* Simulated Shareable Payment Link Preview */}
              <div className="border border-[#E2E8F0] rounded-xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                    <Link2 className="w-3.5 h-3.5 text-[#6D28D9]" aria-hidden="true" />
                    Shareable Payment Link Preview
                  </span>
                  <span className="text-[11px] text-[#64748B]">Instant Checkout URL</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={previewLink}
                    aria-label="Payment link preview"
                    className="flex-1 px-3 py-1.5 text-xs font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#475569] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyCurrentLink(previewLink, nextInvoiceNumber)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedLocal ? (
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
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#475569] hover:text-[#0F172A] bg-white border border-[#E2E8F0] rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold text-white bg-[#6D28D9] hover:bg-[#7C3AED] active:bg-[#5B21B6] rounded-lg transition-colors cursor-pointer"
              >
                Create Invoice &amp; Payment Link
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
