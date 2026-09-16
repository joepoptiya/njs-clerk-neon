"use client";

// Ported from fp-design-system/v3 components/marketing/SiteNav.jsx.
// Sticky, blurred marketing nav. Collapses links to a disclosure menu below
// 940px; "Sign in" drops below 940px; the CTA survives to 620px.
import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { LogoLockup } from "./logo";
import { ByTheme } from "./by-theme";
import type { CONTENT } from "./content";

export function SiteNav({
  links,
  ctaLabel = "Start a project",
}: {
  links: typeof CONTENT.nav;
  ctaLabel?: string;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [w, setW] = useState(1200);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const measure = () => setW(ref.current?.clientWidth || window.innerWidth);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const compact = w < 940;

  return (
    <header
      ref={ref}
      className="sticky top-0 z-50 border-b border-fp-border-card backdrop-blur-[10px]"
      style={{ background: "var(--chrome-scrim)" }}
    >
      <div className="mx-auto flex min-h-[68px] max-w-[1200px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#top" className="flex flex-none items-center no-underline">
          <ByTheme
            dark={<LogoLockup theme="dark" iconSize={34} tagline={false} />}
            light={<LogoLockup theme="light" iconSize={34} tagline={false} />}
          />
        </a>

        {!compact && (
          <nav className="ml-3.5 flex items-center gap-5.5">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="whitespace-nowrap text-[13.5px] font-medium text-fp-text-secondary no-underline"
              >
                {l.label}
              </a>
            ))}
          </nav>
        )}

        <div className="flex-1" />

        <button
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          aria-label="Toggle light and dark"
          className="flex size-9 flex-none cursor-pointer items-center justify-center rounded-lg border border-fp-border-card bg-fp-surface-card text-[14px] text-fp-text-secondary"
        >
          <ByTheme dark="☾" light="☀" />
        </button>

        {!compact && (
          <SignInButton mode="modal">
            <button
              type="button"
              className="rounded-lg border border-fp-navy-400 px-4 py-2.5 text-[13px] font-bold text-fp-text-secondary no-underline"
              style={{ borderColor: "var(--fp-navy-400)" }}
            >
              Sign in
            </button>
          </SignInButton>
        )}

        {w >= 620 && (
          <SignUpButton mode="modal">
            <button
              type="button"
              className="whitespace-nowrap rounded-lg border px-4 py-2.5 text-[13px] font-bold no-underline"
              style={{ background: "var(--fp-orange-500)", color: "var(--text-on-accent)", borderColor: "var(--fp-orange-500)" }}
            >
              {ctaLabel}
            </button>
          </SignUpButton>
        )}

        {compact && (
          <button
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            className="flex size-9 flex-none cursor-pointer items-center justify-center rounded-lg border border-fp-border-card bg-fp-surface-card text-[14px] text-fp-text-secondary"
          >
            ☰
          </button>
        )}
      </div>

      {compact && open && (
        <div className="flex flex-col border-t border-fp-border-card bg-fp-surface-chrome px-4 pt-2.5 pb-4 sm:px-6 lg:px-8">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              className="border-b border-fp-border-hairline py-2.5 text-[14px] font-semibold text-fp-text-secondary no-underline"
            >
              {l.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
