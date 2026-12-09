import { z } from "zod";
import { validarCpfCnpj } from "./documento";

/** Senha numérica de exatamente 6 dígitos (PIN). */
export const senhaPinSchema = z
  .string()
  .regex(/^\d{6}$/, "Use exatamente 6 dígitos numéricos");

export const loginSchema = z.object({
  email: z.string().email("E-mail inválido").max(200),
  senha: senhaPinSchema,
});

export const registroSchema = z.object({
  nome: z.string().min(2).max(120),
  email: z.string().email().max(200),
  senha: senhaPinSchema,
  telefone: z.string().max(40).optional(),
});

export const tipoServicoSchema = z.object({
  nome: z.string().min(2).max(120),
  unidade: z.string().min(1).max(20).default("un"),
  valorPadrao: z.number().nonnegative().optional().nullable(),
  ativo: z.boolean().optional(),
});

export const itemSchema = z.object({
  id: z.string().optional(),
  descricao: z.string().min(1).max(300),
  quantidade: z.number().positive().max(1_000_000),
  unidade: z.string().min(1).max(20),
  valorUnitario: z.number().nonnegative().max(1_000_000_000),
  ordem: z.number().int().nonnegative().optional(),
});

export const secaoSchema = z.object({
  id: z.string().optional(),
  titulo: z.string().min(1).max(200),
  ordem: z.number().int().nonnegative().optional(),
  itens: z.array(itemSchema).default([]),
});

export const clienteSchema = z.object({
  nome: z.string().min(2).max(200),
  documento: z
    .string()
    .min(11, "Informe CPF ou CNPJ")
    .max(18)
    .refine((v) => validarCpfCnpj(v).ok, {
      message: "CPF (11 dígitos) ou CNPJ (14 dígitos) inválido",
    }),
  email: z.string().email().max(200).optional().or(z.literal("")).nullable(),
  telefone: z.string().max(40).optional().nullable(),
});

export const orcamentoSchema = z.object({
  titulo: z.string().min(2).max(200),
  clienteNome: z.string().min(2).max(200),
  clienteEmail: z.string().email().max(200).optional().or(z.literal("")).nullable(),
  clienteTelefone: z.string().max(40).optional().nullable(),
  clienteDocumento: z
    .string()
    .min(11, "Informe CPF ou CNPJ do cliente")
    .max(18)
    .refine((v) => validarCpfCnpj(v).ok, {
      message: "CPF (11 dígitos) ou CNPJ (14 dígitos) inválido",
    }),
  validadeEm: z.string().datetime().optional().nullable(),
  diasTrabalhados: z.number().int().nonnegative().max(3650).default(0),
  desconto: z.number().nonnegative().max(1_000_000_000).default(0),
  observacoes: z.string().max(5000).optional().nullable(),
  secoes: z.array(secaoSchema).default([]),
  status: z
    .enum([
      "rascunho",
      "enviado",
      "em_revisao",
      "aprovado",
      "assinado",
      "cobrado",
      "pago",
      "cancelado",
      "recusado",
    ])
    .optional(),
});

export const perfilSchema = z.object({
  nome: z.string().min(2).max(120),
  telefone: z.string().max(40).optional().nullable(),
  documento: z.string().max(40).optional().nullable(),
  bancoNome: z.string().max(80).optional().nullable(),
  bancoAgencia: z.string().max(20).optional().nullable(),
  bancoConta: z.string().max(40).optional().nullable(),
  bancoPix: z.string().max(120).optional().nullable(),
});

export const decisaoSchema = z.object({
  acao: z.enum(["aprovar", "recusar"]),
  motivoRecusa: z.string().max(1000).optional(),
});

export const assinaturaSchema = z.object({
  assinaturaDataUrl: z
    .string()
    .min(20)
    .max(2_000_000)
    .regex(/^data:image\/(png|jpeg|jpg|webp);base64,/, "Assinatura inválida"),
});

export const pagamentoSchema = z.object({
  formaPagamento: z.enum(["pix", "boleto", "deposito", "transferencia"]),
});

export const STATUS_LABELS: Record<string, string> = {
  rascunho: "Rascunho",
  enviado: "Enviado",
  em_revisao: "Em revisão",
  aprovado: "Aprovado",
  assinado: "Assinado",
  cobrado: "Aguardando pagamento",
  pago: "Pago",
  cancelado: "Cancelado",
  recusado: "Recusado",
};

export function calcularTotal(
  secoes: { itens?: { quantidade: number; valorUnitario: number }[] }[],
  desconto = 0
): number {
  const bruto = secoes.reduce(
    (acc, s) =>
      acc + (s.itens || []).reduce((a, i) => a + i.quantidade * i.valorUnitario, 0),
    0
  );
  return Math.max(0, Math.round((bruto - desconto) * 100) / 100);
}
