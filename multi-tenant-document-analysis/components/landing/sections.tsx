// Ported from fp-design-system/v3 ui_kits/flippositive-site/LandingPage.jsx.
// Fluid by construction rather than by breakpoint: clamp() for type and
// section padding, repeat(auto-fit,minmax(min(100%,Npx),1fr)) for every grid.
// The min(100%,N) guard is what stops a fixed minimum from overflowing a
// 360px phone — plain minmax(Npx,1fr) does not. Keep it on every grid below.
import { SignUpButton } from "@clerk/nextjs";
import { Logo } from "./logo";
import { Tag } from "@/components/fp/tag";
import { CONTENT } from "./content";

const sectionStyle: React.CSSProperties = {
  maxWidth: 1200,
  margin: "0 auto",
  padding: "clamp(48px,7vw,88px) clamp(16px,4vw,32px)",
};
const bandClass = "border-y border-fp-border-card bg-fp-surface-chrome";
const eyebrowClass = "text-[10.5px] font-bold text-fp-accent-ink";
const eyebrowStyle: React.CSSProperties = { letterSpacing: "1.8px" };
const h2Class = "mt-3 mb-2.5 font-display font-bold text-fp-text-numeric";
const h2Style: React.CSSProperties = { fontSize: "clamp(26px,3.4vw,38px)", lineHeight: 1.12 };
const leadClass = "max-w-[66ch] text-[15.5px] leading-[1.65] text-fp-text-secondary";
const cardClass = "rounded-[11px] border border-fp-border-card bg-fp-surface-card p-[18px]";

function BigBtn({ href, primary, children }: { href: string; primary: boolean; children: React.ReactNode }) {
  const className = "inline-flex cursor-pointer items-center justify-center rounded-[9px] px-[26px] py-3.5 text-[15px] font-bold no-underline";
  const style: React.CSSProperties = {
    background: primary ? "var(--fp-orange-500)" : "transparent",
    color: primary ? "var(--text-on-accent)" : "var(--text-primary)",
    border: `1px solid ${primary ? "var(--fp-orange-500)" : "var(--fp-navy-400)"}`,
  };

  // "#start" is the sign-up CTA everywhere it appears (hero, pricing, final
  // CTA) — open the Clerk sign-up modal instead of scrolling to the CTA
  // section, which would otherwise just point at more of the same buttons.
  if (href === "#start") {
    return (
      <SignUpButton mode="modal">
        <button type="button" className={className} style={style}>
          {children}
        </button>
      </SignUpButton>
    );
  }

  return (
    <a href={href} className={className} style={style}>
      {children}
    </a>
  );
}

