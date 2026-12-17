import {
  BarChart3,
  FileText,
  LayoutDashboard,
  Link2,
  Settings,
  Users,
} from 'lucide-react';
import { NavSection, WorkspaceSettings } from '../types/payflow';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  openInvoiceCount: number;
  settings: WorkspaceSettings;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  mobileLabel: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Overview', mobileLabel: 'Overview', icon: LayoutDashboard },
  { id: 'invoices', label: 'Invoices', mobileLabel: 'Invoices', icon: FileText },
  { id: 'clients', label: 'Clients', mobileLabel: 'Clients', icon: Users },
  { id: 'payment-links', label: 'Payment Links', mobileLabel: 'Links', icon: Link2 },
  { id: 'analytics', label: 'Analytics', mobileLabel: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', mobileLabel: 'Settings', icon: Settings },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  openInvoiceCount,
  settings,
}: SidebarProps) {
  return (
    <>
      {/* Sticky Desktop Sidebar */}
      <aside
        aria-label="Workspace navigation"
        className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white border-r border-[#E5E7EB]"
      >
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-[#E5E7EB] flex items-center">
          <button
            type="button"
            onClick={() => onSelectSection('overview')}
            className="flex items-center gap-2.5 text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] rounded-md"
          >
            <svg
              width="28"
              height="28"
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
            <span className="font-display text-lg font-bold tracking-tight text-[#0F172A]">
              PayFlow
            </span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#F5F3FF] text-[#6D28D9] font-semibold'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F5F8] font-medium'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#6D28D9]' : 'text-[#64748B]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'invoices' && openInvoiceCount > 0 && (
                  <span
                    className={`font-mono text-[11px] tabular-nums px-2 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-[#EDE9FE] text-[#6D28D9]'
                        : 'bg-[#F4F5F8] text-[#475569]'
                    }`}
                  >
                    {openInvoiceCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Workspace Account Summary */}
        <div className="p-3 border-t border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => onSelectSection('settings')}
            className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F4F5F8] transition-colors text-left cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-[#6D28D9] text-white font-display text-xs font-bold flex items-center justify-center shrink-0">
              {settings.companyName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-[#0F172A] truncate">
                {settings.companyName}
              </div>
              <div className="text-xs text-[#64748B] truncate">
                {settings.billingEmail}
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] px-1.5 py-1"
      >
        <div className="grid grid-cols-6 gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg min-h-[44px] transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#6D28D9] bg-[#F5F3FF]'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-[10px] font-medium mt-0.5 truncate max-w-full">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
