"use client";

import { useMemo, useState } from "react";
import {
  PhoneOutgoing,
  PhoneMissed,
  CheckCircle2,
  UserX,
  Users,
  LayoutGrid,
} from "lucide-react";
import ContactRow from "./ContactRow";
import type { Contact } from "@/types/contact";

type Bucket = "all" | "follow_up" | "active" | "no_response" | "not_contacted";

export default function DashboardTab({
  contacts,
  onEdit,
  onDelete,
  onCallStart,
  onViewHistory,
  onLogCall,
}: {
  contacts: Contact[];
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
  onCallStart: (contact: Contact) => void;
  onViewHistory: (contact: Contact) => void;
  onLogCall: (contact: Contact) => void;
}) {
  const [selected, setSelected] = useState<Bucket | null>(null);

  const buckets = useMemo(() => {
    const followUp: Contact[] = [];
    const active: Contact[] = [];
    const noResponse: Contact[] = [];
    const notContacted: Contact[] = [];

    for (const contact of contacts) {
      const latest = contact.callNotes?.[0];
      if (!latest) {
        notContacted.push(contact);
      } else if (latest.status === "no_response") {
        noResponse.push(contact);
      } else if (latest.status === "active") {
        active.push(contact);
      } else {
        followUp.push(contact);
      }
    }

    return {
      all: contacts,
      follow_up: followUp,
      active,
      no_response: noResponse,
      not_contacted: notContacted,
    };
  }, [contacts]);

  const totalCard = {
    label: "Total Contacts",
    count: contacts.length,
    icon: <Users size={20} />,
    activeClasses: "border-ink bg-ink text-white",
    idleClasses: "border-line bg-card text-ink hover:border-ink/40",
  };

  const cards: {
    key: Bucket;
    label: string;
    count: number;
    icon: React.ReactNode;
    activeClasses: string;
    idleClasses: string;
  }[] = [
    {
      key: "follow_up",
      label: "Follow Up",
      count: buckets.follow_up.length,
      icon: <PhoneOutgoing size={20} />,
      activeClasses: "border-whats bg-whats text-white",
      idleClasses: "border-line bg-card text-ink hover:border-whats/50",
    },
    {
      key: "active",
      label: "Active",
      count: buckets.active.length,
      icon: <CheckCircle2 size={20} />,
      activeClasses: "border-call bg-call text-white",
      idleClasses: "border-line bg-card text-ink hover:border-call/50",
    },
    {
      key: "no_response",
      label: "No Response",
      count: buckets.no_response.length,
      icon: <PhoneMissed size={20} />,
      activeClasses: "border-danger bg-danger text-white",
      idleClasses: "border-line bg-card text-ink hover:border-danger/50",
    },
    {
      key: "not_contacted",
      label: "Not Contacted Yet",
      count: buckets.not_contacted.length,
      icon: <UserX size={20} />,
      activeClasses: "border-ink bg-ink text-white",
      idleClasses: "border-line bg-card text-ink hover:border-ink/40",
    },
  ];

  const activeList = selected ? buckets[selected] : [];
  const activeLabel =
    selected === "all" ? totalCard.label : cards.find((c) => c.key === selected)?.label;

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => setSelected(selected === "all" ? null : "all")}
        className={`flex w-full items-center gap-3 rounded-card border px-4 py-4 text-left transition-colors active:scale-[0.99] ${
          selected === "all" ? totalCard.activeClasses : totalCard.idleClasses
        }`}
      >
        <span className={selected === "all" ? "text-white" : "text-ink-soft"}>
          {totalCard.icon}
        </span>
        <span className="font-display text-2xl leading-none sm:text-3xl">
          {totalCard.count}
        </span>
        <span
          className={`text-sm font-semibold ${
            selected === "all" ? "text-white/90" : "text-ink-soft"
          }`}
        >
          {totalCard.label}
        </span>
      </button>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {cards.map((card) => {
          const isSelected = selected === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => setSelected(isSelected ? null : card.key)}
              className={`flex flex-col items-center gap-1.5 rounded-card border px-2 py-4 text-center transition-colors active:scale-[0.98] sm:items-start sm:px-4 ${
                isSelected ? card.activeClasses : card.idleClasses
              }`}
            >
              <span
                className={isSelected ? "text-white" : "text-ink-soft"}
                aria-hidden
              >
                {card.icon}
              </span>
              <span className="font-display text-2xl leading-none sm:text-3xl">
                {card.count}
              </span>
              <span
                className={`text-[11px] font-semibold leading-tight sm:text-xs ${
                  isSelected ? "text-white/90" : "text-ink-soft"
                }`}
              >
                {card.label}
              </span>
            </button>
          );
        })}
      </div>

      {!selected && (
        <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-card/60 px-6 py-14 text-center">
          <LayoutGrid size={26} className="text-ink-soft" strokeWidth={1.5} />
          <p className="text-sm text-ink-soft">
            Tap a number above to see who&apos;s in that group.
          </p>
        </div>
      )}

      {selected && activeList.length === 0 && (
        <div className="rounded-card border border-dashed border-line bg-card/60 px-6 py-14 text-center">
          <p className="text-sm text-ink-soft">Nobody&apos;s in this group right now.</p>
        </div>
      )}

      {selected && activeList.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink-soft/70">
            {activeLabel} · {activeList.length}
          </p>
          <ul className="space-y-2">
            {activeList.map((contact) => (
              <li key={contact.id}>
                <ContactRow
                  contact={contact}
                  onEdit={() => onEdit(contact)}
                  onDelete={() => onDelete(contact)}
                  onCallStart={() => onCallStart(contact)}
                  onViewHistory={() => onViewHistory(contact)}
                  onLogCall={() => onLogCall(contact)}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
