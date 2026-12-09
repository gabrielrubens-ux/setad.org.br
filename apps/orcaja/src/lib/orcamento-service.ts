import { urlBaseApp } from "./app-url";
import { prisma } from "./db";
import { calcularTotal } from "./validations";
import { gerarTokenOpaco } from "./crypto";
import { salvarClienteCadastro } from "./cliente-service";

type PayloadOrcamento = {
  titulo: string;
  clienteNome: string;
  clienteEmail?: string | null;
  clienteTelefone?: string | null;
  clienteDocumento?: string | null;
  validadeEm?: string | null;
  diasTrabalhados?: number;
  desconto?: number;
  observacoes?: string | null;
  secoes?: {
    id?: string;
    titulo: string;
    ordem?: number;
    itens?: {
      id?: string;
      descricao: string;
      quantidade: number;
      unidade: string;
      valorUnitario: number;
      ordem?: number;
    }[];
  }[];
};

export async function criarOrcamento(prestadorId: string, data: PayloadOrcamento) {
  const secoes = data.secoes || [];
  const total = calcularTotal(secoes, data.desconto || 0);

  const cliente = await salvarClienteCadastro(prestadorId, {
    nome: data.clienteNome,
    documento: data.clienteDocumento || "",
    email: data.clienteEmail,
    telefone: data.clienteTelefone,
  });

  return prisma.orcamento.create({
    data: {
      prestadorId,
      clienteId: cliente.id,
      titulo: data.titulo,
      clienteNome: cliente.nome,
      clienteEmail: cliente.email,
      clienteTelefone: cliente.telefone,
      clienteDocumento: cliente.documento,
      validadeEm: data.validadeEm ? new Date(data.validadeEm) : null,
      diasTrabalhados: data.diasTrabalhados || 0,
      desconto: data.desconto || 0,
      observacoes: data.observacoes || null,
      total,
      status: "rascunho",
      secoes: {
        create: secoes.map((s, si) => ({
          titulo: s.titulo,
          ordem: s.ordem ?? si,
          itens: {
            create: (s.itens || []).map((it, ii) => ({
              descricao: it.descricao,
              quantidade: it.quantidade,
              unidade: it.unidade,
              valorUnitario: it.valorUnitario,
              ordem: it.ordem ?? ii,
            })),
          },
        })),
      },
    },
    include: { secoes: { include: { itens: true }, orderBy: { ordem: "asc" } } },
  });
}

export async function atualizarOrcamento(
  id: string,
  prestadorId: string,
  data: PayloadOrcamento
) {
  const atual = await prisma.orcamento.findFirst({ where: { id, prestadorId } });
  if (!atual) return null;
  if (["pago", "assinado", "cobrado"].includes(atual.status) && atual.assinaturaDataUrl) {
    // permite editar observações/status só em fluxo controlado; MVP bloqueia edição estrutural após assinado
    if (["assinado", "cobrado", "pago"].includes(atual.status)) {
      throw Object.assign(new Error("Orçamento já assinado não pode ser editado"), {
        status: 409,
      });
    }
  }

  const secoes = data.secoes || [];
  const total = calcularTotal(secoes, data.desconto || 0);

  const cliente = await salvarClienteCadastro(prestadorId, {
    nome: data.clienteNome,
    documento: data.clienteDocumento || "",
    email: data.clienteEmail,
    telefone: data.clienteTelefone,
  });

  await prisma.$transaction(async (tx) => {
    await tx.item.deleteMany({
      where: { secao: { orcamentoId: id } },
    });
    await tx.secao.deleteMany({ where: { orcamentoId: id } });

    await tx.orcamento.update({
      where: { id },
      data: {
        clienteId: cliente.id,
        titulo: data.titulo,
        clienteNome: cliente.nome,
        clienteEmail: cliente.email,
        clienteTelefone: cliente.telefone,
        clienteDocumento: cliente.documento,
        validadeEm: data.validadeEm ? new Date(data.validadeEm) : null,
        diasTrabalhados: data.diasTrabalhados || 0,
        desconto: data.desconto || 0,
        observacoes: data.observacoes || null,
        total,
        secoes: {
          create: secoes.map((s, si) => ({
            titulo: s.titulo,
            ordem: s.ordem ?? si,
            itens: {
              create: (s.itens || []).map((it, ii) => ({
                descricao: it.descricao,
                quantidade: it.quantidade,
                unidade: it.unidade,
                valorUnitario: it.valorUnitario,
                ordem: it.ordem ?? ii,
              })),
            },
          })),
        },
      },
    });
  });

  return prisma.orcamento.findUnique({
    where: { id },
    include: { secoes: { include: { itens: true }, orderBy: { ordem: "asc" } } },
  });
}

export async function gerarLinkPublico(orcamentoId: string, prestadorId: string) {
  const o = await prisma.orcamento.findFirst({ where: { id: orcamentoId, prestadorId } });
  if (!o) return null;

  const dias = Number(process.env.LINK_VALIDADE_DIAS || "14");
  const token = gerarTokenOpaco(24);
  const tokenExpiraEm = new Date(Date.now() + dias * 24 * 60 * 60 * 1000);

  const atualizado = await prisma.orcamento.update({
    where: { id: orcamentoId },
    data: {
      tokenPublico: token,
      tokenExpiraEm,
      tokenUsadoEm: null,
      status: o.status === "rascunho" ? "enviado" : o.status,
    },
  });

  const base = (await import("./app-url")).urlBaseApp();
  return {
    orcamento: atualizado,
    url: `${base}/o/${token}`,
    expiraEm: tokenExpiraEm,
  };
}

export async function buscarPorTokenPublico(token: string) {
  const o = await prisma.orcamento.findUnique({
    where: { tokenPublico: token },
    include: {
      prestador: {
        select: {
          nome: true,
          email: true,
          telefone: true,
          documento: true,
          bancoNome: true,
          bancoAgencia: true,
          bancoConta: true,
          bancoPix: true,
        },
      },
      secoes: { include: { itens: { orderBy: { ordem: "asc" } } }, orderBy: { ordem: "asc" } },
    },
  });

  if (!o) return { erro: "nao_encontrado" as const };
  if (o.tokenExpiraEm && o.tokenExpiraEm < new Date()) {
    return { erro: "expirado" as const };
  }
  if (["cancelado"].includes(o.status)) {
    return { erro: "indisponivel" as const };
  }

  return { orcamento: o };
}
