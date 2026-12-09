import { prisma } from "@/lib/db";
import { buscarPorTokenPublico } from "@/lib/orcamento-service";
import { assinaturaSchema } from "@/lib/validations";
import { jsonErro, jsonOk, tratarErro, lerJson } from "@/lib/api";
import { ipDoRequest, verificarRateLimit } from "@/lib/rate-limit";

type Ctx = { params: Promise<{ token: string }> };

export async function POST(req: Request, ctx: Ctx) {
  try {
    const ip = ipDoRequest(req);
    const rl = await verificarRateLimit(`assinar:${ip}`, 15, 15 * 60 * 1000);
    if (!rl.ok) return jsonErro("Muitas requisições", 429);

    const { token } = await ctx.params;
    const body = assinaturaSchema.parse(await lerJson(req));
    const result = await buscarPorTokenPublico(token);
    if ("erro" in result) {
      return jsonErro("Link inválido ou expirado", 410);
    }

    const o = result.orcamento;
    if (!["aprovado", "assinado"].includes(o.status)) {
      return jsonErro("Aprove o orçamento antes de assinar", 409);
    }

    const atualizado = await prisma.orcamento.update({
      where: { id: o.id },
      data: {
        status: "assinado",
        assinaturaDataUrl: body.assinaturaDataUrl,
        assinadoEm: new Date(),
        tokenUsadoEm: new Date(),
      },
    });

    return jsonOk({
      orcamento: {
        id: atualizado.id,
        status: atualizado.status,
        assinadoEm: atualizado.assinadoEm,
      },
    });
  } catch (err) {
    return tratarErro(err);
  }
}
