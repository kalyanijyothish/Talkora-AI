"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Mic, Type, Trash2, Phone, MessageCircle, PhoneOff } from "lucide-react";
import Avatar from "./Avatar";
import StatusBadge from "./StatusBadge";
import type { CallNoteWithContact } from "@/types/contact";
import { toDialable, toWhatsAppNumber } from "@/lib/validation";

function dateGroupLabel(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return "Today";

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";

  return date.toLocaleDateString([], { month: "long", day: "numeric", year: "numeric" });
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export default function CallHistoryTab({
  notify,
}: {
  notify: (kind: "success" | "error", text: string) => void;
}) {
  const [notes, setNotes] = useState<CallNoteWithContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/call-notes");
      if (!res.ok) throw new Error("failed");
      const data = await res.json();
      setNotes(data.notes);
    } catch {
      setError("Couldn't load call history. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(note: CallNoteWithContact) {
    setDeletingId(note.id);
    try {
      const res = await fetch(`/api/contacts/${note.contactId}/notes/${note.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        notify("error", "Couldn't delete that remark.");
        return;
      }
      setNotes((prev) => prev.filter((n) => n.id !== note.id));
      notify("success", "Remark deleted.");
    } finally {
      setDeletingId(null);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        (n.remark ?? "").toLowerCase().includes(q) ||
        n.contact.name.toLowerCase().includes(q) ||
        n.contact.phoneNumber.toLowerCase().includes(q)
    );
  }, [notes, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, CallNoteWithContact[]>();
    for (const note of filtered) {
      const label = dateGroupLabel(note.createdAt);
      if (!map.has(label)) map.set(label, []);
      map.get(label)!.push(note);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search call history by name or note"
          className="w-full rounded-full border border-line bg-card py-3 pl-10 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/60 focus:border-call"
        />
      </div>

      {loading && (
        <ul className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <li key={i} className="h-[72px] animate-pulse rounded-card bg-card/70" />
          ))}
        </ul>
      )}

      {!loading && error && (
        <div className="rounded-card border border-danger/30 bg-danger/5 px-5 py-8 text-center">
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
        <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-card/60 px-6 py-16 text-center">
          <PhoneOff size={28} className="text-ink-soft" strokeWidth={1.5} />
          <p className="font-display text-lg text-ink">No call history yet</p>
          <p className="max-w-xs text-sm text-ink-soft">
            Remarks you save after calls will show up here, across every contact.
          </p>
        </div>
      )}

      {!loading && !error && notes.length > 0 && filtered.length === 0 && (
        <div className="rounded-card border border-dashed border-line bg-card/60 px-6 py-16 text-center">
          <p className="text-sm text-ink-soft">No call history matches that search.</p>
        </div>
      )}

      {!loading &&
        !error &&
        grouped.map(([label, group]) => (
          <section key={label}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-ink-soft/70">
              {label}
            </p>
            <ul className="space-y-2">
              {group.map((note) => {
                const telHref = `tel:${toDialable(note.contact.phoneNumber)}`;
                const waHref = `https://wa.me/${toWhatsAppNumber(note.contact.phoneNumber)}`;
                return (
                  <li
                    key={note.id}
                    className="flex flex-col gap-3 rounded-card border border-line bg-card px-3 py-3 shadow-card sm:flex-row sm:items-start sm:px-4"
                  >
                    <div className="flex items-start gap-3">
                      <Avatar name={note.contact.name} size={44} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <p className="truncate font-display text-base text-ink sm:text-[15px]">
                            {note.contact.name}
                          </p>
                          <div className="flex shrink-0 items-center gap-1 text-ink-soft">
                            {note.source === "voice" ? (
                              <Mic size={13} />
                            ) : (
                              <Type size={13} />
                            )}
                            <span className="text-xs">{formatTime(note.createdAt)}</span>
                          </div>
                        </div>
                        <div className="mt-1">
                          <StatusBadge status={note.status} />
                        </div>
                        {note.remark && (
                          <p className="mt-1 text-sm text-ink-soft">{note.remark}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 sm:shrink-0">
                      <a
                        href={telHref}
                        aria-label={`Call ${note.contact.name}`}
                        title={`Call ${note.contact.name}`}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-call/10 text-call transition-colors active:scale-95 hover:bg-call hover:text-white"
                      >
                        <Phone size={18} strokeWidth={2.25} />
                      </a>
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`WhatsApp ${note.contact.name}`}
                        title={`WhatsApp ${note.contact.name}`}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-whats/10 text-whats transition-colors active:scale-95 hover:bg-whats hover:text-white"
                      >
                        <MessageCircle size={18} strokeWidth={2.25} />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDelete(note)}
                        disabled={deletingId === note.id}
                        aria-label={`Delete remark for ${note.contact.name}`}
                        title="Delete remark"
                        className="flex h-10 w-10 items-center justify-center rounded-full text-ink-soft transition-colors active:scale-95 hover:bg-danger/10 hover:text-danger disabled:opacity-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
    </div>
  );
}
