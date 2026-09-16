// Ported from fp-design-system/v3 components/core/Panel.jsx.
// The single container primitive — every dashboard screen is a grid of Panels.
export function Panel({
  title,
  subtitle,
  action,
  footer,
  padded = false,
  children,
  className = "",
}: {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  footer?: React.ReactNode;
  padded?: boolean;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-[10px] border border-fp-border-card bg-fp-surface-card ${className}`}
    >
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-fp-border-hairline p-[14px_16px]">
          <div>
            {title && <div className="text-[13.5px] font-bold text-fp-text-primary">{title}</div>}
            {subtitle && <div className="mt-0.5 text-[11px] text-fp-text-muted">{subtitle}</div>}
          </div>
          {action}
        </div>
      )}
      <div className={padded ? "p-4" : ""}>{children}</div>
      {footer && (
        <div className="border-t border-fp-border-hairline bg-fp-surface-inset p-[14px_16px]">
          {footer}
        </div>
      )}
    </div>
  );
}
