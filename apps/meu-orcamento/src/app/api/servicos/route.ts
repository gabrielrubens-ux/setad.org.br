import { prisma } from "@/lib/db";
import { exigirPrestador } from "@/lib/session";
import { tipoServicoSchema } from "@/lib/validations";
import { jsonOk, tratarErro, exigirCsrf, lerJson, jsonErro } from "@/lib/api";

export async function GET() {
  try {
    const p = await exigirPrestador();
    const servicos = await prisma.tipoServico.findMany({
      where: { prestadorId: p.id },
      orderBy: { nome: "asc" },
    });
    return jsonOk({ servicos });
  } catch (err) {
    return tratarErro(err);
  }
}

export async function POST(req: Request) {
  try {
    exigirCsrf(req);
    const p = await exigirPrestador();
    const body = tipoServicoSchema.parse(await lerJson(req));
    const servico = await prisma.tipoServico.create({
      data: {
        prestadorId: p.id,
        nome: body.nome,
        unidade: body.unidade || "un",
        valorPadrao: body.valorPadrao ?? null,
        ativo: body.ativo ?? true,
      },
    });
    return jsonOk({ servico }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && "status" in err) {
      return jsonErro(err.message, (err as { status: number }).status);
    }
    return tratarErro(err);
  }
}
