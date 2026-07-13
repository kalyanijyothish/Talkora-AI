import { BookUser, SearchX } from "lucide-react";

export default function EmptyState({
  variant,
  onAdd,
}: {
  variant: "no-contacts" | "no-results";
  onAdd?: () => void;
}) {
  if (variant === "no-results") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-card/60 px-6 py-16 text-center">
        <SearchX size={28} className="text-ink-soft" strokeWidth={1.5} />
        <p className="font-display text-lg text-ink">No matches</p>
        <p className="max-w-xs text-sm text-ink-soft">
          No contact matches that search. Try a different name or number.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-card border border-dashed border-line bg-card/60 px-6 py-20 text-center">
      <BookUser size={32} className="text-ink-soft" strokeWidth={1.5} />
      <div>
        <p className="font-display text-xl text-ink">Your book is empty</p>
        <p className="mx-auto mt-1 max-w-xs text-sm text-ink-soft">
          Add the first person you want to reach in one tap.
        </p>
      </div>
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03] active:scale-[0.98]"
        >
          Add your first contact
        </button>
      )}
    </div>
  );
}
