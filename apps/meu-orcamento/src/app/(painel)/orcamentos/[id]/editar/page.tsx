"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { OrcamentoForm, OrcamentoFormData } from "@/components/OrcamentoForm";

type Servico = {
  id: string;
  nome: string;
  unidade: string;
  valorPadrao: number | null;
};

export default function EditarOrcamentoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [inicial, setInicial] = useState<Partial<OrcamentoFormData> | null>(null);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch(`/api/orcamentos/${id}`).then((r) => r.json()),
      fetch("/api/servicos").then((r) => r.json()),
    ]).then(([oRes, sRes]) => {
      if (!oRes.orcamento) {
        setErro(oRes.erro || "Não encontrado");
        return;
      }
      const o = oRes.orcamento;
      setInicial({
        titulo: o.titulo,
        clienteNome: o.clienteNome,
        clienteEmail: o.clienteEmail || "",
        clienteTelefone: o.clienteTelefone || "",
        clienteDocumento: o.clienteDocumento || "",
        validadeEm: o.validadeEm ? o.validadeEm.slice(0, 10) : "",
        diasTrabalhados: o.diasTrabalhados,
        desconto: o.desconto,
        observacoes: o.observacoes || "",
        secoes: o.secoes.map((s: { titulo: string; itens: OrcamentoFormData["secoes"][0]["itens"] }) => ({
          titulo: s.titulo,
          itens: s.itens.map((it) => ({
            descricao: it.descricao,
            quantidade: it.quantidade,
            unidade: it.unidade,
            valorUnitario: it.valorUnitario,
          })),
        })),
      });
      setServicos((sRes.servicos || []).filter((s: Servico & { ativo?: boolean }) => s.ativo !== false));
    });
  }, [id]);

  async function onSubmit(data: OrcamentoFormData) {
    setSalvando(true);
    const validadeEm = data.validadeEm
      ? new Date(`${data.validadeEm}T23:59:59`).toISOString()
      : null;
    const res = await fetch(`/api/orcamentos/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, validadeEm, clienteEmail: data.clienteEmail || null }),
    });
    setSalvando(false);
    const json = await res.json();
    if (!res.ok) throw new Error(json.erro || "Erro ao salvar");
    router.replace(`/orcamentos/${id}`);
  }

  if (erro) return <p className="text-rose-700">{erro}</p>;
  if (!inicial) return <p className="text-sm text-slate-600">Carregando…</p>;

  return (
    <div className="space-y-4">
      <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0b3d3a]">
        Editar orçamento
      </h1>
      <OrcamentoForm
        inicial={inicial}
        servicos={servicos}
        salvando={salvando}
        onSubmit={onSubmit}
      />
    </div>
  );
}
