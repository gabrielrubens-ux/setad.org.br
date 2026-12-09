/** URL base do OrçaJá (links, CSRF, webhooks). Desenvolvimento: http://localhost:3000 */
export const URL_LOCAL_PADRAO = "http://localhost:3000";

export function urlBaseApp(): string {
  const env = process.env.APP_URL?.trim();
  if (env) return env.replace(/\/$/, "");
  return URL_LOCAL_PADRAO;
}

/** Caminho interno seguro após login (evita redirect externo). */
export function caminhoAposLogin(next: string | null | undefined): string {
  if (!next || typeof next !== "string") return "/orcamentos";
  const trimmed = next.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/orcamentos";
  if (trimmed.includes("://")) return "/orcamentos";
  try {
    const path = new URL(trimmed, URL_LOCAL_PADRAO).pathname;
    return path.startsWith("/") ? path : "/orcamentos";
  } catch {
    return "/orcamentos";
  }
}