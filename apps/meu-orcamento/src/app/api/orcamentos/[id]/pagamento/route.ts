import { prisma } from "@/lib/db";
import { exigirPrestador } from "@/lib/session";
import { pagamentoSchema } from "@/lib/validations";
import { criarCobrancaAsaas } from "@/lib/asaas";
import { jsonOk, tratarErro, exigirCsrf, lerJson, jsonErro } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  try {
    exigirCsrf(req);
    const p = await exigirPrestador();
    const { id } = await ctx.params;
    const body = pagamentoSchema.parse(await lerJson(req));

    const orcamento = await prisma.orcamento.findFirst({ where: { id, prestadorId: p.id } });
    if (!orcamento) return jsonErro("Orçamento não encontrado", 404);
    if (!["aprovado", "assinado", "cobrado"].includes(orcamento.status)) {
      return jsonErro("Orçamento precisa estar aprovado ou assinado para cobrar", 409);
    }

    if (body.formaPagamento === "pix" || body.formaPagamento === "boleto") {
      const venc = new Date();
      venc.setDate(venc.getDate() + 3);
      const dueDate = venc.toISOString().slice(0, 10);

      const cobranca = await criarCobrancaAsaas({
        valor: orcamento.total,
        descricao: `Orçamento: ${orcamento.titulo}`,
        vencimento: dueDate,
        clienteNome: orcamento.clienteNome,
        clienteEmail: orcamento.clienteEmail,
        clienteCpfCnpj: orcamento.clienteDocumento,
        billingType: body.formaPagamento === "pix" ? "PIX" : "BOLETO",
        externalReference: orcamento.id,
      });

      const atualizado = await prisma.orcamento.update({
        where: { id },
        data: {
          formaPagamento: body.formaPagamento,
          pagamentoStatus: "pendente",
          status: "cobrado",
          asaasCobrancaId: cobranca.id,
          asaasPayload: JSON.stringify(cobranca),
        },
      });

      return jsonOk({ orcamento: atualizado, cobranca });
    }

    // Depósito / transferência — dados bancários do perfil
    const atualizado = await prisma.orcamento.update({
      where: { id },
      data: {
        formaPagamento: body.formaPagamento,
        pagamentoStatus: "pendente",
        status: "cobrado",
        asaasCobrancaId: null,
        asaasPayload: JSON.stringify({
          tipo: body.formaPagamento,
          bancoNome: p.bancoNome,
          bancoAgencia: p.bancoAgencia,
          bancoConta: p.bancoConta,
          bancoPix: p.bancoPix,
        }),
      },
    });

    return jsonOk({
      orcamento: atualizado,
      dadosBancarios: {
        bancoNome: p.bancoNome,
        bancoAgencia: p.bancoAgencia,
        bancoConta: p.bancoConta,
        bancoPix: p.bancoPix,
      },
    });
  } catch (err) {
    if (err instanceof Error && "status" in err) {
      return jsonErro(err.message, (err as { status: number }).status);
    }
    return tratarErro(err);
  }
}
