import { APP_SLUG } from "./branding";

const CHAVE = `${APP_SLUG}:lembrar-acesso`;

export type LembrarAcessoSalvo = {
  email: string;
  senha: string;
};

/** Lê e-mail e senha salvos neste aparelho (somente navegador/PWA). */
export function carregarLembrarAcesso(): LembrarAcessoSalvo | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CHAVE);
    if (!raw) return null;
    const data = JSON.parse(raw) as LembrarAcessoSalvo;
    if (!data.email || !/^\d{6}$/.test(data.senha)) return null;
    return { email: data.email, senha: data.senha };
  } catch {
    return null;
  }
}

export function salvarLembrarAcesso(dados: LembrarAcessoSalvo): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CHAVE, JSON.stringify(dados));
}

export function limparLembrarAcesso(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CHAVE);
}