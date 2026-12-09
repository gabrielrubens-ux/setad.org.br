import { exigirPrestador } from "@/lib/session";
import { gerarLinkPublico } from "@/lib/orcamento-service";
import { jsonOk, tratarErro, exigirCsrf, jsonErro } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  try {
    exigirCsrf(req);
    const p = await exigirPrestador();
    const { id } = await ctx.params;
    const result = await gerarLinkPublico(id, p.id);
    if (!result) return jsonErro("Orçamento não encontrado", 404);
    return jsonOk({
      url: result.url,
      expiraEm: result.expiraEm,
      orcamento: result.orcamento,
    });
  } catch (err) {
    if (err instanceof Error && "status" in err) {
      return jsonErro(err.message, (err as { status: number }).status);
    }
    return tratarErro(err);
  }
}
