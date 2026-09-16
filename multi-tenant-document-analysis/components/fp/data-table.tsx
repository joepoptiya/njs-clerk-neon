// Ported from fp-design-system/v3 components/data/DataTable.jsx.
// Grid-based table (not a <table>) so cells can hold bars/pills. Folds into
// stacked cards below 1000px via container-query breakpoints on the wrapper.
export interface DataTableColumn {
  key: string;
  header: string;
  width?: string;
  align?: "left" | "right";
  mono?: boolean;
  /** The identifying column — bolded, and its micro-label is suppressed when folded. */
  primary?: boolean;
  /** Span the full width when folded — for a cell holding a progress bar. */
  foldFull?: boolean;
}

export function DataTable({
  columns,
  rows,
  onRowClick,
  footer,
}: {
  columns: DataTableColumn[];
  rows: Record<string, React.ReactNode>[];
  onRowClick?: (row: Record<string, React.ReactNode>, index: number) => void;
  footer?: React.ReactNode;
}) {
  const gridTemplate = columns.map((c) => c.width ?? "1fr").join(" ");

  return (
    <div>
      {/* Column heads — hidden below 1000px, replaced by per-cell micro-labels */}
      <div
        className="hidden border-b border-fp-border-hairline p-[9px_16px] min-[1000px]:grid"
        style={{ gridTemplateColumns: gridTemplate, gap: 12 }}
      >
        {columns.map((c) => (
          <span
            key={c.key}
            className="text-[10px] font-semibold uppercase tracking-[1px] text-fp-text-faint"
            style={{ textAlign: c.align === "right" ? "right" : "left" }}
          >
            {c.header}
          </span>
        ))}
      </div>

      <div>
        {rows.map((row, i) => (
          <div
            key={i}
            onClick={onRowClick ? () => onRowClick(row, i) : undefined}
            className={`grid grid-cols-1 gap-2 border-b border-fp-border-hairline p-[12px_16px] min-[1000px]:gap-3 min-[1000px]:[grid-template-columns:var(--fp-row-grid)] ${
              onRowClick ? "cursor-pointer hover:bg-fp-surface-raised" : ""
            }`}
            style={{ ["--fp-row-grid" as string]: gridTemplate }}
          >
            {columns.map((c) => (
              <div
                key={c.key}
                style={{
                  textAlign: c.align === "right" ? "right" : "left",
                  fontFamily: c.mono ? "var(--font-mono)" : undefined,
                  fontWeight: c.primary ? 600 : undefined,
                }}
              >
                {row[c.key]}
              </div>
            ))}
          </div>
        ))}
      </div>

      {footer && (
        <div className="border-t border-fp-border-hairline bg-fp-surface-inset p-[12px_16px]">
          {footer}
        </div>
      )}
    </div>
  );
}
