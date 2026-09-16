// Ported from fp-design-system/v3 components/core/Tag.jsx.
// Shared between the marketing site and the logged-in app — the three brand
// statuses (ON TRACK / PENDING / AT RISK) must keep the same colours everywhere.
const TONES = {
  ontrack: ["var(--status-ontrack-bg)", "var(--status-ontrack-fg)", "var(--status-ontrack-bd)"],
  pending: ["var(--status-pending-bg)", "var(--status-pending-fg)", "var(--status-pending-bd)"],
  risk: ["var(--status-risk-bg)", "var(--status-risk-fg)", "var(--status-risk-bd)"],
  neutral: ["var(--status-neutral-bg)", "var(--status-neutral-fg)", "var(--status-neutral-bd)"],
} as const;

export function Tag({
  tone = "neutral",
  size = "sm",
  children,
}: {
  tone?: keyof typeof TONES;
  size?: "sm" | "md";
  children: React.ReactNode;
}) {
  const [bg, fg, bd] = TONES[tone];
  return (
    <span
      className="inline-block whitespace-nowrap rounded-full font-bold"
      style={{
        background: bg,
        color: fg,
        border: `1px solid ${bd}`,
        fontSize: size === "md" ? 11 : 10.5,
        padding: size === "md" ? "5px 11px" : "3px 9px",
        letterSpacing: "0.3px",
      }}
    >
      {children}
    </span>
  );
}
