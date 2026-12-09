import { prisma } from "@/lib/db";
import { verificarSenha } from "@/lib/crypto";
import { criarSessao } from "@/lib/session";
import { loginSchema } from "@/lib/validations";
import { jsonErro, jsonOk, tratarErro, exigirCsrf, lerJson } from "@/lib/api";
import { ipDoRequest, verificarRateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    exigirCsrf(req);
    const ip = ipDoRequest(req);
    const rl = await verificarRateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
    if (!rl.ok) {
      return jsonErro("Muitas tentativas. Tente novamente em alguns minutos.", 429);
    }

    const body = loginSchema.parse(await lerJson(req));
    const prestador = await prisma.prestador.findUnique({
      where: { email: body.email.toLowerCase() },
    });

    if (!prestador || !(await verificarSenha(body.senha, prestador.senhaHash))) {
      return jsonErro("E-mail ou senha inválidos", 401);
    }

    await criarSessao(prestador.id);
    const { senhaHash: _senha, ...safe } = prestador;
    void _senha;
    return jsonOk({ prestador: safe });
  } catch (err) {
    if (err instanceof Error && "status" in err) {
      return jsonErro(err.message, (err as { status: number }).status);
    }
    return tratarErro(err);
  }
}
