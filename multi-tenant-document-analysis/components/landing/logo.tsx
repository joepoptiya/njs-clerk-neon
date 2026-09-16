// Ported from fp-design-system/v3 components/core/Logo.jsx.
// Resolves variant x theme to the right asset in public/brand/ so callers
// never hand-wire a path — a light asset on a dark ground is the most common
// branding mistake per the design system README.
import Image from "next/image";

type LogoVariant = "icon" | "glyph" | "wordmark" | "tile";
type LogoTheme = "dark" | "light";

const FILES: Record<LogoVariant, Record<LogoTheme, string>> = {
  icon: { dark: "fp-icon-dark.svg", light: "fp-icon-light.svg" },
  glyph: { dark: "fp-glyph-dark.svg", light: "fp-glyph-light.svg" },
  wordmark: { dark: "fp-wordmark-dark.svg", light: "fp-wordmark-light.svg" },
  tile: { dark: "fp-app-tile.svg", light: "fp-app-tile.svg" },
};

// Below this the detailed icon's circuit traces and window turn to mud.
const ICON_FLOOR = 40;

export function Logo({
  variant = "icon",
  theme = "dark",
  size,
  height,
  className,
}: {
  variant?: LogoVariant;
  theme?: LogoTheme;
  size?: number;
  height?: number;
  className?: string;
}) {
  let v = variant;
  if (v === "icon" && size && size < ICON_FLOOR) v = "glyph";
  const file = FILES[v][theme];
  const isWordmark = v === "wordmark";
  const h = isWordmark ? height ?? size ?? 40 : height ?? size ?? 34;
  const w = isWordmark ? h * 3.2 : h;

  return (
    <Image
      src={`/brand/${file}`}
      alt="FlipPositive LLC"
      width={w}
      height={h}
      className={className}
      style={{ display: "block", flex: "none", width: isWordmark ? "auto" : h, height: h }}
      priority
    />
  );
}

// Icon + two-tone type, set live rather than as an image, so it inherits the
// theme and stays crisp at any size. The app sidebar and marketing nav use this.
export function LogoLockup({
  theme = "dark",
  iconSize = 34,
  tagline = true,
}: {
  theme?: LogoTheme;
  iconSize?: number;
  tagline?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <Logo variant="icon" theme={theme} size={iconSize} />
      <div className="leading-none">
        <div
          className="font-display font-bold"
          style={{ fontSize: iconSize * 0.56, letterSpacing: "0.2px" }}
        >
          <span className="text-fp-text-primary">Flip</span>
          <span className="text-fp-accent-ink">Positive</span>
        </div>
        {tagline && (
          <div
            className="mt-[3px] font-semibold text-fp-text-muted"
            style={{ fontSize: 9, letterSpacing: "2.4px" }}
          >
            PLAN · BUILD · FLIP
          </div>
        )}
      </div>
    </div>
  );
}
