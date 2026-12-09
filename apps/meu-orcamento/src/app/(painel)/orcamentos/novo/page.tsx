"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { OrcamentoForm, OrcamentoFormData } from "@/components/OrcamentoForm";

type Servico = {
  id: string;
  nome: string;
  unidade: string;
  valorPadrao: number | null;
};

export default function NovoOrcamentoPage() {
  const router = useRouter();
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [salvando, setSalvando] = useState(false);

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
      <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0b3d3a]">
        Novo orçamento
      </h1>
      <OrcamentoForm servicos={servicos} salvando={salvando} onSubmit={onSubmit} />
    </div>
  );
}
