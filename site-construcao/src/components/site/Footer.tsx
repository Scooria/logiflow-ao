import Link from "next/link";
import { digits } from "@/lib/utils";

type S = {
  companyName: string; legalName: string; tagline: string; phone: string; whatsapp: string; email: string;
  address: string; city: string; country: string; openingHours: string; instagram: string; linkedin: string; facebook: string; demoMode: boolean;
};

export function Footer({ s, services }: { s: S; services: Array<{ slug: string; title: string }> }) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-noir text-ivory">
      <div className="container-site grid gap-14 py-20 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <p className="font-display text-3xl uppercase tracking-[0.28em]">{s.companyName}</p>
          <p className="mt-2 text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-ivory/50">{s.tagline}</p>
          <p className="mt-8 max-w-xs font-display text-2xl font-light italic leading-snug text-ivory/80">
            Construímos espaços. Criamos experiências.
          </p>
        </div>
        <div>
          <p className="label text-gold">Empresa</p>
          <ul className="mt-6 space-y-3 text-sm text-ivory/70">
            {[["/sobre", "Sobre Nós"], ["/projectos", "Projectos"], ["/processo", "Processo de Trabalho"], ["/materiais", "Materiais e Qualidade"], ["/testemunhos", "Testemunhos"], ["/orcamento", "Pedido de Orçamento"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="transition-colors hover:text-gold">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label text-gold">Serviços</p>
          <ul className="mt-6 space-y-3 text-sm text-ivory/70">
            {services.slice(0, 7).map((sv) => (
              <li key={sv.slug}><Link href={`/servicos/${sv.slug}`} className="transition-colors hover:text-gold">{sv.title}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label text-gold">Contactos</p>
          <address className="mt-6 space-y-3 text-sm not-italic text-ivory/70">
            {s.address && <p>{s.address}<br />{s.city}, {s.country}</p>}
            {s.phone && <p><a href={`tel:+${digits(s.phone)}`} className="hover:text-gold">{s.phone}</a></p>}
            {s.email && <p><a href={`mailto:${s.email}`} className="hover:text-gold">{s.email}</a></p>}
            {s.openingHours && <p className="text-ivory/50">{s.openingHours}</p>}
          </address>
          <div className="mt-6 flex gap-5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory/60">
            {s.instagram && <a href={s.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-gold">Instagram</a>}
            {s.linkedin && <a href={s.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-gold">LinkedIn</a>}
            {s.facebook && <a href={s.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-gold">Facebook</a>}
          </div>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-site flex flex-col gap-3 py-6 text-xs text-ivory/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {s.legalName || s.companyName}. Todos os direitos reservados.{s.demoMode && " Dados de contacto demonstrativos."}</p>
          <div className="flex gap-6">
            <Link href="/privacidade" className="hover:text-gold">Privacidade</Link>
            <Link href="/admin" className="hover:text-gold" rel="nofollow">Área reservada</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
