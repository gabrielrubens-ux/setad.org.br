import { prisma } from "@/lib/db";
import { exigirPrestador } from "@/lib/session";
import { jsonOk, tratarErro, exigirCsrf, lerJson, jsonErro } from "@/lib/api";
import { z } from "zod";

type Ctx = { params: Promise<{ id: string }> };

const schema = z.object({
  comprovanteNota: z.string().max(2000).optional(),
});

export async function POST(req: Request, ctx: Ctx) {
  try {
    exigirCsrf(req);
    const p = await exigirPrestador();
    const { id } = await ctx.params;
    const body = schema.parse(await lerJson(req).catch(() => ({})));

    const orcamento = await prisma.orcamento.findFirst({ where: { id, prestadorId: p.id } });
    if (!orcamento) return jsonErro("Orçamento não encontrado", 404);
    if (!["cobrado", "assinado", "aprovado"].includes(orcamento.status)) {
      return jsonErro("Status não permite marcar como pago", 409);
    }

    const atualizado = await prisma.orcamento.update({
      where: { id },
      data: {
        status: "pago",
        pagamentoStatus: "pago",
        pagoEm: new Date(),
        comprovanteNota: body.comprovanteNota || null,
      },
    });

    return jsonOk({ orcamento: atualizado });
  } catch (err) {
    if (err instanceof Error && "status" in err) {
      return jsonErro(err.message, (err as { status: number }).status);
    }
    return tratarErro(err);
  }
}
