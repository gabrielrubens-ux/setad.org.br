import { prisma } from "@/lib/db";
import { exigirPrestador } from "@/lib/session";
import { orcamentoSchema } from "@/lib/validations";
import { criarOrcamento } from "@/lib/orcamento-service";
import { jsonOk, tratarErro, exigirCsrf, lerJson, jsonErro } from "@/lib/api";

export async function GET(req: Request) {
  try {
    const p = await exigirPrestador();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q");

    const orcamentos = await prisma.orcamento.findMany({
      where: {
        prestadorId: p.id,
        ...(status ? { status } : {}),
        ...(q
          ? {
              OR: [
                { titulo: { contains: q } },
                { clienteNome: { contains: q } },
              ],
            }
          : {}),
      },
      orderBy: { atualizadoEm: "desc" },
      include: {
        secoes: { include: { itens: true } },
      },
    });

    return jsonOk({ orcamentos });
  } catch (err) {
    return tratarErro(err);
  }
}

export async function POST(req: Request) {
  try {
    exigirCsrf(req);
    const p = await exigirPrestador();
    const body = orcamentoSchema.parse(await lerJson(req));
    const orcamento = await criarOrcamento(p.id, body);
    return jsonOk({ orcamento }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && "status" in err) {
      return jsonErro(err.message, (err as { status: number }).status);
    }
    return tratarErro(err);
  }
}
