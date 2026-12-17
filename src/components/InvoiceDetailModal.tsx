import { Check, CheckCircle2, Copy, Link2, X } from 'lucide-react';
import { useState } from 'react';
import { formatMoney } from '../data/initialData';
import { CurrencyCode, Invoice } from '../types/payflow';

interface InvoiceDetailModalProps {
  invoice: Invoice | null;
  currency: CurrencyCode;
  onClose: () => void;
  onMarkPaid: (invoiceId: string) => void;
  onCopyLink: (link: string, invoiceNumber: string) => void;
}

export function InvoiceDetailModal({
  invoice,
  currency,
  onClose,
  onMarkPaid,
  onCopyLink,
}: InvoiceDetailModalProps) {
  const [copied, setCopied] = useState(false);

  if (!invoice) return null;

  const handleCopy = () => {
    onCopyLink(invoice.paymentLink, invoice.invoiceNumber);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg bg-white border border-[#E2E8F0] rounded-xl shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <span className="font-mono font-semibold text-[#6D28D9]">
                {invoice.invoiceNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>Issued {invoice.issuedDate}</span>
              <span aria-hidden="true">·</span>
              <span>Due {invoice.dueDate}</span>
            </div>
            <h3
              id="detail-modal-title"
              className="font-display text-lg font-semibold text-[#0F172A] mt-0.5"
            >
              {invoice.clientName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close invoice details"
            className="p-2 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#64748B]">{invoice.clientEmail}</span>
            <span
              className={`font-medium ${
                invoice.status === 'Paid'
                  ? 'text-[#15803D]'
                  : invoice.status === 'Pending'
                    ? 'text-[#B45309]'
                    : 'text-[#B91C1C]'
              }`}
            >
              {invoice.status}
            </span>
          </div>

          {/* Line Items */}
          <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#475569]">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Description</th>
                  <th className="py-2.5 px-3 text-right font-medium">Qty</th>
                  <th className="py-2.5 px-4 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {invoice.lineItems.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 px-4 text-[#0F172A]">{item.description}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-[#475569] tabular-nums">
                      {item.quantity}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-[#0F172A] tabular-nums">
                      {formatMoney(item.quantity * item.unitPriceUsd, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="bg-[#F8FAFC] border-t border-[#E2E8F0] px-4 py-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-[#475569]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(invoice.subtotalUsd, currency)}
                </span>
              </div>
              <div className="flex justify-between text-[#475569]">
                <span>Tax ({invoice.taxRate}%)</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(invoice.taxUsd, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[#E2E8F0] text-sm font-semibold text-[#0F172A]">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(invoice.totalUsd, currency)}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Link */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
              <Link2 className="w-3.5 h-3.5 text-[#6D28D9]" aria-hidden="true" />
              <span>Hosted Payment Link</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={invoice.paymentLink}
                aria-label="Invoice payment link"
                className="flex-1 px-3 py-2 text-xs font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A]"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg transition-colors cursor-pointer"
              >
                {copied ? (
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
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-end gap-3">
          {invoice.status !== 'Paid' && (
            <button
              type="button"
              onClick={() => {
                onMarkPaid(invoice.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#6D28D9] hover:bg-[#7C3AED] rounded-lg transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              Mark as Paid
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#0F172A] bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
