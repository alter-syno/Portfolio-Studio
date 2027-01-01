"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type ToastKind = "success" | "error" | "info";

interface ToastItem {
  id: string;
  kind: ToastKind;
  message: string;
  closing?: boolean;
}

interface ToastContextValue {
  pushToast: (kind: ToastKind, message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, closing: true } : t))
    );
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 220);
  }, []);

  const pushToast = useCallback(
    (kind: ToastKind, message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev, { id, kind, message, closing: false }]);
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss]
  );

  const toastList = (
    <div
      aria-live="polite"
      className="fixed right-4 bottom-4 z-[120] flex max-w-sm flex-col gap-2.5"
    >
      {toasts.map((toast) => {
        const borderClass =
          toast.kind === "success"
            ? "border-forest bg-paper text-ink"
            : toast.kind === "error"
              ? "border-maroon bg-paper text-ink"
              : "border-ink bg-paper text-ink";

        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-2.5 rounded-[2px] border border-l-4 border-rule px-4 py-3 font-mono text-[0.8rem] shadow-[4px_6px_0_rgba(22,21,19,0.2)] ${borderClass} ${
              toast.closing ? "toast-exit" : "toast-enter"
            }`}
          >
            {toast.kind === "success" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
            ) : toast.kind === "error" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-maroon" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy" />
            )}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="cursor-pointer border-0 bg-transparent p-0.5 text-ink-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      {mounted ? createPortal(toastList, document.body) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
