import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-noir px-6 text-center text-ivory">
      <p className="label text-gold">Erro 404</p>
      <h1 className="mt-6 font-display text-5xl font-light sm:text-7xl">Página não encontrada.</h1>
      <p className="mt-6 max-w-md text-ivory/65">A página que procura não existe ou foi movida.</p>
      <div className="mt-10 flex flex-col gap-4 sm:flex-row">
        <Link href="/" className="btn-gold">Voltar ao início</Link>
        <Link href="/projectos" className="btn-outline-light">Ver projectos</Link>
      </div>
    </main>
  );
}
