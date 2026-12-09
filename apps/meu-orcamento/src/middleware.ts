import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "X-DNS-Prefetch-Control": "off",
};

export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    res.headers.set(k, v);
  }
  if (process.env.NODE_ENV === "production") {
    res.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload"
    );
  }

  // Proteção básica de rotas do painel (cookie presente; validade checada nas APIs)
  const path = req.nextUrl.pathname;
  const protegidas =
    path.startsWith("/orcamentos") ||
    path.startsWith("/servicos") ||
    path.startsWith("/clientes") ||
    path.startsWith("/perfil");
  if (protegidas && !req.cookies.get("mo_sessao")) {
    const url = req.nextUrl.clone();
    const destino = `${path}${req.nextUrl.search}`;
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", destino);
    return NextResponse.redirect(url);
  }

  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icons|manifest.webmanifest|sw.js|favicon.ico).*)"],
};
