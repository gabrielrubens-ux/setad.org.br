"use client";

import { useMemo, useState } from "react";
import { moeda } from "@/lib/format";
import { validarCpfCnpj } from "@/lib/documento";
import { ClienteBusca, type ClienteSugestao } from "@/components/ClienteBusca";

export type ItemForm = {
  descricao: string;
  quantidade: number;
  unidade: string;
  valorUnitario: number;
};

export type SecaoForm = {
  titulo: string;
  itens: ItemForm[];
};

export type OrcamentoFormData = {
  titulo: string;
  clienteNome: string;
  clienteEmail: string;
  clienteTelefone: string;
  clienteDocumento: string;
  validadeEm: string;
  diasTrabalhados: number;
  desconto: number;
  observacoes: string;
  secoes: SecaoForm[];
};

type Servico = {
  id: string;
  nome: string;
  unidade: string;
  valorPadrao: number | null;
};

type Props = {
  inicial?: Partial<OrcamentoFormData>;
  servicos?: Servico[];
  salvando?: boolean;
  onSubmit: (data: OrcamentoFormData) => Promise<void>;
};

const vazio: OrcamentoFormData = {
  titulo: "",
  clienteNome: "",
  clienteEmail: "",
  clienteTelefone: "",
  clienteDocumento: "",
  validadeEm: "",
  diasTrabalhados: 0,
  desconto: 0,
  observacoes: "",
  secoes: [{ titulo: "Serviços", itens: [{ descricao: "", quantidade: 1, unidade: "un", valorUnitario: 0 }] }],
};

