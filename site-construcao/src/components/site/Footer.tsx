import Link from "next/link";
import { digits, lines } from "@/lib/utils";
import { Logo } from "./Logo";

type S = {
  companyName: string; legalName: string; tagline: string; phone: string; whatsapp: string; email: string; contactPeople: string;
  address: string; city: string; country: string; openingHours: string; instagram: string; linkedin: string; facebook: string; demoMode: boolean;
};

export function Footer({ s, services }: { s: S; services: Array<{ slug: string; title: string }> }) {
  const year = new Date().getFullYear();
  const people = lines(s.contactPeople).map((l) => l.split("|").map((x) => x.trim()));
  return (
    <footer className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="mx-auto max-w-[1400px] rounded-5xl bg-noir text-ivory-50">
        <div className="grid gap-12 px-6 py-16 sm:px-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div>
            <div className="flex items-center gap-4">
              <Logo className="h-16 w-16" tone="light" />
              <div>
                <p className="text-xl font-semibold tracking-tight">{s.companyName}</p>
                <p className="text-sm text-ivory/55">{s.tagline}</p>
              </div>
            </div>
            <p className="mt-8 max-w-xs text-2xl font-medium leading-snug tracking-tight text-ivory/85">Transformamos espaços. Criamos ambientes.</p>
          </div>
          <div>
            <p className="label text-gold-light">Empresa</p>
            <ul className="mt-5 space-y-2.5 text-sm text-ivory/70">
              {[["/sobre", "Sobre nós"], ["/projectos", "Trabalhos realizados"], ["/processo", "Como trabalhamos"], ["/materiais", "Materiais"], ["/testemunhos", "Testemunhos"], ["/orcamento", "Pedido de orçamento"]].map(([h, l]) => (
                <li key={h}><Link href={h} className="hover:text-white">{l}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label text-gold-light">Serviços</p>
            <ul className="mt-5 space-y-2.5 text-sm text-ivory/70">
              {services.map((sv) => <li key={sv.slug}><Link href={`/servicos/${sv.slug}`} className="hover:text-white">{sv.title}</Link></li>)}
            </ul>
          </div>
          <div>
            <p className="label text-gold-light">Contactos</p>
            <address className="mt-5 space-y-2.5 text-sm not-italic text-ivory/70">
              {s.address && <p>{s.address}, {s.city}, {s.country}</p>}
              {s.phone && <p><a href={`tel:+${digits(s.phone)}`} className="hover:text-white">{s.phone}</a></p>}
              {s.email && <p><a href={`mailto:${s.email}`} className="hover:text-white">{s.email}</a></p>}
              {people.map(([role, name, phone]) => (
                <p key={name}><span className="text-ivory/45">{role}:</span> {name}{phone && <> · <a href={`tel:+${digits(phone)}`} className="hover:text-white">{phone}</a></>}</p>
              ))}
            </address>
            <div className="mt-5 flex gap-4 text-sm text-ivory/60">
              {s.instagram && <a href={s.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white">Instagram</a>}
              {s.linkedin && <a href={s.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white">LinkedIn</a>}
              {s.facebook && <a href={s.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-white">Facebook</a>}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-white/10 px-6 py-6 text-xs text-ivory/45 sm:flex-row sm:items-center sm:justify-between sm:px-12">
          <p>© {year} {s.legalName || s.companyName}. Todos os direitos reservados.{s.demoMode && " Dados demonstrativos."}</p>
          <div className="flex gap-6">
            <Link href="/privacidade" className="hover:text-white">Privacidade</Link>
            <Link href="/admin" className="hover:text-white" rel="nofollow">Área reservada</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