export function Hero({ theme }: { theme: "dark" | "light" }) {
  return (
    <section style={{ ...sectionStyle, padding: "clamp(40px,7vw,84px) clamp(16px,4vw,32px) clamp(32px,5vw,56px)" }}>
      <div
        className="grid items-center"
        style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "clamp(28px,4vw,52px)" }}
      >
        <div>
          <div
            className="mb-5 inline-flex items-center gap-2 rounded-full px-3 py-[5px]"
            style={{ background: "var(--accent-wash)", border: "1px solid var(--status-ontrack-bd)" }}
          >
            <span className="size-1.5 rounded-full" style={{ background: "var(--fp-green-500)" }} />
            <span className="text-[11.5px] font-semibold" style={{ color: "var(--fp-text-3)" }}>
              {CONTENT.hero.kicker}
            </span>
          </div>
          <h1
            className="m-0 font-display font-bold text-fp-text-numeric text-balance"
            style={{ fontSize: "clamp(34px,5.2vw,58px)", lineHeight: 1.04 }}
          >
            {CONTENT.hero.headline}
          </h1>
          <p className="mt-5 max-w-[56ch] text-fp-text-secondary" style={{ fontSize: "clamp(15px,1.7vw,18px)", lineHeight: 1.62 }}>
            {CONTENT.hero.sub}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <BigBtn href="#start" primary>Start a project</BigBtn>
            <BigBtn href="#math" primary={false}>See the deal math</BigBtn>
          </div>
          <div className="mt-6.5 flex flex-wrap gap-5.5">
            {CONTENT.hero.stats.map((s) => (
              <div key={s.label}>
                <div className="font-mono text-[19px] font-bold text-fp-text-numeric" style={{ letterSpacing: "-0.4px" }}>
                  {s.value}
                </div>
                <div className="mt-[3px] text-[11.5px] text-fp-text-muted">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
        <ProductShot theme={theme} />
      </div>
    </section>
  );
}

// A live fragment of the real product rather than a screenshot — themes with
// the page and stays sharp. Keep it a simplification, not a second
// implementation of the dashboard.
function ProductShot({ theme }: { theme: "dark" | "light" }) {
  return (
    <div
      className="overflow-hidden rounded-[14px] border border-fp-border-card bg-fp-surface-card"
      style={{ boxShadow: "0 30px 70px rgba(0,0,0,.28)" }}
    >
      <div className="flex items-center gap-2.5 border-b border-fp-border-card bg-fp-surface-chrome px-3.5 py-2.5">
        <Logo variant="glyph" theme={theme} size={20} />
        <span className="text-[11.5px] font-semibold" style={{ color: "var(--fp-text-3)" }}>
          2808 Edison St · South Bend, IN
        </span>
        <span className="ml-auto">
          <Tag tone="ontrack">ON TRACK</Tag>
        </span>
      </div>
      <div
        className="grid gap-px bg-fp-border-card p-3.5"
        style={{ gridTemplateColumns: "repeat(auto-fit,minmax(112px,1fr))" }}
      >
        {CONTENT.shot.kpis.map((k) => (
          <div key={k.label} className="bg-fp-surface-chrome px-3 py-2.5">
            <div className="text-[9px] font-semibold text-fp-text-faint" style={{ letterSpacing: "1px" }}>
              {k.label}
            </div>
            <div className="mt-[5px] font-mono text-[14px] font-bold" style={{ color: k.tone }}>
              {k.value}
            </div>
          </div>
        ))}
      </div>
      <div className="px-3.5 pb-3.5">
        <div className="my-3 flex justify-between text-[11px] text-fp-text-secondary">
          <span>Rehab · day 108 of 180</span>
          <span className="font-mono">62%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-[5px] bg-fp-surface-track">
          <div className="h-full w-[62%]" style={{ background: "linear-gradient(90deg,var(--fp-orange-500),var(--fp-orange-300))" }} />
        </div>
        <div className="mt-3.5 overflow-hidden rounded-[9px] border border-fp-border-card">
          {CONTENT.shot.rows.map((r) => (
            <div
              key={r.name}
              className="grid items-center gap-2.5 border-b border-fp-border-hairline px-3 py-2.5 text-[11.5px]"
              style={{ gridTemplateColumns: "1.6fr 1fr auto" }}
            >
              <span className="font-semibold" style={{ color: "var(--fp-text-3)" }}>{r.name}</span>
              <span className="text-right font-mono text-fp-text-secondary">{r.amount}</span>
              <span className="whitespace-nowrap text-[9.5px] font-bold" style={{ color: r.tone }}>{r.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TrustBar() {
  return (
    <section className={bandClass}>
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-5 px-4 py-5.5 sm:gap-8 sm:px-6 lg:gap-11 lg:px-8">
        <span className="text-[10.5px] font-semibold text-fp-text-faint" style={{ letterSpacing: "1.6px" }}>
          CONNECTS TO
        </span>
        {CONTENT.integrations.map((i) => (
          <div key={i.name} className="flex items-center gap-2.5">
            <div
              className="flex size-6.5 flex-none items-center justify-center rounded-[7px] text-[10px] font-bold text-white"
              style={{ background: i.color }}
            >
              {i.abbr}
            </div>
            <span className="text-[13px] font-semibold text-fp-text-secondary">{i.name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Problem() {
  return (
    <section id="problem" style={sectionStyle}>
      <div className="grid items-start" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,380px),1fr))", gap: "clamp(24px,4vw,48px)" }}>
        <div>
          <div className={eyebrowClass} style={eyebrowStyle}>THE PROBLEM</div>
          <h2 className={h2Class} style={h2Style}>{CONTENT.problem.headline}</h2>
          <p className={leadClass}>{CONTENT.problem.lead}</p>
        </div>
        <div className="flex flex-col gap-2.5">
          {CONTENT.problem.items.map((p) => (
            <div key={p.title} className={`${cardClass} flex gap-3 rounded-[10px] px-4 py-3.5`}>
              <span className="flex-none text-[13px] font-bold leading-[1.35]" style={{ color: "var(--status-risk-fg)" }}>✕</span>
              <div>
                <div className="text-[13.5px] font-semibold text-fp-text-primary">{p.title}</div>
                <div className="mt-[3px] text-[12.5px] leading-[1.5] text-fp-text-muted">{p.body}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Features() {
  return (
    <section id="features" className={bandClass}>
      <div style={sectionStyle}>
        <div className={eyebrowClass} style={eyebrowStyle}>WHAT IT DOES</div>
        <h2 className={h2Class} style={h2Style}>{CONTENT.features.headline}</h2>
        <p className={leadClass}>{CONTENT.features.lead}</p>
        <div className="mt-8 grid gap-3.5" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,280px),1fr))" }}>
          {CONTENT.features.items.map((ft) => (
            <div key={ft.title} className={cardClass}>
              <div
                className="flex size-9 items-center justify-center rounded-[9px] text-[15px] text-fp-accent-ink"
                style={{ background: "var(--accent-wash)", border: "1px solid var(--status-ontrack-bd)" }}
              >
                {ft.icon}
              </div>
              <h3 className="mt-3.5 font-display text-[16px] font-bold text-fp-text-numeric">{ft.title}</h3>
              <p className="mt-[7px] text-[13px] leading-[1.55] text-fp-text-secondary">{ft.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DealMath() {
  const row = (r: (typeof CONTENT.math.proforma)[number]) => {
    const strong = r.kind === "total" || r.kind === "net";
    return (
      <div
        key={r.label}
        className="flex items-baseline justify-between gap-3.5 border-b border-fp-border-hairline px-4 py-2.5"
        style={{ background: strong ? "var(--surface-inset)" : "transparent" }}
      >
        <span className="text-[12.5px]" style={{ color: strong ? "var(--text-primary)" : "var(--text-secondary)", fontWeight: strong ? 700 : 500 }}>
          {r.label}
        </span>
        <span
          className="font-mono"
          style={{
            fontSize: r.kind === "net" ? 14 : 12.5,
            fontWeight: r.kind ? 700 : 500,
            color: r.kind === "net" ? "var(--status-ontrack-fg)" : r.kind === "total" ? "var(--accent-ink)" : "var(--fp-text-3)",
          }}
        >
          {r.value}
        </span>
      </div>
    );
  };
  return (
    <section id="math" style={sectionStyle}>
      <div className={eyebrowClass} style={eyebrowStyle}>THE NUMBERS THAT MATTER</div>
      <h2 className={h2Class} style={h2Style}>{CONTENT.math.headline}</h2>
      <p className={leadClass}>{CONTENT.math.lead}</p>
      <div className="mt-7.5 grid items-start gap-4" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
        <div className="overflow-hidden rounded-xl border border-fp-border-card bg-fp-surface-card">
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-fp-border-card px-4 py-3.5">
            <div>
              <div className="text-[13.5px] font-bold text-fp-text-primary">2808 Edison St</div>
              <div className="mt-0.5 text-[11px] text-fp-text-muted">South Bend, IN 46615 · 6-month hold</div>
            </div>
            <Tag tone="ontrack">A REAL DEAL</Tag>
          </div>
          {CONTENT.math.proforma.map(row)}
        </div>
        <div className="flex flex-col gap-3.5">
          {CONTENT.math.points.map((m) => (
            <div key={m.title} className={`${cardClass} px-4.5 py-4`}>
              <div className="font-mono text-xl font-bold text-fp-accent-ink" style={{ letterSpacing: "-0.4px" }}>{m.figure}</div>
              <div className="mt-1.5 text-[13.5px] font-semibold text-fp-text-primary">{m.title}</div>
              <div className="mt-1 text-[12.5px] leading-[1.5] text-fp-text-muted">{m.body}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Audiences() {
  return (
    <section id="who" className={bandClass}>
      <div style={sectionStyle}>
        <div className={eyebrowClass} style={eyebrowStyle}>BUILT FOR THE WHOLE TABLE</div>
        <h2 className={h2Class} style={h2Style}>{CONTENT.who.headline}</h2>
        <p className={leadClass}>{CONTENT.who.lead}</p>
        <div className="mt-7.5 grid gap-3.5" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,250px),1fr))" }}>
          {CONTENT.who.items.map((r) => (
            <div key={r.title} className={cardClass}>
              <div className="flex items-center gap-2.5">
                <div
                  className="flex size-8 flex-none items-center justify-center rounded-lg text-[11.5px] font-bold"
                  style={{ background: r.color, color: "#0F1A2E" }}
                >
                  {r.initials}
                </div>
                <div className="text-[14px] font-bold text-fp-text-numeric">{r.title}</div>
              </div>
              <p className="mt-3 text-[12.5px] leading-[1.55] text-fp-text-secondary">{r.body}</p>
              <div className="mt-3 border-t border-fp-border-hairline pt-3 text-[11px] text-fp-text-faint">{r.access}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Pricing() {
  return (
    <section id="pricing" style={sectionStyle}>
      <div className={eyebrowClass} style={eyebrowStyle}>PRICING</div>
      <h2 className={h2Class} style={h2Style}>{CONTENT.pricing.headline}</h2>
      <p className={leadClass}>{CONTENT.pricing.lead}</p>
      <div className="mt-7.5 grid items-start gap-3.5" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,270px),1fr))" }}>
        {CONTENT.pricing.plans.map((p) => (
          <div
            key={p.name}
            className="flex flex-col rounded-xl border p-5.5"
            style={{
              background: "var(--surface-card)",
              borderColor: p.featured ? "var(--fp-orange-500)" : "var(--border-card)",
              boxShadow: p.featured ? "0 0 0 1px var(--fp-orange-500)" : "none",
            }}
          >
            {p.featured && (
              <div
                className="mb-3 inline-block self-start rounded-full px-2.5 py-[3px] text-[10px] font-bold"
                style={{ color: "var(--text-on-accent)", background: "var(--fp-orange-500)", letterSpacing: "1.4px" }}
              >
                MOST COMMON
              </div>
            )}
            <div className="text-[15px] font-bold text-fp-text-numeric">{p.name}</div>
            <div className="mt-2.5 flex items-baseline gap-[5px]">
              <span className="font-mono text-[30px] font-bold text-fp-text-numeric" style={{ letterSpacing: "-1px" }}>{p.price}</span>
              <span className="text-[12.5px] text-fp-text-muted">{p.unit}</span>
            </div>
            <p className="mt-2.5 text-[12.5px] leading-[1.5] text-fp-text-secondary" style={{ minHeight: 40 }}>{p.who}</p>
            <div className="mt-4 flex flex-col gap-2 border-t border-fp-border-hairline pt-4">
              {p.items.map((it) => (
                <div key={it} className="flex items-start gap-2.5 text-[12.5px] leading-[1.45]" style={{ color: "var(--fp-text-3)" }}>
                  <span className="flex-none font-bold" style={{ color: "var(--fp-green-500)" }}>✓</span>
                  <span>{it}</span>
                </div>
              ))}
            </div>
            <SignUpButton mode="modal">
              <button
                type="button"
                className="mt-4.5 flex items-center justify-center rounded-lg p-3 text-[13.5px] font-bold no-underline"
                style={{
                  background: p.featured ? "var(--fp-orange-500)" : "transparent",
                  color: p.featured ? "var(--text-on-accent)" : "var(--text-primary)",
                  border: `1px solid ${p.featured ? "var(--fp-orange-500)" : "var(--fp-navy-400)"}`,
                }}
              >
                {p.ctaLabel}
              </button>
            </SignUpButton>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[12px] leading-[1.55] text-fp-text-faint">{CONTENT.pricing.note}</p>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="border-t border-fp-border-card bg-fp-surface-chrome">
      <div style={sectionStyle}>
        <div className={eyebrowClass} style={eyebrowStyle}>QUESTIONS</div>
        <h2 className={h2Class} style={{ ...h2Style, margin: "12px 0 26px" }}>Answers before you ask.</h2>
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,400px),1fr))" }}>
          {CONTENT.faqs.map((q) => (
            <div key={q.q} className={`${cardClass} rounded-[10px] px-4.5 py-4`}>
              <div className="text-[14px] font-bold text-fp-text-numeric">{q.q}</div>
              <p className="mt-2 text-[13px] leading-[1.6] text-fp-text-secondary">{q.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta({ theme }: { theme: "dark" | "light" }) {
  return (
    <section id="start" className="border-t border-fp-border-card">
      <div style={sectionStyle}>
        <div
          className="rounded-2xl border border-fp-border-card bg-fp-surface-card text-center"
          style={{ padding: "clamp(28px,5vw,52px)" }}
        >
          <div className="mb-5 flex justify-center">
            <Logo variant="icon" theme={theme} size={52} />
          </div>
          <h2
            className="mx-auto max-w-[24ch] font-display font-bold text-fp-text-numeric"
            style={{ fontSize: "clamp(26px,3.6vw,40px)", lineHeight: 1.1 }}
          >
            Put your next deal on the schedule.
          </h2>
          <p className="mx-auto mt-4 max-w-[58ch] text-[15.5px] leading-[1.6] text-fp-text-secondary">{CONTENT.cta}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <BigBtn href="#start" primary>Start a project</BigBtn>
            <BigBtn href="#start" primary={false}>Book a walkthrough</BigBtn>
          </div>
        </div>
      </div>
    </section>
  );
}
