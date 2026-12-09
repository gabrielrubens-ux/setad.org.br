"use client";

import { FormEvent, useEffect, useState } from "react";
import { moeda } from "@/lib/format";

type Servico = {
  id: string;
  nome: string;
  unidade: string;
  valorPadrao: number | null;
  ativo: boolean;
};

export default function ServicosPage() {
  const [lista, setLista] = useState<Servico[]>([]);
  const [nome, setNome] = useState("");
  const [unidade, setUnidade] = useState("un");
  const [valorPadrao, setValorPadrao] = useState("");
  const [erro, setErro] = useState<string | null>(null);

  async function carregar() {
    const res = await fetch("/api/servicos");
    const data = await res.json();
    setLista(data.servicos || []);
  }

  useEffect(() => {
    carregar();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    const res = await fetch("/api/servicos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome,
        unidade,
        valorPadrao: valorPadrao === "" ? null : Number(valorPadrao),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErro(data.erro || "Falha ao cadastrar");
      return;
    }
    setNome("");
    setValorPadrao("");
    await carregar();
  }

  async function desativar(id: string) {
    await fetch(`/api/servicos/${id}`, { method: "DELETE" });
    await carregar();
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0b3d3a]">
          Serviços
        </h1>
        <p className="text-sm text-slate-600">
          Cadastro sob demanda — use nos itens do orçamento.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-3 rounded-xl bg-white/85 p-4 ring-1 ring-slate-200">
        <label className="block text-sm">
          Nome
          <input
            required
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm">
            Unidade
            <input
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={unidade}
              onChange={(e) => setUnidade(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Valor padrão
            <input
              type="number"
              step="0.01"
              min={0}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={valorPadrao}
              onChange={(e) => setValorPadrao(e.target.value)}
            />
          </label>
        </div>
        {erro && <p className="text-sm text-rose-700">{erro}</p>}
        <button type="submit" className="rounded-xl bg-[#0b3d3a] px-4 py-2 text-sm text-white">
          Adicionar
        </button>
      </form>

      <ul className="space-y-2">
        {lista.map((s) => (
          <li
            key={s.id}
            className={`flex items-center justify-between rounded-xl bg-white/85 p-3 text-sm ring-1 ring-slate-200 ${
              !s.ativo ? "opacity-50" : ""
            }`}
          >
            <div>
              <p className="font-medium">{s.nome}</p>
              <p className="text-slate-600">
                {s.unidade}
                {s.valorPadrao != null ? ` · ${moeda(s.valorPadrao)}` : ""}
              </p>
            </div>
            {s.ativo && (
              <button type="button" className="text-rose-700 underline" onClick={() => desativar(s.id)}>
                Desativar
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
