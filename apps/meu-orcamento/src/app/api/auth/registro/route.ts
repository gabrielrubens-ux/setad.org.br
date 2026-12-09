import { prisma } from "@/lib/db";
import { hashSenha } from "@/lib/crypto";
import { criarSessao } from "@/lib/session";
import { registroSchema } from "@/lib/validations";
import { jsonErro, jsonOk, tratarErro, exigirCsrf, lerJson } from "@/lib/api";
import { ipDoRequest, verificarRateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    exigirCsrf(req);
    const ip = ipDoRequest(req);
    const rl = await verificarRateLimit(`registro:${ip}`, 5, 60 * 60 * 1000);
    if (!rl.ok) {
      return jsonErro("Muitas tentativas de registro.", 429);
    }

    const total = await prisma.prestador.count();
    // MVP solo: só permite registro se ainda não houver prestador,
    // ou se BOOTSTRAP_* estiver configurado e coincidir.
    const body = registroSchema.parse(await lerJson(req));

    if (total > 0) {
      return jsonErro("Registro fechado. Já existe um prestador cadastrado.", 403);
    }

    const prestador = await prisma.prestador.create({
      data: {
        nome: body.nome,
        email: body.email.toLowerCase(),
        senhaHash: await hashSenha(body.senha),
        telefone: body.telefone || null,
      },
    });

    await criarSessao(prestador.id);
    const { senhaHash: _senha, ...safe } = prestador;
    void _senha;
    return jsonOk({ prestador: safe }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && "status" in err) {
      return jsonErro(err.message, (err as { status: number }).status);
    }
    return tratarErro(err);
  }
}
