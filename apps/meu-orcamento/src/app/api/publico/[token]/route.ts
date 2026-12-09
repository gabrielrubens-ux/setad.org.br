import { buscarPorTokenPublico } from "@/lib/orcamento-service";
import { jsonErro, jsonOk } from "@/lib/api";
import { ipDoRequest, verificarRateLimit } from "@/lib/rate-limit";

type Ctx = { params: Promise<{ token: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const ip = ipDoRequest(req);
  const rl = await verificarRateLimit(`publico:${ip}`, 60, 15 * 60 * 1000);
  if (!rl.ok) return jsonErro("Muitas requisições", 429);

  const { token } = await ctx.params;
  if (!token || token.length < 16 || token.length > 128) {
    return jsonErro("Token inválido", 400);
  }

  const result = await buscarPorTokenPublico(token);
  if ("erro" in result) {
    if (result.erro === "expirado") return jsonErro("Link expirado", 410);
    if (result.erro === "indisponivel") return jsonErro("Orçamento indisponível", 410);
    return jsonErro("Link inválido", 404);
  }

  const o = result.orcamento;
  // Não vazar dados de outros orçamentos — só este token
  return jsonOk({
    orcamento: {
      id: o.id,
      titulo: o.titulo,
      status: o.status,
      clienteNome: o.clienteNome,
      validadeEm: o.validadeEm,
      diasTrabalhados: o.diasTrabalhados,
      desconto: o.desconto,
      total: o.total,
      observacoes: o.observacoes,
      formaPagamento: o.formaPagamento,
      pagamentoStatus: o.pagamentoStatus,
      asaasPayload: o.asaasPayload,
      assinadoEm: o.assinadoEm,
      aprovadoEm: o.aprovadoEm,
      secoes: o.secoes,
      prestador: {
        nome: o.prestador.nome,
        telefone: o.prestador.telefone,
        // e-mail do prestador só se necessário para contato
        email: o.prestador.email,
        bancoNome: o.prestador.bancoNome,
        bancoAgencia: o.prestador.bancoAgencia,
        bancoConta: o.prestador.bancoConta,
        bancoPix: o.prestador.bancoPix,
      },
    },
  });
}