export function OrcamentoForm({ inicial, servicos = [], salvando, onSubmit }: Props) {
  const [form, setForm] = useState<OrcamentoFormData>({ ...vazio, ...inicial, secoes: inicial?.secoes?.length ? inicial.secoes : vazio.secoes });
  const [erro, setErro] = useState<string | null>(null);

  const total = useMemo(() => {
    const bruto = form.secoes.reduce(
      (acc, s) => acc + s.itens.reduce((a, i) => a + i.quantidade * i.valorUnitario, 0),
      0
    );
    return Math.max(0, bruto - (form.desconto || 0));
  }, [form]);

  function setCampo<K extends keyof OrcamentoFormData>(k: K, v: OrcamentoFormData[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function atualizarSecao(si: number, patch: Partial<SecaoForm>) {
    setForm((f) => ({
      ...f,
      secoes: f.secoes.map((s, i) => (i === si ? { ...s, ...patch } : s)),
    }));
  }

  function atualizarItem(si: number, ii: number, patch: Partial<ItemForm>) {
    setForm((f) => ({
      ...f,
      secoes: f.secoes.map((s, i) =>
        i === si
          ? { ...s, itens: s.itens.map((it, j) => (j === ii ? { ...it, ...patch } : it)) }
          : s
      ),
    }));
  }

  function adicionarDoCatalogo(si: number, servicoId: string) {
    const s = servicos.find((x) => x.id === servicoId);
    if (!s) return;
    setForm((f) => ({
      ...f,
      secoes: f.secoes.map((sec, i) =>
        i === si
          ? {
              ...sec,
              itens: [
                ...sec.itens,
                {
                  descricao: s.nome,
                  quantidade: 1,
                  unidade: s.unidade,
                  valorUnitario: s.valorPadrao || 0,
                },
              ],
            }
          : sec
      ),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    const { validarCpfCnpj } = await import("@/lib/documento");
    if (!validarCpfCnpj(form.clienteDocumento).ok) {
      setErro("Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido.");
      return;
    }
    try {
      await onSubmit(form);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha ao salvar");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <section className="space-y-3 rounded-xl bg-white/80 p-4 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-sm font-semibold text-slate-800">Dados gerais</h2>
        <label className="block text-sm">
          Título
          <input
            required
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={form.titulo}
            onChange={(e) => setCampo("titulo", e.target.value)}
          />
        </label>
        <ClienteBusca
          nome={form.clienteNome}
          onNomeChange={(v) => setCampo("clienteNome", v)}
          onSelecionar={(c: ClienteSugestao) => {
            setForm((f) => ({
              ...f,
              clienteNome: c.nome,
              clienteDocumento: c.documento,
              clienteEmail: c.email || "",
              clienteTelefone: c.telefone || "",
            }));
          }}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            E-mail
            <input
              type="email"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={form.clienteEmail}
              onChange={(e) => setCampo("clienteEmail", e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Telefone
            <input
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={form.clienteTelefone}
              onChange={(e) => setCampo("clienteTelefone", e.target.value)}
            />
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm sm:col-span-3">
            CPF ou CNPJ do cliente <span className="text-rose-700">*</span>
            <input
              required
              inputMode="numeric"
              autoComplete="off"
              placeholder="000.000.000-00 ou 00.000.000/0000-00"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={form.clienteDocumento}
              onChange={(e) => setCampo("clienteDocumento", e.target.value)}
            />
            <span className="mt-1 block text-xs text-slate-500">
              Obrigatório. O cliente fica salvo na base por CPF/CNPJ.
            </span>
          </label>
          <label className="block text-sm">
            Validade
            <input
              type="date"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={form.validadeEm}
              onChange={(e) => setCampo("validadeEm", e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Dias trabalhados
            <input
              type="number"
              min={0}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={form.diasTrabalhados}
              onChange={(e) => setCampo("diasTrabalhados", Number(e.target.value))}
            />
          </label>
        </div>
      </section>

      {form.secoes.map((secao, si) => (
        <section key={si} className="space-y-3 rounded-xl bg-white/80 p-4 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center justify-between gap-2">
            <input
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
              value={secao.titulo}
              onChange={(e) => atualizarSecao(si, { titulo: e.target.value })}
            />
            {form.secoes.length > 1 && (
              <button
                type="button"
                className="text-xs text-rose-700"
                onClick={() =>
                  setForm((f) => ({ ...f, secoes: f.secoes.filter((_, i) => i !== si) }))
                }
              >
                Remover
              </button>
            )}
          </div>

          {servicos.length > 0 && (
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  adicionarDoCatalogo(si, e.target.value);
                  e.target.value = "";
                }
              }}
            >
              <option value="">Adicionar do catálogo…</option>
              {servicos.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nome}
                </option>
              ))}
            </select>
          )}

          {secao.itens.map((item, ii) => (
            <div key={ii} className="grid gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-12">
              <input
                placeholder="Descrição"
                className="rounded-md border border-slate-300 px-2 py-1.5 text-sm sm:col-span-5"
                value={item.descricao}
                onChange={(e) => atualizarItem(si, ii, { descricao: e.target.value })}
                required
              />
              <input
                type="number"
                step="0.01"
                min={0.01}
                className="rounded-md border border-slate-300 px-2 py-1.5 text-sm sm:col-span-2"
                value={item.quantidade}
                onChange={(e) => atualizarItem(si, ii, { quantidade: Number(e.target.value) })}
              />
              <input
                className="rounded-md border border-slate-300 px-2 py-1.5 text-sm sm:col-span-2"
                value={item.unidade}
                onChange={(e) => atualizarItem(si, ii, { unidade: e.target.value })}
              />
              <input
                type="number"
                step="0.01"
                min={0}
                className="rounded-md border border-slate-300 px-2 py-1.5 text-sm sm:col-span-2"
                value={item.valorUnitario}
                onChange={(e) => atualizarItem(si, ii, { valorUnitario: Number(e.target.value) })}
              />
              <button
                type="button"
                className="text-xs text-rose-700 sm:col-span-1"
                onClick={() =>
                  atualizarSecao(si, {
                    itens: secao.itens.filter((_, j) => j !== ii),
                  })
                }
              >
                ×
              </button>
            </div>
          ))}

          <button
            type="button"
            className="text-sm text-teal-800 underline"
            onClick={() =>
              atualizarSecao(si, {
                itens: [
                  ...secao.itens,
                  { descricao: "", quantidade: 1, unidade: "un", valorUnitario: 0 },
                ],
              })
            }
          >
            + Item
          </button>
        </section>
      ))}

      <button
        type="button"
        className="text-sm font-medium text-teal-900"
        onClick={() =>
          setForm((f) => ({
            ...f,
            secoes: [...f.secoes, { titulo: "Nova seção", itens: [] }],
          }))
        }
      >
        + Seção / tópico
      </button>

      <section className="space-y-3 rounded-xl bg-white/80 p-4 shadow-sm ring-1 ring-slate-200">
        <label className="block text-sm">
          Desconto (R$)
          <input
            type="number"
            min={0}
            step="0.01"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={form.desconto}
            onChange={(e) => setCampo("desconto", Number(e.target.value))}
          />
        </label>
        <label className="block text-sm">
          Observações
          <textarea
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            rows={3}
            value={form.observacoes}
            onChange={(e) => setCampo("observacoes", e.target.value)}
          />
        </label>
        <p className="text-lg font-semibold text-slate-900">Total: {moeda(total)}</p>
      </section>

      {erro && <p className="text-sm text-rose-700">{erro}</p>}

      <button
        type="submit"
        disabled={salvando}
        className="w-full rounded-xl bg-[#0b3d3a] px-4 py-3 font-medium text-white disabled:opacity-60"
      >
        {salvando ? "Salvando…" : "Salvar orçamento"}
      </button>
    </form>
  );
}
