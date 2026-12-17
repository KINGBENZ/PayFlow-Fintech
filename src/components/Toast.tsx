import { CheckCircle2, Info, X } from 'lucide-react';
import { ToastNotification } from '../types/payflow';

interface ToastContainerProps {
  toasts: ToastNotification[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto bg-white border border-[#E2E8F0] shadow-lg rounded-xl px-4 py-3 flex items-start gap-3 text-sm text-[#0F172A]"
        >
          {toast.type === 'success' ? (
            <CheckCircle2
              className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5"
              aria-hidden="true"
            />
          ) : (
            <Info className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span className="flex-1 leading-snug font-medium">{toast.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="text-[#64748B] hover:text-[#0F172A] transition-colors p-0.5 rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
