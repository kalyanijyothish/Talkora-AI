"use client";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function AlphabetRail({
  activeLetters,
  onSelect,
}: {
  activeLetters: Set<string>;
  onSelect: (letter: string) => void;
}) {
  return (
    <nav
      aria-label="Jump to letter"
      className="sticky top-24 hidden h-fit shrink-0 flex-col items-center gap-[2px] rounded-card border border-line bg-card/70 px-1.5 py-3 md:flex"
    >
      {LETTERS.map((letter) => {
        const active = activeLetters.has(letter);
        return (
          <button
            key={letter}
            type="button"
            disabled={!active}
            onClick={() => onSelect(letter)}
            className={`h-5 w-5 rounded text-[10px] font-semibold transition-colors ${
              active
                ? "text-ink-soft hover:bg-ink hover:text-white"
                : "text-line"
            }`}
          >
            {letter}
          </button>
        );
      })}
    </nav>
  );
}
