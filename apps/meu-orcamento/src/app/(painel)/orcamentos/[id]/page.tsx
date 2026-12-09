"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { moeda, dataBr } from "@/lib/format";
import { formatarDocumento, detectarTipoDocumento } from "@/lib/documento";
import { mensagemOrcamentoCliente, montarLinkWhatsApp } from "@/lib/whatsapp";

type Orcamento = {
  id: string;
  titulo: string;
  clienteNome: string;
  clienteEmail?: string | null;
  clienteTelefone?: string | null;
  clienteDocumento?: string | null;
  status: string;
  total: number;
  desconto: number;
  diasTrabalhados: number;
  validadeEm?: string | null;
  observacoes?: string | null;
  tokenPublico?: string | null;
  formaPagamento?: string | null;
  pagamentoStatus?: string | null;
  asaasPayload?: string | null;
  assinaturaDataUrl?: string | null;
  secoes: {
    id: string;
    titulo: string;
    itens: {
      id: string;
      descricao: string;
      quantidade: number;
      unidade: string;
      valorUnitario: number;
    }[];
  }[];
};

export default function DetalheOrcamentoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [o, setO] = useState<Orcamento | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [prestadorNome, setPrestadorNome] = useState("Prestador");

  const carregar = useCallback(async () => {
    const res = await fetch(`/api/orcamentos/${id}`);
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.erro || "Não encontrado");
      return;
    }
    setO(data.orcamento);
  }, [id]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setPrestadorNome(d.prestador?.nome || "Prestador"));
  }, []);

  async function enviarLink() {
    setBusy(true);
    setMsg(null);
    const res = await fetch(`/api/orcamentos/${id}/enviar`, { method: "POST" });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setMsg(data.erro || "Falha ao gerar link");
      return;
    }
    setLink(data.url);
    setO(data.orcamento);
    await navigator.clipboard?.writeText(data.url).catch(() => undefined);
    setMsg("Link gerado e copiado (quando permitido pelo navegador).");
  }

  async function cobrar(formaPagamento: string) {
    setBusy(true);
    setMsg(null);
    const res = await fetch(`/api/orcamentos/${id}/pagamento`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ formaPagamento }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setMsg(data.erro || "Falha na cobrança");
      return;
    }
    setO(data.orcamento);
    setMsg(
      formaPagamento === "pix" || formaPagamento === "boleto"
        ? "Cobrança Asaas criada (mock ou sandbox)."
        : "Aguardando depósito/transferência. Marque como pago ao confirmar."
    );
  }

  async function marcarPago() {
    setBusy(true);
    const res = await fetch(`/api/orcamentos/${id}/marcar-pago`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setMsg(data.erro || "Falha");
      return;
    }
    setO(data.orcamento);
    setMsg("Marcado como pago.");
  }

  async function excluir() {
    if (!confirm("Excluir este orçamento?")) return;
    const res = await fetch(`/api/orcamentos/${id}`, { method: "DELETE" });
    if (res.ok) router.replace("/orcamentos");
  }

  if (!o) {
    return <p className="text-sm text-slate-600">{msg || "Carregando…"}</p>;
  }

  let cobranca: Record<string, unknown> | null = null;
  try {
    cobranca = o.asaasPayload ? JSON.parse(o.asaasPayload) : null;
  } catch {
    cobranca = null;
  }

  const urlPublica =
    link ||
    (o.tokenPublico && typeof window !== "undefined"
      ? `${window.location.origin}/o/${o.tokenPublico}`
      : null);
  const linkWhatsApp =
    urlPublica &&
    montarLinkWhatsApp(
      o.clienteTelefone,
      mensagemOrcamentoCliente({
        nomePrestador: prestadorNome,
        tituloOrcamento: o.titulo,
        url: urlPublica,
        total: o.total,
      })
    );

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[#0b3d3a]">
            {o.titulo}
          </h1>
          <p className="text-slate-600">{o.clienteNome}</p>
          <div className="mt-2">
            <StatusBadge status={o.status} />
          </div>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          {!["assinado", "cobrado", "pago"].includes(o.status) && (
            <Link href={`/orcamentos/${id}/editar`} className="underline">
              Editar
            </Link>
          )}
          <a href={`/api/orcamentos/${id}/pdf`} className="underline">
            Baixar PDF
          </a>
          <button type="button" onClick={excluir} className="text-left text-rose-700 underline">
            Excluir
          </button>
        </div>
      </div>

      <section className="rounded-xl bg-white/85 p-4 text-sm ring-1 ring-slate-200">
        <p>Total: <strong>{moeda(o.total)}</strong></p>
        <p>Desconto: {moeda(o.desconto)}</p>
        <p>Dias trabalhados: {o.diasTrabalhados}</p>
        <p>Validade: {dataBr(o.validadeEm)}</p>
        {o.clienteDocumento && (
          <p>
            {(() => {
              const t = detectarTipoDocumento(o.clienteDocumento);
              return t
                ? `${t.toUpperCase()}: ${formatarDocumento(o.clienteDocumento, t)}`
                : `Documento: ${o.clienteDocumento}`;
            })()}
          </p>
        )}
        {o.clienteEmail && <p>E-mail: {o.clienteEmail}</p>}
        {o.clienteTelefone && <p>Telefone: {o.clienteTelefone}</p>}
        {o.observacoes && <p className="mt-2 text-slate-600">{o.observacoes}</p>}
      </section>

      {o.secoes.map((s) => (
        <section key={s.id} className="rounded-xl bg-white/85 p-4 ring-1 ring-slate-200">
          <h2 className="font-semibold">{s.titulo}</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {s.itens.map((it) => (
              <li key={it.id} className="flex justify-between gap-2">
                <span>
                  {it.descricao} ({it.quantidade} {it.unidade})
                </span>
                <span>{moeda(it.quantidade * it.valorUnitario)}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {o.assinaturaDataUrl && (
        <section className="rounded-xl bg-white/85 p-4 ring-1 ring-slate-200">
          <h2 className="font-semibold">Assinatura</h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={o.assinaturaDataUrl} alt="Assinatura do cliente" className="mt-2 max-h-32 border" />
        </section>
      )}

      <section className="space-y-2 rounded-xl bg-white/85 p-4 ring-1 ring-slate-200">
        <h2 className="font-semibold">Link do cliente</h2>
        <button
          type="button"
          disabled={busy}
          onClick={enviarLink}
          className="rounded-lg bg-[#0b3d3a] px-3 py-2 text-sm text-white disabled:opacity-60"
        >
          Gerar / renovar link
        </button>
        {urlPublica && (
          <p className="break-all text-xs text-slate-600">{urlPublica}</p>
        )}
        {urlPublica && (
          <div className="flex flex-wrap gap-2 pt-1">
            {linkWhatsApp ? (
              <a
                href={linkWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex rounded-lg bg-[#25D366] px-3 py-2 text-sm font-medium text-white"
              >
                Enviar no WhatsApp
              </a>
            ) : (
              <p className="text-xs text-amber-800">
                Inclua o telefone do cliente para abrir o WhatsApp com a mensagem pronta.
              </p>
            )}
          </div>
        )}
      </section>

      {["aprovado", "assinado", "cobrado"].includes(o.status) && (
        <section className="space-y-2 rounded-xl bg-white/85 p-4 ring-1 ring-slate-200">
          <h2 className="font-semibold">Pagamento</h2>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={() => cobrar("pix")} className="rounded-lg border px-3 py-1.5 text-sm">
              PIX (Asaas)
            </button>
            <button type="button" disabled={busy} onClick={() => cobrar("boleto")} className="rounded-lg border px-3 py-1.5 text-sm">
              Boleto (Asaas)
            </button>
            <button type="button" disabled={busy} onClick={() => cobrar("deposito")} className="rounded-lg border px-3 py-1.5 text-sm">
              Depósito
            </button>
            <button type="button" disabled={busy} onClick={() => cobrar("transferencia")} className="rounded-lg border px-3 py-1.5 text-sm">
              Transferência
            </button>
            {o.status === "cobrado" && o.pagamentoStatus !== "pago" && (
              <button type="button" disabled={busy} onClick={marcarPago} className="rounded-lg bg-emerald-700 px-3 py-1.5 text-sm text-white">
                Marcar pago
              </button>
            )}
          </div>
          {o.formaPagamento && (
            <p className="text-sm text-slate-600">
              Forma: {o.formaPagamento} · Status: {o.pagamentoStatus || "—"}
            </p>
          )}
          {cobranca && (
            <pre className="overflow-x-auto rounded-lg bg-slate-50 p-2 text-xs">
              {JSON.stringify(cobranca, null, 2)}
            </pre>
          )}
        </section>
      )}

      {msg && <p className="text-sm text-teal-900">{msg}</p>}
    </div>
  );
}
