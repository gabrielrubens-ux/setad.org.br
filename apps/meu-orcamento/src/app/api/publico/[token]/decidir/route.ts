import { prisma } from "@/lib/db";
import { buscarPorTokenPublico } from "@/lib/orcamento-service";
import { decisaoSchema } from "@/lib/validations";
import { jsonErro, jsonOk, tratarErro, lerJson } from "@/lib/api";
import { ipDoRequest, verificarRateLimit } from "@/lib/rate-limit";

type Ctx = { params: Promise<{ token: string }> };

export async function POST(req: Request, ctx: Ctx) {
  try {
    const ip = ipDoRequest(req);
    const rl = await verificarRateLimit(`decidir:${ip}`, 20, 15 * 60 * 1000);
    if (!rl.ok) return jsonErro("Muitas requisições", 429);

    const { token } = await ctx.params;
    const body = decisaoSchema.parse(await lerJson(req));
    const result = await buscarPorTokenPublico(token);
    if ("erro" in result) {
      return jsonErro("Link inválido ou expirado", 410);
    }

    const o = result.orcamento;
    if (!["enviado", "em_revisao"].includes(o.status)) {
      return jsonErro("Este orçamento não aceita nova decisão", 409);
    }

    if (body.acao === "aprovar") {
      const atualizado = await prisma.orcamento.update({
        where: { id: o.id },
        data: {
          status: "aprovado",
          aprovadoEm: new Date(),
          recusadoEm: null,
          motivoRecusa: null,
        },
      });
      return jsonOk({ orcamento: { id: atualizado.id, status: atualizado.status } });
    }

    const atualizado = await prisma.orcamento.update({
      where: { id: o.id },
      data: {
        status: "recusado",
        recusadoEm: new Date(),
        motivoRecusa: body.motivoRecusa || null,
      },
    });
    return jsonOk({ orcamento: { id: atualizado.id, status: atualizado.status } });
  } catch (err) {
    return tratarErro(err);
  }
}
