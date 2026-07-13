const PALETTE = ["#2B5D8C", "#3E7D5C", "#9C3B3B", "#8A6D2F", "#4C4A8C"];

function hueFor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-display text-white"
      style={{
        width: size,
        height: size,
        backgroundColor: hueFor(name),
        fontSize: size * 0.38,
      }}
      aria-hidden
    >
      {initialsFor(name)}
    </div>
  );
}
