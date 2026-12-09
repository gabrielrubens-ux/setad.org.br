import { createHash, randomBytes, timingSafeEqual } from "crypto";
import bcrypt from "bcryptjs";

export async function hashSenha(senha: string): Promise<string> {
  return bcrypt.hash(senha, 12);
}

export async function verificarSenha(senha: string, hash: string): Promise<boolean> {
  return bcrypt.compare(senha, hash);
}

export function gerarTokenOpaco(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function tokensIguais(a: string, b: string): boolean {
  const ha = Buffer.from(hashToken(a));
  const hb = Buffer.from(hashToken(b));
  if (ha.length !== hb.length) return false;
  return timingSafeEqual(ha, hb);
}
