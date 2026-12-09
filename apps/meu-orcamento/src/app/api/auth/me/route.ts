import { obterPrestadorDaSessao } from "@/lib/session";
import { jsonErro, jsonOk } from "@/lib/api";

export async function GET() {
  const prestador = await obterPrestadorDaSessao();
  if (!prestador) return jsonErro("Não autenticado", 401);
  return jsonOk({ prestador });
}
