import type { Metadata } from "next";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { QuoteForm } from "@/components/site/QuoteForm";
import { MapEmbed } from "@/components/site/MapEmbed";
import { Reveal } from "@/components/site/Reveal";
import { JsonLd } from "@/components/site/JsonLd";
import { getServices, getSettings } from "@/lib/content";
import { breadcrumbJsonLd } from "@/lib/seo";
import { digits, lines } from "@/lib/utils";
import { Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Contactos",
  description: "Fale connosco sobre o seu projecto de construção, remodelação ou interiores. Telefone, WhatsApp, email e formulário de contacto.",
  alternates: { canonical: "/contactos" },
};

export default async function ContactosPage() {
  const [s, services] = await Promise.all([getSettings(), getServices()]);
  const items = [
    s.whatsapp && { icon: <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.1 13.9c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-3.2-.7-2.7-1.1-4.4-3.8-4.5-4-.1-.2-1.1-1.4-1.1-2.7 0-1.3.7-1.9.9-2.2.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.3 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.5.2.3.7 1.2 1.6 1.9 1.1.9 2 1.2 2.3 1.4.3.1.5.1.6-.1l.8-1c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.2.5.3 0 .2 0 .7-.2 1.3Z"/></svg>, label: "WhatsApp", value: s.whatsapp, href: `https://wa.me/${digits(s.whatsapp)}` },
    s.phone && { icon: <Phone size={18} />, label: "Telefone", value: s.phone, href: `tel:+${digits(s.phone)}` },
    s.email && { icon: <Mail size={18} />, label: "E-mail", value: s.email, href: `mailto:${s.email}` },
    s.address && { icon: <MapPin size={18} />, label: "Morada", value: `${s.address}, ${s.city}, ${s.country}` },
    s.openingHours && { icon: <Clock size={18} />, label: "Horário", value: s.openingHours },
    ...lines(s.contactPeople).map((l) => {
      const [role, name, phone] = l.split("|").map((x) => x.trim());
      return { icon: <Users size={18} />, label: role, value: phone ? `${name} · ${phone}` : name, href: phone ? `tel:+${digits(phone)}` : undefined };
    }),
  ].filter(Boolean) as Array<{ icon: React.ReactNode; label: string; value: string; href?: string }>;

  return (
    <>
      <PageHero eyebrow="Contactos" title="Vamos conversar sobre o seu projecto." intro="Responda-nos por aqui, ligue-nos ou envie uma mensagem pelo WhatsApp. Respondemos em horário útil." crumbs={[{ href: "/contactos", label: "Contactos" }]} />
      <section className="py-20 sm:py-28">
        <div className="container-site grid gap-16 lg:grid-cols-[1fr_1.5fr] lg:gap-24">
          <Reveal>
            <ul className="glass divide-y divide-white/60 rounded-4xl px-6">
              {items.map((it) => (
                <li key={it.label} className="flex items-start gap-5 py-6">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-noir text-gold-light">{it.icon}</span>
                  <div>
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ash-dark">{it.label}</p>
                    {it.href ? (
                      <a href={it.href} target={it.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="mt-1 block text-lg hover:text-gold-dark">{it.value}</a>
                    ) : <p className="mt-1 text-lg">{it.value}</p>}
                  </div>
                </li>
              ))}
            </ul>
            {s.demoMode && <p className="mt-4 text-xs text-ash-dark">Contactos demonstrativos, a substituir pelos dados oficiais no painel.</p>}
            <div className="mt-6 overflow-hidden rounded-4xl"><MapEmbed query={s.mapsQuery} title={`Localização de ${s.companyName} no Google Maps`} /></div>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="headline text-4xl">Envie-nos uma mensagem</h2>
            <p className="mb-12 mt-4 text-ash-dark">Pode anexar fotografias do espaço, plantas ou outros documentos.</p>
            <QuoteForm variant="CONTACTO" services={services.map((x) => x.title)} />
          </Reveal>
        </div>
      </section>
      <JsonLd data={breadcrumbJsonLd([{ name: "Início", path: "/" }, { name: "Contactos", path: "/contactos" }])} />
    </>
  );
}
