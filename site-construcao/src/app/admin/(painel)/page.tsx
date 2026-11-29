import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { PageTitle, Badge, Flash } from "@/components/admin/fields";
import { formatDate, requestStatusLabel } from "@/lib/utils";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const user = await requireUser();
  const { erro } = await searchParams;
  const [novos, total, projectos, servicos, testemunhos, latest, settings] = await Promise.all([
    db.quoteRequest.count({ where: { status: "NOVO" } }),
    db.quoteRequest.count(),
    db.project.count({ where: { published: true } }),
    db.service.count({ where: { published: true } }),
    db.testimonial.count({ where: { published: true } }),
    db.quoteRequest.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    db.siteSettings.findUnique({ where: { id: 1 } }),
  ]);
  const demoProjects = await db.project.count({ where: { isDemo: true } });
  const cards = [
    { label: "Pedidos novos", value: novos, href: "/admin/pedidos?estado=NOVO" },
    { label: "Pedidos no total", value: total, href: "/admin/pedidos" },
    { label: "Projectos publicados", value: projectos, href: "/admin/projectos" },
    { label: "Serviços publicados", value: servicos, href: "/admin/servicos" },
    { label: "Testemunhos publicados", value: testemunhos, href: "/admin/testemunhos" },
  ];
  return (
    <>
      <Flash erro={erro === "sem-permissao" ? "Não tem permissão para aceder a essa área." : undefined} />
      <PageTitle title={`Olá, ${user.name.split(" ")[0]}.`} subtitle="Resumo da actividade do website." />
      {settings?.demoMode && (
        <div className="mb-8 border border-gold/60 bg-gold/10 p-5 text-sm">
          <p className="font-semibold">O site está em modo demonstrativo.</p>
          <p className="mt-1 text-ash-dark">
            Substitua os conteúdos demonstrativos ({demoProjects} projecto(s) marcados, indicadores e contactos) pelas informações oficiais e desactive o modo em{" "}
            {user.role === "ADMIN" ? <Link href="/admin/empresa" className="underline">Empresa e contactos</Link> : "Empresa e contactos (administrador)"}.
          </p>
        </div>
      )}
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {cards.map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="adm-card block transition hover:border-noir">
              <p className="font-display text-4xl">{c.value}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.1em] text-ash-dark">{c.label}</p>
            </Link>
          </li>
        ))}
      </ul>
      <section className="adm-card mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl">Últimos pedidos</h2>
          <Link href="/admin/pedidos" className="text-xs font-semibold uppercase tracking-[0.12em] underline">Ver todos</Link>
        </div>
        {latest.length === 0 ? <p className="text-sm text-ash-dark">Ainda não há pedidos.</p> : (
          <ul className="divide-y divide-line">
            {latest.map((r) => (
              <li key={r.id}>
                <Link href={`/admin/pedidos/${r.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-sm hover:bg-ivory">
                  <span className="font-mono text-xs text-ash-dark">{r.reference}</span>
                  <span className="font-medium">{r.name}</span>
                  <span className="text-ash-dark">{r.serviceType} · {r.location}</span>
                  <span className="ml-auto flex items-center gap-3"><Badge tone={r.status === "NOVO" ? "gold" : "neutral"}>{requestStatusLabel[r.status]}</Badge><span className="text-xs text-ash-dark">{formatDate(r.createdAt, true)}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
