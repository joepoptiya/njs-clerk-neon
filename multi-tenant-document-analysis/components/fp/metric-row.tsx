// Ported from fp-design-system/v3 components/data/MetricRow.jsx.
const TONE_COLOR = {
  default: "var(--text-primary)",
  up: "var(--status-ontrack-fg)",
  down: "var(--status-risk-fg)",
  warn: "var(--status-pending-fg)",
  accent: "var(--fp-orange-500)",
} as const;

export function MetricRow({
  label,
  value,
  tone = "default",
  divider = true,
  emphasis = false,
}: {
  label: string;
  value: string;
  tone?: keyof typeof TONE_COLOR;
  divider?: boolean;
  emphasis?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between py-2 text-[12.5px] ${divider ? "border-b border-fp-border-hairline" : ""}`}
    >
      <span className={emphasis ? "font-bold text-fp-text-primary" : "text-fp-text-secondary"}>
        {label}
      </span>
      <span
        className={`font-mono ${emphasis ? "font-bold" : "font-medium"}`}
        style={{ color: emphasis ? TONE_COLOR.accent : TONE_COLOR[tone] }}
      >
        {value}
      </span>
    </div>
  );
}
