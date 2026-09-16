// Ported from fp-design-system/v3 components/marketing/SiteFooter.jsx.
// Brand block and link columns are two independently wrapping grids — a
// single auto-fit across all five would orphan the last columns at tablet
// widths.
import { LogoLockup } from "./logo";
import type { CONTENT } from "./content";

export function SiteFooter({
  theme,
  columns,
  legal,
  status = "All systems operational",
  blurb,
  year = new Date().getFullYear(),
}: {
  theme: "dark" | "light";
  columns: typeof CONTENT.footer.columns;
  legal: typeof CONTENT.footer.legal;
  status?: string;
  blurb?: string;
  year?: number;
}) {
  return (
    <footer className="border-t border-fp-border-card bg-fp-surface-chrome">
      <div className="mx-auto max-w-[1200px] px-4 pt-9 sm:px-6 sm:pt-12 lg:px-8 lg:pt-14">
        <div className="grid items-start gap-8 sm:gap-10 lg:gap-12" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))" }}>
          <div>
            <LogoLockup theme={theme} iconSize={30} tagline={false} />
            {blurb && (
              <p className="mt-3.5 max-w-[34ch] text-[12.5px] leading-[1.6] text-fp-text-muted">
                {blurb}
              </p>
            )}
            {status && (
              <div className="mt-4 flex items-center gap-1.5">
                <span className="size-1.5 rounded-full" style={{ background: "var(--fp-green-500)" }} />
                <span className="text-[11.5px] text-fp-text-muted">{status}</span>
              </div>
            )}
          </div>

          <div
            className="grid items-start gap-5 sm:gap-6 lg:col-span-2"
            style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 150px), 1fr))" }}
          >
            {columns.map((c) => (
              <div key={c.title}>
                <div className="mb-3 text-[10.5px] font-semibold text-fp-text-faint" style={{ letterSpacing: "1.4px" }}>
                  {c.title}
                </div>
                <div className="flex flex-col gap-2.5">
                  {c.links.map((l) => (
                    <a key={l.label} href={l.href} className="text-[13px] text-fp-text-secondary no-underline">
                      {l.label}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-fp-border-card py-5 sm:mt-11">
          <div className="text-[12px] text-fp-text-faint">© {year} FlipPositive LLC. All rights reserved.</div>
          <div className="flex flex-wrap gap-4.5">
            {legal.map((l) => (
              <a key={l.label} href={l.href} className="text-[12px] text-fp-text-faint no-underline">
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
