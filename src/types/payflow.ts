export type CurrencyCode = 'USD' | 'GBP' | 'EUR' | 'NGN';

export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue';

export type NavSection =
  | 'overview'
  | 'invoices'
  | 'clients'
  | 'payment-links'
  | 'analytics'
  | 'settings';

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPriceUsd: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  issuedDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  lineItems: LineItem[];
  taxRate: number; // percentage e.g. 7.5
  subtotalUsd: number;
  taxUsd: number;
  totalUsd: number;
  status: InvoiceStatus;
  paymentLink: string;
  paidAt?: string;
}

export interface MonthlyCashflowPoint {
  monthKey: string;
  label: string;
  fullLabel: string;
  collectedUsd: number;
  pendingUsd: number;
  expensesUsd: number;
}

export interface ToastNotification {
  id: string;
  message: string;
  type: 'success' | 'info';
}

export interface WorkspaceSettings {
  companyName: string;
  billingEmail: string;
  defaultTaxRate: number;
  autoPaymentReminders: boolean;
}
