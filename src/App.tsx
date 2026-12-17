import { useCallback, useMemo, useState } from 'react';
import { CashflowChart } from './components/CashflowChart';
import { InvoiceBuilderDrawer } from './components/InvoiceBuilderDrawer';
import { InvoiceDetailModal } from './components/InvoiceDetailModal';
import { InvoiceLedger } from './components/InvoiceLedger';
import { KpiCards } from './components/KpiCards';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/Toast';
import {
  AnalyticsView,
  ClientsView,
  PaymentLinksView,
  SettingsView,
} from './components/WorkspaceViews';
import { CURRENCIES, INITIAL_INVOICES } from './data/initialData';
import {
  CurrencyCode,
  Invoice,
  NavSection,
  ToastNotification,
  WorkspaceSettings,
} from './types/payflow';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [settings, setSettings] = useState<WorkspaceSettings>({
    companyName: 'Studio North',
    billingEmail: 'finance@studionorth.co',
    defaultTaxRate: 0,
    autoPaymentReminders: true,
  });

  const pushToast = useCallback(
    (message: string, type: 'success' | 'info' = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleCurrencyChange = useCallback(
    (nextCurrency: CurrencyCode) => {
      if (nextCurrency === currency) return;
      setCurrency(nextCurrency);
      pushToast(
        `Display currency switched to ${CURRENCIES[nextCurrency].code} (${CURRENCIES[nextCurrency].symbol})`,
        'info'
      );
    },
    [currency, pushToast]
  );

  const handleCopyLink = useCallback(
    (link: string, invoiceNumber: string) => {
      const fallbackCopy = () => {
        const el = document.createElement('textarea');
        el.value = link;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        el.select();
        try {
          document.execCommand('copy');
        } finally {
          document.body.removeChild(el);
        }
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(link).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }

      pushToast(`Payment link for ${invoiceNumber} copied to clipboard`, 'success');
    },
    [pushToast]
  );

  const handleMarkPaid = useCallback(
    (invoiceId: string) => {
      let settledInvoiceNumber = '';
      let settledClient = '';

      setInvoices((prev) =>
        prev.map((inv) => {
          if (inv.id === invoiceId && inv.status !== 'Paid') {
            settledInvoiceNumber = inv.invoiceNumber;
            settledClient = inv.clientName;
            return {
              ...inv,
              status: 'Paid',
              paidAt: '2026-12-16',
            };
          }
          return inv;
        })
      );

      if (settledInvoiceNumber) {
        pushToast(
          `${settledInvoiceNumber} (${settledClient}) marked as Paid`,
          'success'
        );
      }
    },
    [pushToast]
  );

  const handleCreateInvoice = useCallback(
    (newInvoice: Invoice) => {
      setInvoices((prev) => [newInvoice, ...prev]);
      pushToast(
        `Invoice ${newInvoice.invoiceNumber} created for ${newInvoice.clientName}`,
        'success'
      );
    },
    [pushToast]
  );

  const nextInvoiceNumber = useMemo(() => {
    const maxNum = invoices.reduce((max, inv) => {
      const parsed = parseInt(inv.invoiceNumber.replace(/[^0-9]/g, ''), 10);
      return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
    }, 1046);
    return `INV-${maxNum + 1}`;
  }, [invoices]);

  const openInvoiceCount = useMemo(
    () => invoices.filter((inv) => inv.status !== 'Paid').length,
    [invoices]
  );

  const activeCurrencyConfig = CURRENCIES[currency];

  const sectionHeading: Record<NavSection, { title: string; subtitle: string }> = {
    overview: {
      title: 'Cashflow & Receivables',
      subtitle: 'Q4 2026 Agency Ledger',
    },
    invoices: {
      title: 'Invoices',
      subtitle: 'Manage client billing & real-time settlements',
    },
    clients: {
      title: 'Client Directory',
      subtitle: 'B2B accounts & outstanding balances',
    },
    'payment-links': {
      title: 'Payment Links',
      subtitle: 'Shareable checkout URLs for instant payouts',
    },
    analytics: {
      title: 'Cashflow Analytics',
      subtitle: '6-month revenue velocity & receivables mix',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Agency profile & invoicing defaults',
    },
  };

  return (
    <div className="min-h-screen bg-[#F4F5F8] text-[#0F172A] flex">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        openInvoiceCount={openInvoiceCount}
        settings={settings}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar
          activeSection={activeSection}
          currency={currency}
          onCurrencyChange={handleCurrencyChange}
          onOpenBuilder={() => setIsBuilderOpen(true)}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 lg:pb-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
            <div>
              <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#0F172A]">
                {sectionHeading[activeSection].title}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#64748B]">
                <span>{sectionHeading[activeSection].subtitle}</span>
                <span aria-hidden="true">·</span>
                <span>
                  Reporting in {activeCurrencyConfig.label} ({activeCurrencyConfig.code})
                </span>
                {currency !== 'USD' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-xs tabular-nums text-[#475569]">
                      1 USD = {activeCurrencyConfig.rateFromUsd.toLocaleString()}{' '}
                      {activeCurrencyConfig.code}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {activeSection === 'overview' && (
            <>
              <KpiCards invoices={invoices} currency={currency} />
              <CashflowChart invoices={invoices} currency={currency} />
              <InvoiceLedger
                invoices={invoices}
                currency={currency}
                onMarkPaid={handleMarkPaid}
                onCopyLink={handleCopyLink}
                onSelectInvoice={(inv) => setSelectedInvoice(inv)}
                onOpenBuilder={() => setIsBuilderOpen(true)}
              />
            </>
          )}

          {activeSection === 'invoices' && (
            <InvoiceLedger
              invoices={invoices}
              currency={currency}
              onMarkPaid={handleMarkPaid}
              onCopyLink={handleCopyLink}
              onSelectInvoice={(inv) => setSelectedInvoice(inv)}
              onOpenBuilder={() => setIsBuilderOpen(true)}
            />
          )}

          {activeSection === 'clients' && (
            <ClientsView
              invoices={invoices}
              currency={currency}
              onOpenBuilder={() => setIsBuilderOpen(true)}
              onSelectInvoice={(inv) => setSelectedInvoice(inv)}
            />
          )}

          {activeSection === 'payment-links' && (
            <PaymentLinksView
              invoices={invoices}
              currency={currency}
              onCopyLink={handleCopyLink}
              onSelectInvoice={(inv) => setSelectedInvoice(inv)}
              onOpenBuilder={() => setIsBuilderOpen(true)}
            />
          )}

          {activeSection === 'analytics' && (
            <AnalyticsView invoices={invoices} currency={currency} />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              settings={settings}
              currency={currency}
              onUpdateSettings={setSettings}
              onCurrencyChange={handleCurrencyChange}
              onNotify={(msg) => pushToast(msg, 'success')}
            />
          )}
        </main>
      </div>

      <InvoiceBuilderDrawer
        isOpen={isBuilderOpen}
        currency={currency}
        nextInvoiceNumber={nextInvoiceNumber}
        defaultTaxRate={settings.defaultTaxRate}
        onClose={() => setIsBuilderOpen(false)}
        onCreateInvoice={handleCreateInvoice}
        onCopyLink={handleCopyLink}
      />

      <InvoiceDetailModal
        invoice={selectedInvoice}
        currency={currency}
        onClose={() => setSelectedInvoice(null)}
        onMarkPaid={handleMarkPaid}
        onCopyLink={handleCopyLink}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
