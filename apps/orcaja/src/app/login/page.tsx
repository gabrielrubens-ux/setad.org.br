"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { caminhoAposLogin } from "@/lib/app-url";
import { APP_NOME } from "@/lib/branding";
import {
  carregarLembrarAcesso,
  limparLembrarAcesso,
  salvarLembrarAcesso,
} from "@/lib/lembrar-acesso";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [lembrar, setLembrar] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const salvo = carregarLembrarAcesso();
    if (!salvo) return;
    setEmail(salvo.email);
    setSenha(salvo.senha);
    setLembrar(true);
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErro(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setErro(data.erro || "Falha no login");
      return;
    }
    if (lembrar) {
      salvarLembrarAcesso({ email: email.trim().toLowerCase(), senha });
    } else {
      limparLembrarAcesso();
    }
    router.replace(caminhoAposLogin(params.get("next")));
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
      <Link href="/" className="mb-6 block text-sm text-slate-500 underline">
        ← Voltar à página inicial
      </Link>
      <div className="mb-8">
        <p className="font-[family-name:var(--font-fraunces)] text-4xl font-semibold text-[#0b3d3a]">
          {APP_NOME}
        </p>
        <p className="mt-2 text-slate-600">
          Entre para montar orçamentos, enviar link e acompanhar pagamentos.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl bg-white/85 p-5 shadow-sm ring-1 ring-slate-200">
        <label className="block text-sm">
          E-mail
          <input
            type="email"
            required
            autoComplete="username"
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
            autoComplete="current-password"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 tracking-widest"
            value={senha}
            onChange={(e) => setSenha(e.target.value.replace(/\D/g, "").slice(0, 6))}
          />
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={lembrar}
            onChange={(e) => setLembrar(e.target.checked)}
            className="size-4 rounded border-slate-300"
          />
          Lembrar e-mail e senha neste aparelho
        </label>
        {erro && <p className="text-sm text-rose-700">{erro}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#0b3d3a] px-4 py-3 font-medium text-white disabled:opacity-60"
        >
          {loading ? "Entrando…" : "Entrar"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        Primeiro acesso?{" "}
        <Link href="/registro" className="font-medium text-[#0b3d3a] underline">
          Criar prestador
        </Link>
      </p>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
