"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Search, BookUser, History, LayoutGrid, RefreshCw } from "lucide-react";
import ContactRow from "@/components/ContactRow";
import ContactForm from "@/components/ContactForm";
import ConfirmDialog from "@/components/ConfirmDialog";
import AlphabetRail from "@/components/AlphabetRail";
import EmptyState from "@/components/EmptyState";
import { ToastStack, useToaster } from "@/components/Toaster";
import VoiceSearchButton from "@/components/VoiceSearchButton";
import CallRemarkModal from "@/components/CallRemarkModal";
import CallHistoryModal from "@/components/CallHistoryModal";
import CallHistoryTab from "@/components/CallHistoryTab";
import DashboardTab from "@/components/DashboardTab";
import type { Contact, ContactFormValues, CallStatus } from "@/types/contact";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "contacts" | "history">(
    "dashboard"
  );
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [saving, setSaving] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<Contact | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [callModalContact, setCallModalContact] = useState<Contact | null>(null);
  const [savingRemark, setSavingRemark] = useState(false);
  const [historyContact, setHistoryContact] = useState<Contact | null>(null);
  const pendingCallRef = useRef<Contact | null>(null);
  const hiddenAtRef = useRef<number | null>(null);

  const { toasts, notify } = useToaster();
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    loadContacts();
  }, []);

  // Best-effort "call ended" detection: the web platform has no way to know
  // what happens after a tel: link hands off to the phone app, so we treat
  // "the browser tab regained focus a moment after a Call tap" as a proxy
  // for "the call is probably over."
  useEffect(() => {
    function clearPending() {
      pendingCallRef.current = null;
      hiddenAtRef.current = null;
    }

    function maybeShowRemark() {
      const contact = pendingCallRef.current;
      const hiddenAt = hiddenAtRef.current;
      if (!contact) return;
      // Require the tab to have actually been backgrounded for a bit —
      // guards against accidental triggers with no real call in between.
      if (hiddenAt && Date.now() - hiddenAt > 1000) {
        setCallModalContact(contact);
        clearPending();
      }
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        if (pendingCallRef.current) hiddenAtRef.current = Date.now();
      } else {
        maybeShowRemark();
      }
    }

    function handleFocus() {
      maybeShowRemark();
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  function handleCallStart(contact: Contact) {
    pendingCallRef.current = contact;
    hiddenAtRef.current = null;
    // If nothing brings the tab back into focus (e.g. the tel: link did
    // nothing, or the person never actually left), stop waiting after a
    // while so a stale contact can't trigger the modal much later.
    window.setTimeout(() => {
      if (pendingCallRef.current?.id === contact.id) {
        pendingCallRef.current = null;
        hiddenAtRef.current = null;
      }
    }, 10 * 60 * 1000);
  }

  async function handleSaveRemark(
    status: CallStatus,
    remark: string,
    source: "typed" | "voice"
  ) {
    if (!callModalContact) return;
    setSavingRemark(true);
    try {
      const res = await fetch(`/api/contacts/${callModalContact.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, remark, source }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify("error", data.error ?? "Couldn't save that remark.");
        return;
      }
      setContacts((prev) =>
        prev.map((c) =>
          c.id === callModalContact.id ? { ...c, callNotes: [data.note] } : c
        )
      );
      notify(
        "success",
        status === "no_response"
          ? "Logged as no response."
          : status === "active"
          ? "Logged as active."
          : "Call remark saved."
      );
      setCallModalContact(null);
    } catch {
      notify("error", "Network error. Please try again.");
    } finally {
      setSavingRemark(false);
    }
  }

  function openHistory(contact: Contact) {
    setHistoryContact(contact);
  }

  function handleNoteDeletedInHistory() {
    // A deleted note might have been the "latest" one shown in the list
    // preview, so just resync from the server rather than guess locally.
    loadContacts();
  }

  async function loadContacts() {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/contacts");
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      setContacts(data.contacts);
    } catch {
      setLoadError("Couldn't load your contacts. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phoneNumber.toLowerCase().includes(q) ||
        (c.email ?? "").toLowerCase().includes(q) ||
        (c.notes ?? "").toLowerCase().includes(q) ||
        (c.callNotes?.[0]?.remark ?? "").toLowerCase().includes(q)
    );
  }, [contacts, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, Contact[]>();
    for (const c of filtered) {
      const letter = /[A-Za-z]/.test(c.name[0]) ? c.name[0].toUpperCase() : "#";
      if (!map.has(letter)) map.set(letter, []);
      map.get(letter)!.push(c);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  const activeLetters = useMemo(
    () => new Set(grouped.map(([letter]) => letter)),
    [grouped]
  );

  function scrollToLetter(letter: string) {
    sectionRefs.current[letter]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openAddForm() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEditForm(contact: Contact) {
    setEditing(contact);
    setFormOpen(true);
  }

  async function handleFormSubmit(values: ContactFormValues) {
    setSaving(true);
    try {
      const isEdit = !!editing;
      const res = await fetch(isEdit ? `/api/contacts/${editing!.id}` : "/api/contacts", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.errors) return data.errors;
        notify("error", data.error ?? "Something went wrong.");
        return;
      }

      setContacts((prev) => {
        if (isEdit) {
          return prev.map((c) => (c.id === data.contact.id ? data.contact : c));
        }
        return [...prev, data.contact];
      });

      notify("success", isEdit ? "Contact updated." : "Contact added.");
      setFormOpen(false);
      setEditing(null);
    } catch {
      notify("error", "Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteConfirmed() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/contacts/${pendingDelete.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        notify("error", data.error ?? "Couldn't delete contact.");
        return;
      }
      setContacts((prev) => prev.filter((c) => c.id !== pendingDelete.id));
      notify("success", `${pendingDelete.name} deleted.`);
      setPendingDelete(null);
    } catch {
      notify("error", "Network error. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 pb-24 pt-8 sm:px-6">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-white">
            <BookUser size={19} />
          </div>
          <div>
            <h1 className="font-display text-xl leading-tight text-ink sm:text-2xl">
              Talkora
            </h1>
            <p className="text-[11px] leading-tight text-ink-soft/70 sm:text-xs">
              Your Intelligent Contact Companion
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            aria-label="Refresh"
            title="Refresh"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink-soft transition-colors active:scale-95 hover:bg-paper hover:text-ink sm:h-10 sm:w-10"
          >
            <RefreshCw size={18} />
          </button>
          {activeTab === "contacts" && (
            <button
              type="button"
              onClick={openAddForm}
              className="flex items-center gap-1.5 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition-transform active:scale-95 hover:scale-[1.03]"
            >
              <Plus size={18} strokeWidth={2.5} />
              Add
            </button>
          )}
        </div>
      </header>

      <div className="mb-5 flex gap-1 rounded-full border border-line bg-card p-1">
        <button
          type="button"
          onClick={() => setActiveTab("dashboard")}
          className={`flex flex-1 items-center justify-center gap-1 rounded-full px-1 py-2.5 text-xs font-semibold transition-colors sm:gap-1.5 sm:text-sm ${
            activeTab === "dashboard"
              ? "bg-ink text-white"
              : "text-ink-soft hover:bg-paper"
          }`}
        >
          <LayoutGrid size={16} className="shrink-0" />
          Dashboard
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("contacts")}
          className={`flex flex-1 items-center justify-center gap-1 rounded-full px-1 py-2.5 text-xs font-semibold transition-colors sm:gap-1.5 sm:text-sm ${
            activeTab === "contacts"
              ? "bg-ink text-white"
              : "text-ink-soft hover:bg-paper"
          }`}
        >
          <BookUser size={16} className="shrink-0" />
          Contacts
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`flex flex-1 items-center justify-center gap-1 rounded-full px-1 py-2.5 text-xs font-semibold transition-colors sm:gap-1.5 sm:text-sm ${
            activeTab === "history"
              ? "bg-ink text-white"
              : "text-ink-soft hover:bg-paper"
          }`}
        >
          <History size={16} className="shrink-0" />
          History
        </button>
      </div>

      {activeTab === "dashboard" && (
        <DashboardTab
          contacts={contacts}
          onEdit={openEditForm}
          onDelete={setPendingDelete}
          onCallStart={handleCallStart}
          onViewHistory={openHistory}
          onLogCall={setCallModalContact}
        />
      )}

      {activeTab === "history" && <CallHistoryTab notify={notify} />}

      {activeTab === "contacts" && (
        <>
          <div className="sticky top-0 z-20 -mx-4 mb-5 bg-paper/95 px-4 pb-3 pt-1 backdrop-blur sm:-mx-6 sm:px-6">
            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, number, email, or notes"
                className="w-full rounded-full border border-line bg-card py-3 pl-10 pr-12 text-sm text-ink outline-none transition-colors placeholder:text-ink-soft/60 focus:border-call"
              />
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
                <VoiceSearchButton
                  onResult={(transcript) => setSearch(transcript)}
                  onError={(message) => notify("error", message)}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="min-w-0 flex-1 space-y-6">
              {loading && (
                <ul className="space-y-2">
                  {[...Array(4)].map((_, i) => (
                    <li key={i} className="h-[68px] animate-pulse rounded-card bg-card/70" />
                  ))}
                </ul>
              )}

              {!loading && loadError && (
                <div className="rounded-card border border-danger/30 bg-danger/5 px-5 py-8 text-center">
                  <p className="text-sm text-danger">{loadError}</p>
                  <button
                    onClick={loadContacts}
                    className="mt-3 rounded-full bg-danger px-4 py-1.5 text-xs font-semibold text-white"
                  >
                    Retry
                  </button>
                </div>
              )}

              {!loading && !loadError && contacts.length === 0 && (
                <EmptyState variant="no-contacts" onAdd={openAddForm} />
              )}

              {!loading && !loadError && contacts.length > 0 && filtered.length === 0 && (
                <EmptyState variant="no-results" />
              )}

              {!loading &&
                !loadError &&
                grouped.map(([letter, group]) => (
                  <section
                    key={letter}
                    ref={(el) => {
                      sectionRefs.current[letter] = el;
                    }}
                  >
                    <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-ink-soft/70">
                      {letter}
                    </p>
                    <ul className="space-y-2">
                      {group.map((contact) => (
                        <li key={contact.id}>
                          <ContactRow
                            contact={contact}
                            onEdit={() => openEditForm(contact)}
                            onDelete={() => setPendingDelete(contact)}
                            onCallStart={() => handleCallStart(contact)}
                            onViewHistory={() => openHistory(contact)}
                            onLogCall={() => setCallModalContact(contact)}
                          />
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
            </div>

            <AlphabetRail activeLetters={activeLetters} onSelect={scrollToLetter} />
          </div>
        </>
      )}

      {formOpen && (
        <ContactForm
          editing={editing}
          busy={saving}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      )}

      {pendingDelete && (
        <ConfirmDialog
          name={pendingDelete.name}
          busy={deleting}
          onConfirm={handleDeleteConfirmed}
          onCancel={() => setPendingDelete(null)}
        />
      )}

      {callModalContact && (
        <CallRemarkModal
          contact={callModalContact}
          busy={savingRemark}
          onSave={handleSaveRemark}
          onSkip={() => setCallModalContact(null)}
        />
      )}

      {historyContact && (
        <CallHistoryModal
          contact={historyContact}
          onClose={() => setHistoryContact(null)}
          onNoteDeleted={handleNoteDeletedInHistory}
        />
      )}

      <ToastStack toasts={toasts} />
    </main>
  );
}
