"use client";

import Link from "next/link";
import { MODELOS_ORCAMENTO } from "@/lib/modelos-orcamento";

export function ModelosRapidos() {
  return (
    <section className="rounded-2xl bg-white/85 p-4 ring-1 ring-slate-200">
      <h2 className="text-sm font-semibold text-slate-800">Novo com modelo</h2>
      <p className="mt-1 text-xs text-slate-600">Como no fluxo profissional: comece por profissão.</p>
      <nav className="mt-3 flex flex-wrap gap-2" aria-label="Modelos de orçamento">
        {MODELOS_ORCAMENTO.map((m) => (
          <Link
            key={m.id}
            href={`/orcamentos/novo?modelo=${m.id}`}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm hover:border-[var(--mo-teal)] hover:bg-[var(--mo-mint)]/50"
          >
            <span className="mr-1" aria-hidden>
              {m.emoji}
            </span>
            {m.rotulo}
          </Link>
        ))}
      </nav>
    </section>
  );
}