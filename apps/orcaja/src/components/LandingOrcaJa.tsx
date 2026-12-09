import Link from "next/link";
import { MODELOS_ORCAMENTO } from "@/lib/modelos-orcamento";
import { APP_NOME } from "@/lib/branding";

const passos = [
  {
    n: "1",
    titulo: "Crie",
    texto: "Escolha um modelo da sua profissão e preencha com cliente e valores.",
  },
  {
    n: "2",
    titulo: "Envie",
    texto: "Gere o link ou PDF e mande no WhatsApp do cliente.",
  },
  {
    n: "3",
    titulo: "Feche",
    texto: "Cliente aprova e assina no celular — sem imprimir.",
  },
];

export function LandingOrcaJa() {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <p className="font-[family-name:var(--font-fraunces)] text-xl font-semibold text-[var(--mo-teal)]">
          {APP_NOME}
        </p>
        <Link
          href="/login"
          className="rounded-full bg-[var(--mo-teal)] px-4 py-2 text-sm font-medium text-white"
        >
          Entrar
        </Link>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-16">
        <section className="py-10 text-center md:py-16">
          <p className="text-sm font-medium uppercase tracking-wider text-[var(--mo-accent)]">
            Orçamentos no estilo profissional
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-fraunces)] text-4xl font-semibold leading-tight text-[var(--mo-ink)] md:text-5xl">
            Orçamento profissional para quem vive de serviço
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">
            Eletricista, pintor, oficina, marcenaria… crie orçamentos com clareza em poucos minutos,
            no celular ou no computador.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/registro"
              className="w-full rounded-full bg-[var(--mo-accent)] px-8 py-3.5 text-center font-semibold text-white shadow-md sm:w-auto"
            >
              Começar grátis
            </Link>
            <Link
              href="/login"
              className="w-full rounded-full border border-slate-300 bg-white px-8 py-3.5 text-center font-medium text-slate-800 sm:w-auto"
            >
              Já tenho conta
            </Link>
          </div>
        </section>

        <section className="py-8">
          <h2 className="text-center font-[family-name:var(--font-fraunces)] text-2xl text-[var(--mo-teal)]">
            Modelos prontos para a sua profissão
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600">
            Personalize depois de escolher o modelo.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MODELOS_ORCAMENTO.filter((m) => m.id !== "servicos_gerais").map((m) => (
              <Link
                key={m.id}
                href={`/login?next=${encodeURIComponent(`/orcamentos/novo?modelo=${m.id}`)}`}
                className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-[var(--mo-teal)]/30"
              >
                <span className="text-3xl" aria-hidden>
                  {m.emoji}
                </span>
                <p className="mt-3 font-semibold text-slate-900">{m.rotulo}</p>
                <p className="mt-1 text-sm text-slate-600">{m.descricao}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="py-12">
          <h2 className="text-center font-[family-name:var(--font-fraunces)] text-2xl text-[var(--mo-teal)]">
            Como funciona — 3 passos
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {passos.map((p) => (
              <li
                key={p.n}
                className="relative rounded-2xl bg-white/90 p-6 ring-1 ring-slate-200"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--mo-mint)] text-lg font-bold text-[var(--mo-teal)]">
                  {p.n}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{p.titulo}</h3>
                <p className="mt-2 text-sm text-slate-600">{p.texto}</p>
              </li>
            ))}
          </ol>
        </section>

        <section
          id="entrar"
          className="rounded-3xl bg-[var(--mo-teal)] px-6 py-10 text-center text-white md:px-12"
        >
          <h2 className="font-[family-name:var(--font-fraunces)] text-2xl">Tudo num só app</h2>
          <p className="mx-auto mt-3 max-w-lg text-teal-100">
            Da criação do orçamento ao recebimento: link para o cliente, assinatura digital, PDF e
            cobrança (PIX, boleto ou transferência).
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block rounded-full bg-white px-8 py-3 font-semibold text-[var(--mo-teal)]"
          >
            Entrar no painel
          </Link>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        {APP_NOME} · orçamentos profissionais para prestadores de serviço
      </footer>
    </div>
  );
}