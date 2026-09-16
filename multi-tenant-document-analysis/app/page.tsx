import { OrganizationSwitcher, UserButton, Show } from "@clerk/nextjs";
import { ThemeToggle } from "@/components/theme-toggle";
import { LogoLockup } from "@/components/landing/logo";
import { SiteNav } from "@/components/landing/site-nav";
import { SiteFooter } from "@/components/landing/site-footer";
import { Hero, TrustBar, Problem, Features, DealMath, Audiences, Pricing, Faq, FinalCta } from "@/components/landing/sections";
import { CONTENT } from "@/components/landing/content";
import { ByTheme } from "@/components/landing/by-theme";

export default function HomePage() {
  return (
    <div className="min-h-screen w-full">
      <Show when="signed-in">
        <div className="flex min-h-screen w-full flex-col">
          <header className="w-full border-b border-border bg-card/60 px-4 backdrop-blur sm:px-6 lg:px-8">
            <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 py-3 sm:py-0">
              <ByTheme dark={<LogoLockup theme="dark" />} light={<LogoLockup theme="light" />} />
              <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <ThemeToggle />
                <OrganizationSwitcher
                  afterCreateOrganizationUrl="/"
                  afterSelectOrganizationUrl="/"
                  afterLeaveOrganizationUrl="/"
                />
                <UserButton />
              </div>
            </div>
          </header>
          <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center sm:px-6 lg:px-8">
            <p className="text-sm text-muted-foreground sm:text-base">
              Select or create an organization above to open your workspace.
            </p>
          </main>
        </div>
      </Show>

      <Show when="signed-out">
        <div style={{ background: "var(--surface-app)", color: "var(--text-primary)" }} className="min-h-screen">
          <SiteNav links={CONTENT.nav} />
          <main id="top">
            <ByTheme dark={<Hero theme="dark" />} light={<Hero theme="light" />} />
            <TrustBar />
            <Problem />
            <Features />
            <DealMath />
            <Audiences />
            <Pricing />
            <Faq />
            <ByTheme dark={<FinalCta theme="dark" />} light={<FinalCta theme="light" />} />
          </main>
          <ByTheme
            dark={<SiteFooter theme="dark" columns={CONTENT.footer.columns} legal={CONTENT.footer.legal} blurb={CONTENT.footer.blurb} />}
            light={<SiteFooter theme="light" columns={CONTENT.footer.columns} legal={CONTENT.footer.legal} blurb={CONTENT.footer.blurb} />}
          />
        </div>
      </Show>
    </div>
  );
}
