import { prisma } from "@/lib/db";
import { exigirPrestador } from "@/lib/session";
import { tipoServicoSchema } from "@/lib/validations";
import { jsonOk, tratarErro, exigirCsrf, lerJson, jsonErro } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, ctx: Ctx) {
  try {
    exigirCsrf(req);
    const p = await exigirPrestador();
    const { id } = await ctx.params;
    const body = tipoServicoSchema.parse(await lerJson(req));
    const existente = await prisma.tipoServico.findFirst({
      where: { id, prestadorId: p.id },
    });
    if (!existente) return jsonErro("Serviço não encontrado", 404);

    const servico = await prisma.tipoServico.update({
      where: { id },
      data: {
        nome: body.nome,
        unidade: body.unidade || "un",
        valorPadrao: body.valorPadrao ?? null,
        ativo: body.ativo ?? existente.ativo,
      },
    });
    return jsonOk({ servico });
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
    const existente = await prisma.tipoServico.findFirst({
      where: { id, prestadorId: p.id },
    });
    if (!existente) return jsonErro("Serviço não encontrado", 404);
    await prisma.tipoServico.update({
      where: { id },
      data: { ativo: false },
    });
    return jsonOk({ ok: true });
  } catch (err) {
    if (err instanceof Error && "status" in err) {
      return jsonErro(err.message, (err as { status: number }).status);
    }
    return tratarErro(err);
  }
}
