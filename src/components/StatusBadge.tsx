import { PhoneOutgoing, PhoneMissed, CheckCircle2 } from "lucide-react";
import type { CallStatus } from "@/types/contact";

export default function StatusBadge({ status }: { status: CallStatus }) {
  if (status === "no_response") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-danger/10 px-2 py-0.5 text-[11px] font-semibold text-danger">
        <PhoneMissed size={11} />
        No Response
      </span>
    );
  }

  if (status === "active") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-call/10 px-2 py-0.5 text-[11px] font-semibold text-call">
        <CheckCircle2 size={11} />
        Active
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-whats/10 px-2 py-0.5 text-[11px] font-semibold text-whats">
      <PhoneOutgoing size={11} />
      Follow Up
    </span>
  );
}
