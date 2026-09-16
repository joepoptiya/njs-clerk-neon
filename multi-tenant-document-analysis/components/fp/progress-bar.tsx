// Ported from fp-design-system/v3 components/data/ProgressBar.jsx.
const TONE_COLOR: Record<string, string> = {
  accent: "var(--fp-orange-500)",
  complete: "var(--status-ontrack-fg)",
  over: "var(--status-risk-fg)",
  info: "var(--fp-info-400, #1D4ED8)",
  warn: "var(--status-pending-fg)",
};

export function ProgressBar({
  value,
  tone = "accent",
  height = 6,
}: {
  value: number;
  tone?: string;
  height?: number;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className="w-full overflow-hidden rounded-full"
      style={{ height, background: "var(--surface-track)" }}
    >
      <div
        className="h-full rounded-full"
        style={{ width: `${clamped}%`, background: TONE_COLOR[tone] ?? TONE_COLOR.accent }}
      />
    </div>
  );
}
