import { prisma } from "@/lib/db";
import { mapearStatusAsaas } from "@/lib/asaas";
import { jsonErro, jsonOk } from "@/lib/api";
import { tokensIguais } from "@/lib/crypto";
import { ipDoRequest, verificarRateLimit } from "@/lib/rate-limit";

/**
 * Webhook Asaas.
 * Configure o token em ASAAS_WEBHOOK_TOKEN e valide via header
 * `asaas-access-token` (ou query `token` em sandbox).
 */
export async function POST(req: Request) {
  const ip = ipDoRequest(req);
  const rl = await verificarRateLimit(`webhook-asaas:${ip}`, 120, 60 * 1000);
  if (!rl.ok) return jsonErro("Rate limit", 429);

  const esperado = process.env.ASAAS_WEBHOOK_TOKEN || "";
  const recebido =
    req.headers.get("asaas-access-token") ||
    new URL(req.url).searchParams.get("token") ||
    "";

  if (!esperado || !recebido || !tokensIguais(recebido, esperado)) {
    return jsonErro("Não autorizado", 401);
  }

  let payload: {
    event?: string;
    payment?: { id?: string; status?: string; externalReference?: string };
  };

  try {
    payload = await req.json();
  } catch {
    return jsonErro("JSON inválido", 400);
  }

  const payment = payload.payment;
  if (!payment?.id) {
    return jsonOk({ ok: true, ignorado: true });
  }

  const orcamento = await prisma.orcamento.findFirst({
    where: {
      OR: [
        { asaasCobrancaId: payment.id },
        payment.externalReference
          ? { id: payment.externalReference }
          : undefined,
      ].filter(Boolean) as { asaasCobrancaId?: string; id?: string }[],
    },
  });

  if (!orcamento) {
    return jsonOk({ ok: true, encontrado: false });
  }

  const pagStatus = mapearStatusAsaas(payment.status || "");
  await prisma.orcamento.update({
    where: { id: orcamento.id },
    data: {
      pagamentoStatus: pagStatus,
      status: pagStatus === "pago" ? "pago" : orcamento.status,
      pagoEm: pagStatus === "pago" ? new Date() : orcamento.pagoEm,
    },
  });

  return jsonOk({ ok: true });
}
