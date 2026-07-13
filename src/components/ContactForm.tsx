"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { Contact, ContactFormValues } from "@/types/contact";

const EMPTY: ContactFormValues = { name: "", phoneNumber: "", email: "", notes: "" };

export default function ContactForm({
  editing,
  busy,
  onSubmit,
  onCancel,
}: {
  editing: Contact | null;
  busy: boolean;
  onSubmit: (values: ContactFormValues) => Promise<Record<string, string> | void>;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<ContactFormValues>(
    editing
      ? {
          name: editing.name,
          phoneNumber: editing.phoneNumber,
          email: editing.email ?? "",
          notes: editing.notes ?? "",
        }
      : { ...EMPTY, phoneNumber: "+91 " }
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  function set<K extends keyof ContactFormValues>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  }

  function handlePhoneChange(raw: string) {
    // If someone starts typing digits without a country code, assume +91
    // (India) rather than making them type it every time. They can still
    // clear the field and type a different "+<code>" themselves.
    const value = raw && !raw.trim().startsWith("+") ? `+91 ${raw}` : raw;
    set("phoneNumber", value);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = await onSubmit(values);
    if (result) setErrors(result as Record<string, string>);
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-ink/40 p-4 animate-fade-in"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-md animate-rise-in overflow-y-auto rounded-card bg-card p-6 shadow-modal scrollbar-thin"
      >
        <div className="mb-5 flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
              {editing ? "Edit entry" : "New entry"}
            </p>
            <h2 className="font-display text-2xl text-ink">
              {editing ? editing.name : "Add contact"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors active:scale-95 hover:bg-paper"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Field label="Name" error={errors.name} required>
            <input
              type="text"
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Jordan Rivera"
              className={inputClass(!!errors.name)}
              autoFocus
            />
          </Field>

          <Field
            label="Phone number"
            error={errors.phoneNumber}
            hint="Defaults to +91 — clear it and type + for a different country code"
            required
          >
            <input
              type="tel"
              value={values.phoneNumber}
              onChange={(e) => handlePhoneChange(e.target.value)}
              placeholder="+91 98765 43210"
              className={inputClass(!!errors.phoneNumber)}
            />
          </Field>

          <Field label="Email" error={errors.email}>
            <input
              type="email"
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="jordan@example.com"
              className={inputClass(!!errors.email)}
            />
          </Field>

          <Field label="Notes" error={errors.notes}>
            <textarea
              value={values.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder="Work · met at the conference"
              rows={2}
              className={inputClass(!!errors.notes)}
            />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-full px-4 py-2.5 text-sm font-medium text-ink-soft hover:bg-paper active:scale-95 transition-transform"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
            >
              {busy ? "Saving…" : editing ? "Save changes" : "Add contact"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function inputClass(hasError: boolean) {
  return `w-full rounded-lg border bg-paper/60 px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/50 focus:border-call focus:bg-white ${
    hasError ? "border-danger" : "border-line"
  }`;
}

function Field({
  label,
  error,
  hint,
  required,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
        {label}
        {required && <span className="text-danger"> *</span>}
      </span>
      {children}
      {error ? (
        <span className="mt-1 block text-xs text-danger">{error}</span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-ink-soft/70">{hint}</span>
      ) : null}
    </label>
  );
}
