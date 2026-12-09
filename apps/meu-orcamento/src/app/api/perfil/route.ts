import { prisma } from "@/lib/db";
import { exigirPrestador } from "@/lib/session";
import { perfilSchema } from "@/lib/validations";
import { jsonOk, tratarErro, exigirCsrf, lerJson, jsonErro } from "@/lib/api";

export async function GET() {
  try {
    const p = await exigirPrestador();
    return jsonOk({ perfil: p });
  } catch (err) {
    return tratarErro(err);
  }
}

export async function PUT(req: Request) {
  try {
    exigirCsrf(req);
    const p = await exigirPrestador();
    const body = perfilSchema.parse(await lerJson(req));
    const atualizado = await prisma.prestador.update({
      where: { id: p.id },
      data: {
        nome: body.nome,
        telefone: body.telefone || null,
        documento: body.documento || null,
        bancoNome: body.bancoNome || null,
        bancoAgencia: body.bancoAgencia || null,
        bancoConta: body.bancoConta || null,
        bancoPix: body.bancoPix || null,
      },
    });
    const { senhaHash: _senha, ...safe } = atualizado;
    void _senha;
    return jsonOk({ perfil: safe });
  } catch (err) {
    if (err instanceof Error && "status" in err) {
      return jsonErro(err.message, (err as { status: number }).status);
    }
    return tratarErro(err);
  }
}
