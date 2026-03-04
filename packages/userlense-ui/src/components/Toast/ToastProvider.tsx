import { useState, useCallback, createContext } from "react";
import type { ReactNode } from "react";
import { ToastContainer } from "./ToastContainer";

export interface ToastItem {
  id: number;
  type: "success" | "error" | "warning" | "info" | "neutral";
  title?: string;
  message?: string;
  duration: number;
  leaving: boolean;
}

export interface AddToastOptions {
  type?: ToastItem["type"];
  title?: string;
  message?: string;
  duration?: number;
}

export interface ToastContextValue {
  addToast: (options: AddToastOptions) => number;
  removeToast: (id: number) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback(
    ({ type = "neutral", title, message, duration = 4000 }: AddToastOptions): number => {
      const id = Date.now() + Math.random();
      const item: ToastItem = { id, type, duration, leaving: false };
      if (title !== undefined) item.title = title;
      if (message !== undefined) item.message = message;
      setToasts((t) => [...t, item]);
      setTimeout(() => {
        setToasts((t) =>
          t.map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast))
        );
        setTimeout(
          () => setToasts((t) => t.filter((toast) => toast.id !== id)),
          300
        );
      }, duration);
      return id;
    },
    []
  );

  const removeToast = useCallback((id: number) => {
    setToasts((t) =>
      t.map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast))
    );
    setTimeout(
      () => setToasts((t) => t.filter((toast) => toast.id !== id)),
      300
    );
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
}
