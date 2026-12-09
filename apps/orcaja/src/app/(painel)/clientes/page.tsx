"use client";

import { FormEvent, useEffect, useState } from "react";
import { formatarDocumento, type TipoDocumento } from "@/lib/documento";

type Cliente = {
  id: string;
  nome: string;
  documento: string;
  tipoDocumento: string;
  email: string | null;
  telefone: string | null;
};

export default function ClientesPage() {
  const [lista, setLista] = useState<Cliente[]>([]);
  const [busca, setBusca] = useState("");
  const [nome, setNome] = useState("");
  const [documento, setDocumento] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function carregar(termo: string) {
    if (termo.trim().length < 3) {
      setLista([]);
      return;
    }
    const res = await fetch(`/api/clientes?q=${encodeURIComponent(termo.trim())}`);
    const data = await res.json();
    setLista(data.clientes || []);
  }

  useEffect(() => {
    const t = setTimeout(() => carregar(busca), 300);
    return () => clearTimeout(t);
  }, [busca]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setMsg(null);
    const res = await fetch("/api/clientes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome,
        documento,
        email: email || null,
        telefone: telefone || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErro(data.erro || "Falha ao salvar cliente");
      return;
    }
    setMsg("Cliente salvo na base.");
    setNome("");
    setDocumento("");
    setEmail("");
    setTelefone("");
    setBusca(data.cliente.nome);
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0b3d3a]">
          Clientes
        </h1>
        <p className="text-sm text-slate-600">
          Base por CPF/CNPJ. No orçamento, digite 3+ letras no nome para buscar.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-3 rounded-xl bg-white/85 p-4 ring-1 ring-slate-200">
        <h2 className="text-sm font-semibold">Cadastrar cliente</h2>
        <label className="block text-sm">
          Nome
          <input required className="mt-1 w-full rounded-lg border px-3 py-2" value={nome} onChange={(e) => setNome(e.target.value)} />
        </label>
        <label className="block text-sm">
          CPF ou CNPJ <span className="text-rose-700">*</span>
          <input
            required
            className="mt-1 w-full rounded-lg border px-3 py-2"
            value={documento}
            onChange={(e) => setDocumento(e.target.value)}
            placeholder="CPF ou CNPJ"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            E-mail
            <input type="email" className="mt-1 w-full rounded-lg border px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="block text-sm">
            Telefone
            <input className="mt-1 w-full rounded-lg border px-3 py-2" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
          </label>
        </div>
        {erro && <p className="text-sm text-rose-700">{erro}</p>}
        {msg && <p className="text-sm text-teal-900">{msg}</p>}
        <button type="submit" className="rounded-xl bg-[#0b3d3a] px-4 py-2 text-sm text-white">
          Salvar cliente
        </button>
      </form>

      <div className="space-y-2">
        <input
          className="w-full rounded-lg border border-slate-300 bg-white/80 px-3 py-2 text-sm"
          placeholder="Buscar (mín. 3 letras ou dígitos)"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        {busca.length > 0 && busca.length < 3 && (
          <p className="text-xs text-slate-500">Digite mais caracteres para buscar.</p>
        )}
        <ul className="space-y-2">
          {lista.map((c) => (
            <li key={c.id} className="rounded-xl bg-white/85 p-3 text-sm ring-1 ring-slate-200">
              <p className="font-medium">{c.nome}</p>
              <p className="text-slate-600">
                {c.tipoDocumento.toUpperCase()}:{" "}
                {formatarDocumento(c.documento, c.tipoDocumento as TipoDocumento)}
              </p>
              {(c.email || c.telefone) && (
                <p className="text-slate-500">
                  {[c.email, c.telefone].filter(Boolean).join(" · ")}
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}