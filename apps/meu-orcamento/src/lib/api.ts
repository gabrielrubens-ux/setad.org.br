import { NextResponse } from "next/server";
import { AuthError } from "./session";
import { validarCsrf } from "./csrf";
import { ZodError } from "zod";

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function jsonErro(mensagem: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ erro: mensagem, ...extra }, { status });
}

export function tratarErro(err: unknown) {
  if (err instanceof AuthError) {
    return jsonErro(err.message, 401);
  }
  if (err instanceof ZodError) {
    return jsonErro("Dados inválidos", 400, {
      detalhes: err.issues.map((i) => ({ caminho: i.path.join("."), msg: i.message })),
    });
  }
  console.error(err);
  return jsonErro("Erro interno", 500);
}

export function exigirCsrf(req: Request) {
  if (!validarCsrf(req)) {
    throw Object.assign(new Error("CSRF rejeitado"), { status: 403 });
  }
}

export async function lerJson<T>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw Object.assign(new Error("JSON inválido"), { status: 400 });
  }
}
