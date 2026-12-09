import { prisma } from "@/lib/db";
import { exigirPrestador } from "@/lib/session";
import { gerarPdfOrcamento } from "@/lib/pdf";
import { jsonErro, tratarErro } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const p = await exigirPrestador();
    const { id } = await ctx.params;
    const orcamento = await prisma.orcamento.findFirst({
      where: { id, prestadorId: p.id },
      include: {
        prestador: true,
        secoes: { include: { itens: { orderBy: { ordem: "asc" } } }, orderBy: { ordem: "asc" } },
      },
    });
    if (!orcamento) return jsonErro("Orçamento não encontrado", 404);

    const pdf = await gerarPdfOrcamento(orcamento);
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="orcamento-${orcamento.id}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return tratarErro(err);
  }
}
