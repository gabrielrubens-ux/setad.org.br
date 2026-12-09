"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { moeda, dataBr } from "@/lib/format";
import { STATUS_LABELS } from "@/lib/validations";
import { ModelosRapidos } from "@/components/ModelosRapidos";

type Orcamento = {
  id: string;
  titulo: string;
  clienteNome: string;
  status: string;
  total: number;
  atualizadoEm: string;
};

export default function OrcamentosPage() {
  const [lista, setLista] = useState<Orcamento[]>([]);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  async function carregar() {
    setLoading(true);
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (q) params.set("q", q);
    const res = await fetch(`/api/orcamentos?${params}`);
    const data = await res.json();
    setLista(data.orcamentos || []);
    setLoading(false);
  }

  useEffect(() => {
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0b3d3a]">
            Orçamentos
          </h1>
          <p className="text-sm text-slate-600">Lista e filtros por status</p>
        </div>
        <Link
          href="/orcamentos/novo"
          className="rounded-xl bg-[#0b3d3a] px-4 py-2.5 text-sm font-medium text-white"
        >
          Novo
        </Link>
      </div>

      <ModelosRapidos />

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          placeholder="Buscar título ou cliente"
          className="flex-1 rounded-lg border border-slate-300 bg-white/80 px-3 py-2 text-sm"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && carregar()}
        />
        <select
          className="rounded-lg border border-slate-300 bg-white/80 px-3 py-2 text-sm"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">Todos os status</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={carregar}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          Filtrar
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Carregando…</p>
      ) : lista.length === 0 ? (
        <p className="rounded-xl bg-white/70 p-6 text-sm text-slate-600 ring-1 ring-slate-200">
          Nenhum orçamento ainda. Crie o primeiro.
        </p>
      ) : (
        <ul className="space-y-2">
          {lista.map((o) => (
            <li key={o.id}>
              <Link
                href={`/orcamentos/${o.id}`}
                className="block rounded-xl bg-white/85 p-4 shadow-sm ring-1 ring-slate-200 transition hover:ring-teal-700/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">{o.titulo}</p>
                    <p className="text-sm text-slate-600">{o.clienteNome}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Atualizado {dataBr(o.atualizadoEm)}
                    </p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={o.status} />
                    <p className="mt-2 text-sm font-semibold">{moeda(o.total)}</p>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
