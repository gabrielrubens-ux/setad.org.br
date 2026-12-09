import { prisma } from "./db";

/**
 * Rate limit simples em banco (adequado ao MVP solo).
 * Em produção com vários processos, preferir Redis.
 */
export async function verificarRateLimit(
  chave: string,
  limite: number,
  janelaMs: number
): Promise<{ ok: boolean; restante: number }> {
  const id = `rl:${chave}`;
  const agora = new Date();
  const existente = await prisma.rateLimitBucket.findUnique({ where: { id } });

  if (!existente || existente.expiraEm <= agora) {
    const expiraEm = new Date(agora.getTime() + janelaMs);
    await prisma.rateLimitBucket.upsert({
      where: { id },
      create: { id, contagem: 1, expiraEm },
      update: { contagem: 1, expiraEm },
    });
    return { ok: true, restante: limite - 1 };
  }

  if (existente.contagem >= limite) {
    return { ok: false, restante: 0 };
  }

  await prisma.rateLimitBucket.update({
    where: { id },
    data: { contagem: { increment: 1 } },
  });

  return { ok: true, restante: limite - existente.contagem - 1 };
}

export function ipDoRequest(req: Request): string {
  const xf = req.headers.get("x-forwarded-for");
  if (xf) return xf.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}
