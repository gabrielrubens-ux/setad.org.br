"use client";

import { FormEvent, useEffect, useState } from "react";

type Perfil = {
  nome: string;
  email: string;
  telefone?: string | null;
  documento?: string | null;
  bancoNome?: string | null;
  bancoAgencia?: string | null;
  bancoConta?: string | null;
  bancoPix?: string | null;
};

export default function PerfilPage() {
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/perfil")
      .then((r) => r.json())
      .then((d) => setPerfil(d.perfil));
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!perfil) return;
    setMsg(null);
    const res = await fetch("/api/perfil", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(perfil),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.erro || "Falha ao salvar");
      return;
    }
    setPerfil(data.perfil);
    setMsg("Perfil atualizado.");
  }

  if (!perfil) return <p className="text-sm text-slate-600">Carregando…</p>;

  return (
    <div className="space-y-4">
      <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0b3d3a]">
        Perfil
      </h1>
      <p className="text-sm text-slate-600">
        Dados do prestador e conta para depósito/transferência.
      </p>

      <form onSubmit={onSubmit} className="space-y-3 rounded-xl bg-white/85 p-4 ring-1 ring-slate-200">
        <label className="block text-sm">
          Nome
          <input
            required
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={perfil.nome}
            onChange={(e) => setPerfil({ ...perfil, nome: e.target.value })}
          />
        </label>
        <label className="block text-sm">
          E-mail
          <input
            disabled
            className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
            value={perfil.email}
          />
        </label>
        <label className="block text-sm">
          Telefone
          <input
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={perfil.telefone || ""}
            onChange={(e) => setPerfil({ ...perfil, telefone: e.target.value })}
          />
        </label>
        <label className="block text-sm">
          Documento
          <input
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={perfil.documento || ""}
            onChange={(e) => setPerfil({ ...perfil, documento: e.target.value })}
          />
        </label>

        <h2 className="pt-2 font-semibold">Dados bancários</h2>
        <label className="block text-sm">
          Banco
          <input
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={perfil.bancoNome || ""}
            onChange={(e) => setPerfil({ ...perfil, bancoNome: e.target.value })}
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm">
            Agência
            <input
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={perfil.bancoAgencia || ""}
              onChange={(e) => setPerfil({ ...perfil, bancoAgencia: e.target.value })}
            />
          </label>
          <label className="block text-sm">
            Conta
            <input
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={perfil.bancoConta || ""}
              onChange={(e) => setPerfil({ ...perfil, bancoConta: e.target.value })}
            />
          </label>
        </div>
        <label className="block text-sm">
          Chave PIX
          <input
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={perfil.bancoPix || ""}
            onChange={(e) => setPerfil({ ...perfil, bancoPix: e.target.value })}
          />
        </label>

        {msg && <p className="text-sm text-teal-900">{msg}</p>}
        <button type="submit" className="rounded-xl bg-[#0b3d3a] px-4 py-2 text-sm text-white">
          Salvar
        </button>
      </form>
    </div>
  );
}
