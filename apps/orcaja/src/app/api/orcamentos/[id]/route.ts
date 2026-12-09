import { prisma } from "@/lib/db";
import { exigirPrestador } from "@/lib/session";
import { orcamentoSchema } from "@/lib/validations";
import { atualizarOrcamento } from "@/lib/orcamento-service";
import { jsonOk, tratarErro, exigirCsrf, lerJson, jsonErro } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const p = await exigirPrestador();
    const { id } = await ctx.params;
    const orcamento = await prisma.orcamento.findFirst({
      where: { id, prestadorId: p.id },
      include: {
        secoes: { include: { itens: { orderBy: { ordem: "asc" } } }, orderBy: { ordem: "asc" } },
      },
    });
    if (!orcamento) return jsonErro("Orçamento não encontrado", 404);
    return jsonOk({ orcamento });
  } catch (err) {
    return tratarErro(err);
  }
}

export async function PUT(req: Request, ctx: Ctx) {
  try {
    exigirCsrf(req);
    const p = await exigirPrestador();
    const { id } = await ctx.params;
    const body = orcamentoSchema.parse(await lerJson(req));
    const orcamento = await atualizarOrcamento(id, p.id, body);
    if (!orcamento) return jsonErro("Orçamento não encontrado", 404);
    return jsonOk({ orcamento });
  } catch (err) {
    if (err instanceof Error && "status" in err) {
      return jsonErro(err.message, (err as { status: number }).status);
    }
    return tratarErro(err);
  }
}

export async function DELETE(req: Request, ctx: Ctx) {
  try {
    exigirCsrf(req);
    const p = await exigirPrestador();
    const { id } = await ctx.params;
    const existente = await prisma.orcamento.findFirst({
      where: { id, prestadorId: p.id },
    });
    if (!existente) return jsonErro("Orçamento não encontrado", 404);
    if (existente.status === "pago") {
      return jsonErro("Não é possível excluir orçamento pago", 409);
    }
    await prisma.orcamento.delete({ where: { id } });
    return jsonOk({ ok: true });
  } catch (err) {
    if (err instanceof Error && "status" in err) {
      return jsonErro(err.message, (err as { status: number }).status);
    }
    return tratarErro(err);
  }
}
