"use client";

import { AlertTriangle } from "lucide-react";

export default function ConfirmDialog({
  name,
  busy,
  onConfirm,
  onCancel,
}: {
  name: string;
  busy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-ink/40 p-4 animate-fade-in"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm animate-rise-in rounded-card bg-card p-6 shadow-modal"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-danger/10">
            <AlertTriangle size={20} className="text-danger" />
          </div>
          <div>
            <h2 id="confirm-title" className="font-display text-lg text-ink">
              Delete {name}?
            </h2>
            <p className="mt-1 text-sm text-ink-soft">
              This removes the contact permanently. This can&apos;t be undone.
            </p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full px-4 py-2.5 text-sm font-medium text-ink-soft hover:bg-paper active:scale-95 transition-transform"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="rounded-full bg-danger px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-danger-dark active:scale-95 disabled:opacity-60"
          >
            {busy ? "Deleting…" : "Delete contact"}
          </button>
        </div>
      </div>
    </div>
  );
}
