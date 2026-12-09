import { prisma } from "./db";
import { validarCpfCnpj, type TipoDocumento } from "./documento";

export type DadosCliente = {
  nome: string;
  documento: string;
  email?: string | null;
  telefone?: string | null;
};

/**
 * Cria ou atualiza cliente do prestador (chave: documento normalizado).
 */
export async function salvarClienteCadastro(prestadorId: string, dados: DadosCliente) {
  const val = validarCpfCnpj(dados.documento);
  if (!val.ok || !val.tipo) {
    throw Object.assign(new Error(val.erro || "Documento inválido"), { status: 400 });
  }

  const nome = dados.nome.trim();
  if (nome.length < 2) {
    throw Object.assign(new Error("Nome do cliente muito curto"), { status: 400 });
  }

  return prisma.cliente.upsert({
    where: {
      prestadorId_documento: {
        prestadorId,
        documento: val.digitos,
      },
    },
    create: {
      prestadorId,
      nome,
      documento: val.digitos,
      tipoDocumento: val.tipo,
      email: dados.email?.trim() || null,
      telefone: dados.telefone?.trim() || null,
    },
    update: {
      nome,
      tipoDocumento: val.tipo,
      email: dados.email?.trim() || null,
      telefone: dados.telefone?.trim() || null,
    },
  });
}

/**
 * Busca clientes após 3+ caracteres (nome) ou 3+ dígitos (CPF/CNPJ).
 */
export async function buscarClientes(prestadorId: string, termo: string, limite = 12) {
  const q = termo.trim();
  if (q.length < 3) return [];

  const digitos = q.replace(/\D/g, "");

  const or: Array<{ nome?: { contains: string }; documento?: { contains: string } }> = [
    { nome: { contains: q } },
  ];
  if (digitos.length >= 3) {
    or.push({ documento: { contains: digitos } });
  }

  return prisma.cliente.findMany({
    where: {
      prestadorId,
      OR: or,
    },
    orderBy: { nome: "asc" },
    take: limite,
  });
}

export function clienteParaForm(c: {
  nome: string;
  documento: string;
  tipoDocumento: string;
  email: string | null;
  telefone: string | null;
}) {
  return {
    clienteNome: c.nome,
    clienteDocumento: c.documento,
    clienteTipoDocumento: c.tipoDocumento as TipoDocumento,
    clienteEmail: c.email || "",
    clienteTelefone: c.telefone || "",
  };
}