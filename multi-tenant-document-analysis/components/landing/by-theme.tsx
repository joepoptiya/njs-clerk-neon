// Renders both theme variants and lets Tailwind's dark: variant pick one, so
// SSR output (no theme resolved yet) always matches the client's first
// paint. Use this instead of branching on next-themes' resolvedTheme for
// anything whose look depends on theme (logo images, icon swaps) — branching
// in JS causes a hydration mismatch, since the server can't know the
// visitor's stored theme preference.
export function ByTheme({ dark, light }: { dark: React.ReactNode; light: React.ReactNode }) {
  return (
    <>
      <span className="hidden dark:contents">{dark}</span>
      <span className="contents dark:hidden">{light}</span>
    </>
  );
}
