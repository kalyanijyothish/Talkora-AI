"use client";

import { useEffect, useState } from "react";
import { X, Mic, Type, Trash2, History, PhoneOff } from "lucide-react";
import StatusBadge from "./StatusBadge";
import type { Contact, CallNote } from "@/types/contact";

function formatWhen(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  const time = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (sameDay) return `Today, ${time}`;

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return `Yesterday, ${time}`;

  return `${date.toLocaleDateString([], { month: "short", day: "numeric" })}, ${time}`;
}

export default function CallHistoryModal({
  contact,
  onClose,
  onNoteDeleted,
}: {
  contact: Contact;
  onClose: () => void;
  onNoteDeleted: (noteId: string) => void;
}) {
  const [notes, setNotes] = useState<CallNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contact.id]);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/contacts/${contact.id}/notes`);
      if (!res.ok) throw new Error("failed");
      const data = await res.json();
      setNotes(data.notes);
    } catch {
      setError("Couldn't load call history. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(noteId: string) {
    setDeletingId(noteId);
    try {
      const res = await fetch(`/api/contacts/${contact.id}/notes/${noteId}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      onNoteDeleted(noteId);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-ink/40 p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[80vh] w-full max-w-md flex-col animate-rise-in overflow-hidden rounded-card bg-card shadow-modal"
      >
        <div className="flex items-start justify-between border-b border-line px-6 py-5">
          <div>
            <div className="mb-1 flex items-center gap-2 text-ink-soft">
              <History size={15} />
              <p className="text-xs font-semibold uppercase tracking-wide">Call history</p>
            </div>
            <h2 className="font-display text-xl text-ink">{contact.name}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors active:scale-95 hover:bg-paper"
          >
            <X size={22} />
          </button>
        </div>

        <div className="scrollbar-thin flex-1 overflow-y-auto px-6 py-4">
          {loading && (
            <ul className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <li key={i} className="h-16 animate-pulse rounded-lg bg-paper" />
              ))}
            </ul>
          )}

          {!loading && error && (
            <div className="py-6 text-center">
              <p className="text-sm text-danger">{error}</p>
              <button
                onClick={load}
                className="mt-3 rounded-full bg-danger px-4 py-1.5 text-xs font-semibold text-white"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && notes.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <PhoneOff size={24} className="text-ink-soft" strokeWidth={1.5} />
              <p className="text-sm text-ink-soft">
                No call remarks yet. They&apos;ll show up here after you log one.
              </p>
            </div>
          )}

          {!loading && !error && notes.length > 0 && (
            <ul className="space-y-3">
              {notes.map((note) => (
                <li
                  key={note.id}
                  className="rounded-lg border border-line bg-paper/50 px-4 py-3"
                >
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-ink-soft">
                      <StatusBadge status={note.status} />
                      <span className="flex items-center gap-1 text-xs">
                        {note.source === "voice" ? (
                          <Mic size={13} />
                        ) : (
                          <Type size={13} />
                        )}
                        {formatWhen(note.createdAt)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(note.id)}
                      disabled={deletingId === note.id}
                      aria-label="Delete this remark"
                      className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition-colors active:scale-95 hover:bg-danger/10 hover:text-danger disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  {note.remark && <p className="text-sm text-ink">{note.remark}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
