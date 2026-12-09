"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SignaturePad } from "@/components/SignaturePad";
import { StatusBadge } from "@/components/StatusBadge";
import { moeda, dataBr } from "@/lib/format";
import { APP_NOME } from "@/lib/branding";

type OrcamentoPublico = {
  id: string;
  titulo: string;
  status: string;
  clienteNome: string;
  validadeEm?: string | null;
  diasTrabalhados: number;
  desconto: number;
  total: number;
  observacoes?: string | null;
  formaPagamento?: string | null;
  pagamentoStatus?: string | null;
  asaasPayload?: string | null;
  assinadoEm?: string | null;
  secoes: {
    titulo: string;
    itens: {
      descricao: string;
      quantidade: number;
      unidade: string;
      valorUnitario: number;
    }[];
  }[];
  prestador: {
    nome: string;
    email: string;
    telefone?: string | null;
    bancoNome?: string | null;
    bancoAgencia?: string | null;
    bancoConta?: string | null;
    bancoPix?: string | null;
  };
};

export default function PaginaPublica() {
  const { token } = useParams<{ token: string }>();
  const [o, setO] = useState<OrcamentoPublico | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [assinatura, setAssinatura] = useState<string | null>(null);
  const [motivo, setMotivo] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const carregar = useCallback(async () => {
    const res = await fetch(`/api/publico/${token}`);
    const data = await res.json();
    if (!res.ok) {
      setErro(data.erro || "Link inválido");
      return;
    }
    setO(data.orcamento);
  }, [token]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function decidir(acao: "aprovar" | "recusar") {
    setBusy(true);
    setMsg(null);
    const res = await fetch(`/api/publico/${token}/decidir`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ acao, motivoRecusa: motivo || undefined }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setMsg(data.erro || "Falha");
      return;
    }
    await carregar();
    setMsg(acao === "aprovar" ? "Orçamento aprovado. Assine abaixo." : "Orçamento recusado.");
  }

  async function assinar() {
    if (!assinatura) {
      setMsg("Desenhe sua assinatura no quadro.");
      return;
    }
    setBusy(true);
    const res = await fetch(`/api/publico/${token}/assinar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assinaturaDataUrl: assinatura }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setMsg(data.erro || "Falha ao assinar");
      return;
    }
    await carregar();
    setMsg("Assinatura registrada. Obrigado!");
  }

  if (erro) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-[family-name:var(--font-fraunces)] text-2xl text-[#0b3d3a]">
          {APP_NOME}
        </h1>
        <p className="mt-4 text-slate-600">{erro}</p>
      </main>
    );
  }

  if (!o) {
    return <main className="p-8 text-center text-sm text-slate-600">Carregando…</main>;
  }

  let cobranca: {
    pixCopiaECola?: string;
    bankSlipUrl?: string;
    invoiceUrl?: string;
    bancoNome?: string;
    bancoAgencia?: string;
    bancoConta?: string;
    bancoPix?: string;
  } | null = null;
  try {
    cobranca = o.asaasPayload ? JSON.parse(o.asaasPayload) : null;
  } catch {
    cobranca = null;
  }

  return (
    <main className="mx-auto max-w-lg space-y-4 px-4 py-6">
      <header>
        <p className="text-xs uppercase tracking-wide text-teal-800/70">Orçamento de</p>
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0b3d3a]">
          {o.prestador.nome}
        </h1>
        <p className="mt-1 text-lg font-medium text-slate-800">{o.titulo}</p>
        <div className="mt-2">
          <StatusBadge status={o.status} />
        </div>
      </header>

      <section className="rounded-xl bg-white/90 p-4 text-sm ring-1 ring-slate-200">
        <p>Cliente: {o.clienteNome}</p>
        <p>Validade: {dataBr(o.validadeEm)}</p>
        <p>Dias trabalhados: {o.diasTrabalhados}</p>
        <p className="mt-2 text-base font-semibold">Total: {moeda(o.total)}</p>
        {o.desconto > 0 && <p>Desconto: {moeda(o.desconto)}</p>}
        {o.observacoes && <p className="mt-2 text-slate-600">{o.observacoes}</p>}
      </section>

      {o.secoes.map((s, i) => (
        <section key={i} className="rounded-xl bg-white/90 p-4 ring-1 ring-slate-200">
          <h2 className="font-semibold">{s.titulo}</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {s.itens.map((it, j) => (
              <li key={j} className="flex justify-between gap-2">
                <span>
                  {it.descricao} · {it.quantidade} {it.unidade}
                </span>
                <span>{moeda(it.quantidade * it.valorUnitario)}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {["enviado", "em_revisao"].includes(o.status) && (
        <section className="space-y-3 rounded-xl bg-white/90 p-4 ring-1 ring-slate-200">
          <h2 className="font-semibold">Sua decisão</h2>
          <textarea
            placeholder="Motivo da recusa (opcional)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => decidir("aprovar")}
              className="flex-1 rounded-xl bg-[#0b3d3a] py-3 text-white"
            >
              Aprovar
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => decidir("recusar")}
              className="flex-1 rounded-xl border border-rose-300 py-3 text-rose-800"
            >
              Recusar
            </button>
          </div>
        </section>
      )}

      {o.status === "aprovado" && (
        <section className="space-y-3 rounded-xl bg-white/90 p-4 ring-1 ring-slate-200">
          <h2 className="font-semibold">Assinatura</h2>
          <p className="text-sm text-slate-600">Desenhe no quadro com o dedo ou mouse.</p>
          <SignaturePad onChange={setAssinatura} />
          <button
            type="button"
            disabled={busy}
            onClick={assinar}
            className="w-full rounded-xl bg-[#0b3d3a] py-3 text-white"
          >
            Confirmar assinatura
          </button>
        </section>
      )}

      {["assinado", "cobrado", "pago"].includes(o.status) && (
        <section className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-950 ring-1 ring-emerald-200">
          {o.assinadoEm && <p>Assinado em {dataBr(o.assinadoEm)}.</p>}
          {o.status === "pago" && <p className="font-medium">Pagamento confirmado.</p>}
        </section>
      )}

      {o.status === "cobrado" && cobranca && (
        <section className="space-y-2 rounded-xl bg-white/90 p-4 text-sm ring-1 ring-slate-200">
          <h2 className="font-semibold">Pagamento</h2>
          {cobranca.pixCopiaECola && (
            <div>
              <p className="mb-1">PIX copia e cola:</p>
              <textarea readOnly className="w-full rounded border p-2 text-xs" rows={4} value={cobranca.pixCopiaECola} />
            </div>
          )}
          {(cobranca.bankSlipUrl || cobranca.invoiceUrl) && (
            <a
              className="inline-block underline"
              href={(cobranca.bankSlipUrl || cobranca.invoiceUrl) as string}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir boleto
            </a>
          )}
          {(cobranca.bancoNome || cobranca.bancoPix || o.prestador.bancoPix) && (
            <div className="space-y-1">
              <p>Dados para depósito/transferência:</p>
              <p>Banco: {cobranca.bancoNome || o.prestador.bancoNome || "—"}</p>
              <p>Agência: {cobranca.bancoAgencia || o.prestador.bancoAgencia || "—"}</p>
              <p>Conta: {cobranca.bancoConta || o.prestador.bancoConta || "—"}</p>
              <p>PIX: {cobranca.bancoPix || o.prestador.bancoPix || "—"}</p>
            </div>
          )}
        </section>
      )}

      {msg && <p className="text-sm text-teal-900">{msg}</p>}
    </main>
  );
}
