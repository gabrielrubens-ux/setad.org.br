"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function RegistroPage() {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErro(null);
    const res = await fetch("/api/auth/registro", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, email, senha }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setErro(data.erro || "Falha no registro");
      return;
    }
    router.replace("/orcamentos");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
      <h1 className="font-[family-name:var(--font-fraunces)] text-3xl font-semibold text-[#0b3d3a]">
        Criar prestador
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Disponível apenas na primeira instalação (uso solo no MVP).
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-2xl bg-white/85 p-5 shadow-sm ring-1 ring-slate-200">
        <label className="block text-sm">
          Nome
          <input
            required
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </label>
        <label className="block text-sm">
          E-mail
          <input
            type="email"
            required
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="block text-sm">
          Senha (6 dígitos)
          <input
            type="password"
            required
            minLength={6}
            maxLength={6}
            inputMode="numeric"
            pattern="\d{6}"
            autoComplete="new-password"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 tracking-widest"
            value={senha}
            onChange={(e) => setSenha(e.target.value.replace(/\D/g, "").slice(0, 6))}
          />
        </label>
        {erro && <p className="text-sm text-rose-700">{erro}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#0b3d3a] px-4 py-3 font-medium text-white disabled:opacity-60"
        >
          {loading ? "Criando…" : "Criar conta"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm">
        <Link href="/login" className="text-[#0b3d3a] underline">
          Voltar ao login
        </Link>
      </p>
    </main>
  );
}
