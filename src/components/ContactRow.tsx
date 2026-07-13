"use client";

import { Phone, MessageCircle, Pencil, Trash2, History, MessageSquarePlus } from "lucide-react";
import Avatar from "./Avatar";
import type { Contact } from "@/types/contact";
import { toDialable, toWhatsAppNumber } from "@/lib/validation";

export default function ContactRow({
  contact,
  onEdit,
  onDelete,
  onCallStart,
  onViewHistory,
  onLogCall,
}: {
  contact: Contact;
  onEdit: () => void;
  onDelete: () => void;
  onCallStart: () => void;
  onViewHistory: () => void;
  onLogCall: () => void;
}) {
  const telHref = `tel:${toDialable(contact.phoneNumber)}`;
  const waHref = `https://wa.me/${toWhatsAppNumber(contact.phoneNumber)}`;
  const lastCall = contact.callNotes?.[0];

  return (
    <div className="group flex flex-col gap-3 rounded-card border border-line bg-card px-3 py-3 shadow-card transition-shadow hover:shadow-card-hover sm:flex-row sm:items-center sm:gap-3 sm:px-4">
      <div className="flex items-center gap-3">
        <Avatar name={contact.name} size={48} />

        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base text-ink sm:text-[15px]">
            {contact.name}
          </p>
          <p className="truncate text-sm text-ink-soft">{contact.phoneNumber}</p>
          {contact.notes && (
            <p className="mt-0.5 truncate text-xs text-ink-soft/70">{contact.notes}</p>
          )}
          {lastCall && (
            <button
              type="button"
              onClick={onViewHistory}
              className="mt-0.5 block truncate text-left text-xs italic text-ink-soft/70 hover:text-call hover:underline"
            >
              {lastCall.status === "no_response"
                ? "Last call: No response"
                : lastCall.status === "active"
                ? "Last call: Active"
                : `Last call: ${lastCall.remark}`}
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-1.5 sm:shrink-0 sm:justify-end">
        <ActionButton
          href={telHref}
          onClick={onCallStart}
          label={`Call ${contact.name}`}
          className="bg-call/10 text-call hover:bg-call hover:text-white"
        >
          <Phone size={20} strokeWidth={2.25} />
        </ActionButton>
        <ActionButton
          href={waHref}
          external
          label={`WhatsApp ${contact.name}`}
          className="bg-whats/10 text-whats hover:bg-whats hover:text-white"
        >
          <MessageCircle size={20} strokeWidth={2.25} />
        </ActionButton>
        <ActionButton
          label={`Log a call for ${contact.name}`}
          onClick={onLogCall}
          className="text-ink-soft hover:bg-call/10 hover:text-call"
        >
          <MessageSquarePlus size={19} strokeWidth={2.25} />
        </ActionButton>
        <ActionButton
          label={`Call history for ${contact.name}`}
          onClick={onViewHistory}
          className="text-ink-soft hover:bg-paper hover:text-ink"
        >
          <History size={19} strokeWidth={2.25} />
        </ActionButton>
        <ActionButton
          label={`Edit ${contact.name}`}
          onClick={onEdit}
          className="text-ink-soft hover:bg-paper hover:text-ink"
        >
          <Pencil size={19} strokeWidth={2.25} />
        </ActionButton>
        <ActionButton
          label={`Delete ${contact.name}`}
          onClick={onDelete}
          className="text-ink-soft hover:bg-danger/10 hover:text-danger"
        >
          <Trash2 size={19} strokeWidth={2.25} />
        </ActionButton>
      </div>
    </div>
  );
}

function ActionButton({
  href,
  external,
  onClick,
  label,
  className,
  children,
}: {
  href?: string;
  external?: boolean;
  onClick?: () => void;
  label: string;
  className: string;
  children: React.ReactNode;
}) {
  const shared =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors active:scale-95 sm:h-10 sm:w-10";

  if (href) {
    return (
      <a
        href={href}
        aria-label={label}
        title={label}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        onClick={onClick}
        className={`${shared} ${className}`}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`${shared} ${className}`}
    >
      {children}
    </button>
  );
}
