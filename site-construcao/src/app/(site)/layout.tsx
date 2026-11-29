import type { Metadata } from "next";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { DemoBar } from "@/components/site/DemoBar";
import { GlassPointer } from "@/components/site/GlassPointer";
import { JsonLd } from "@/components/site/JsonLd";
import { getServices, getSettings } from "@/lib/content";
import { organizationJsonLd } from "@/lib/seo";
import { lines } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: { default: s.seoTitle || s.companyName, template: `%s | ${s.companyName}` },
    description: s.seoDescription,
    keywords: s.seoKeywords.split(",").map((k) => k.trim()).filter(Boolean),
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "pt_AO",
      siteName: s.companyName,
      title: s.seoTitle || s.companyName,
      description: s.seoDescription,
    },
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [s, services] = await Promise.all([getSettings(), getServices()]);
  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-gold focus:px-4 focus:py-2 focus:text-noir">
        Saltar para o conteúdo
      </a>
      {s.demoMode && <div className="fixed inset-x-0 bottom-0 z-40"><DemoBar /></div>}
      <Header companyName={s.companyName} tagline={s.tagline} />
      <main id="conteudo">{children}</main>
      <Footer s={s} services={services} />
      <WhatsAppButton number={s.whatsapp} company={s.companyName}
        people={lines(s.contactPeople).map((l) => { const [role = "", name = "", phone = ""] = l.split("|").map((x) => x.trim()); return { role, name, phone }; })} />
      <GlassPointer />
      <JsonLd data={organizationJsonLd(s)} />
    </>
  );
}
