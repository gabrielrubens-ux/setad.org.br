import { cookies } from "next/headers";
import { prisma } from "./db";
import { gerarTokenOpaco, hashToken } from "./crypto";

export const COOKIE_SESSAO = "mo_sessao";
const DURACAO_MS = 1000 * 60 * 60 * 24 * 14; // 14 dias

export async function criarSessao(prestadorId: string): Promise<string> {
  const token = gerarTokenOpaco(32);
  const tokenHash = hashToken(token);
  const expiraEm = new Date(Date.now() + DURACAO_MS);

  await prisma.sessao.create({
    data: { tokenHash, prestadorId, expiraEm },
  });

  const jar = await cookies();
  jar.set(COOKIE_SESSAO, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiraEm,
  });

  return token;
}

export async function destruirSessao(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE_SESSAO)?.value;
  if (token) {
    await prisma.sessao.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  jar.set(COOKIE_SESSAO, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function obterPrestadorDaSessao() {
  const jar = await cookies();
  const token = jar.get(COOKIE_SESSAO)?.value;
  if (!token) return null;

  const sessao = await prisma.sessao.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { prestador: true },
  });

  if (!sessao || sessao.expiraEm < new Date()) {
    if (sessao) {
      await prisma.sessao.delete({ where: { id: sessao.id } }).catch(() => undefined);
    }
    return null;
  }

  const { senhaHash: _senha, ...prestador } = sessao.prestador;
  void _senha;
  return prestador;
}

export async function exigirPrestador() {
  const p = await obterPrestadorDaSessao();
  if (!p) {
    throw new AuthError("Não autenticado");
  }
  return p;
}

export class AuthError extends Error {
  status = 401;
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}
