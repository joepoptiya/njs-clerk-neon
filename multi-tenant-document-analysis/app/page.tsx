import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { SiteNav } from "@/components/landing/site-nav";
import { SiteFooter } from "@/components/landing/site-footer";
import { Hero, TrustBar, Problem, Features, DealMath, Audiences, Pricing, Faq, FinalCta } from "@/components/landing/sections";
import { CONTENT } from "@/components/landing/content";
import { ByTheme } from "@/components/landing/by-theme";

export default async function HomePage() {
  const { userId } = await auth();
  if (userId) {
    redirect("/app/select-org");
  }

  return (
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
  );
}
