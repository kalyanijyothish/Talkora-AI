"use client";

import { useCallback, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

export interface ToastMessage {
  id: number;
  kind: "success" | "error";
  text: string;
}

let nextId = 1;

export function useToaster() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((kind: ToastMessage["kind"], text: string) => {
    const id = nextId++;
    setToasts((prev) => [...prev, { id, kind, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  return { toasts, notify };
}

export function ToastStack({ toasts }: { toasts: ToastMessage[] }) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 flex-col gap-2 sm:left-auto sm:right-5 sm:translate-x-0">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`animate-rise-in flex items-center gap-2 rounded-card px-4 py-3 text-sm font-medium shadow-modal ${
            t.kind === "success"
              ? "bg-whats text-white"
              : "bg-danger text-white"
          }`}
        >
          {t.kind === "success" ? (
            <CheckCircle2 size={16} strokeWidth={2.5} />
          ) : (
            <XCircle size={16} strokeWidth={2.5} />
          )}
          {t.text}
        </div>
      ))}
    </div>
  );
}
