"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { OrcamentoForm, OrcamentoFormData } from "@/components/OrcamentoForm";
import { modeloPorId } from "@/lib/modelos-orcamento";

type Servico = {
  id: string;
  nome: string;
  unidade: string;
  valorPadrao: number | null;
};

function NovoOrcamentoInner() {
  const router = useRouter();
  const params = useSearchParams();
  const modeloId = params.get("modelo");
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [salvando, setSalvando] = useState(false);

  const modelo = useMemo(() => modeloPorId(modeloId), [modeloId]);
  const inicial = useMemo(() => modelo?.inicial, [modelo]);

  useEffect(() => {
    fetch("/api/servicos")
      .then((r) => r.json())
      .then((d) => setServicos((d.servicos || []).filter((s: Servico & { ativo: boolean }) => s.ativo !== false)));
  }, []);

  async function onSubmit(data: OrcamentoFormData) {
    setSalvando(true);
    const validadeEm = data.validadeEm
      ? new Date(`${data.validadeEm}T23:59:59`).toISOString()
      : null;
    const res = await fetch("/api/orcamentos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, validadeEm, clienteEmail: data.clienteEmail || null }),
    });
    setSalvando(false);
    const json = await res.json();
    if (!res.ok) throw new Error(json.erro || "Erro ao salvar");
    router.replace(`/orcamentos/${json.orcamento.id}`);
  }

  return (
    <div className="space-y-4">
      <PassosOrcamento />
      <div>
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0b3d3a]">
          Novo orçamento
        </h1>
        {modelo && (
          <p className="mt-1 text-sm text-slate-600">
            Modelo: <strong>{modelo.rotulo}</strong> — ajuste valores e cliente antes de salvar.
          </p>
        )}
      </div>
      <OrcamentoForm
        key={modelo?.id || "sem-modelo"}
        inicial={inicial}
        servicos={servicos}
        salvando={salvando}
        onSubmit={onSubmit}
      />
    </div>
  );
}

export default function NovoOrcamentoPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-600">Carregando…</p>}>
      <NovoOrcamentoInner />
    </Suspense>
  );
}

function PassosOrcamento() {
  return (
    <nav
      className="flex gap-2 text-xs text-slate-600"
      aria-label="Passos do orçamento"
    >
      {["Crie", "Envie", "Feche"].map((p, i) => (
        <span
          key={p}
          className={`rounded-full px-2.5 py-1 ${i === 0 ? "bg-[var(--mo-mint)] font-medium text-[var(--mo-teal)]" : "bg-white ring-1 ring-slate-200"}`}
        >
          {i + 1}. {p}
        </span>
      ))}
    </nav>
  );
}