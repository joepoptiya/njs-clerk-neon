// Ported from fp-design-system/v3 components/data/StatCard.jsx.
// Portfolio KPI tile. Six across is the canonical dashboard row.
const DELTA_TONE = {
  up: "var(--status-ontrack-fg)",
  down: "var(--status-risk-fg)",
  warn: "var(--status-pending-fg)",
  neutral: "var(--text-muted)",
} as const;

export function StatCard({
  label,
  value,
  delta,
  deltaTone = "neutral",
}: {
  label: string;
  value: string;
  delta?: string;
  deltaTone?: keyof typeof DELTA_TONE;
}) {
  return (
    <div className="rounded-[9px] border border-fp-border-card bg-fp-surface-card p-4">
      <div className="text-[10px] font-semibold uppercase tracking-[1.2px] text-fp-text-faint">
        {label}
      </div>
      <div className="mt-1.5 font-mono text-[21px] font-bold text-fp-text-numeric" style={{ letterSpacing: "-0.6px" }}>
        {value}
      </div>
      {delta && (
        <div className="mt-1 text-[11px]" style={{ color: DELTA_TONE[deltaTone] }}>
          {delta}
        </div>
      )}
    </div>
  );
}
