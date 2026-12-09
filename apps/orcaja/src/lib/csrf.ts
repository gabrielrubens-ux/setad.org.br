import { urlBaseApp } from "./app-url";

/**
 * Defesa CSRF: em browsers modernos o host já remove cookies cross-site
 * em POSTs. Ainda assim validamos Sec-Fetch-Site / Origin quando presentes.
 */
export function validarCsrf(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const site = req.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") {
    return true;
  }
  if (site && site !== "same-origin" && site !== "none") {
    return false;
  }

  const origin = req.headers.get("origin");
  if (!origin || origin === "null") {
    return false;
  }

  try {
    return new URL(origin).origin === new URL(urlBaseApp()).origin;
  } catch {
    return false;
  }
}
