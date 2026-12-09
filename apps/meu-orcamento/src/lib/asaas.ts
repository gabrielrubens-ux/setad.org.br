/**
 * Cliente Asaas com modo mock (sem chave) e sandbox/produção.
 * Documentação: https://docs.asaas.com
 */

export type CobrancaAsaas = {
  id: string;
  status: string;
  billingType: "PIX" | "BOLETO";
  value: number;
  dueDate: string;
  invoiceUrl?: string;
  bankSlipUrl?: string;
  pixCopiaECola?: string;
  encodedImage?: string;
  mock: boolean;
};

type CriarCobrancaInput = {
  valor: number;
  descricao: string;
  vencimento: string; // YYYY-MM-DD
  clienteNome: string;
  clienteEmail?: string | null;
  clienteCpfCnpj?: string | null;
  billingType: "PIX" | "BOLETO";
  externalReference: string;
};

function usarMock(): boolean {
  if (process.env.ASAAS_MOCK === "true") return true;
  return !process.env.ASAAS_API_KEY;
}

export async function criarCobrancaAsaas(
  input: CriarCobrancaInput
): Promise<CobrancaAsaas> {
  if (usarMock()) {
    const id = `mock_${input.externalReference}_${Date.now()}`;
    if (input.billingType === "PIX") {
      return {
        id,
        status: "PENDING",
        billingType: "PIX",
        value: input.valor,
        dueDate: input.vencimento,
        pixCopiaECola: `00020126580014BR.GOV.BCB.PIX0136${id}520400005303986540${input.valor.toFixed(2)}5802BR5925MEU ORCAMENTO MOCK6009SAO PAULO62070503***6304ABCD`,
        encodedImage: undefined,
        mock: true,
      };
    }
    return {
      id,
      status: "PENDING",
      billingType: "BOLETO",
      value: input.valor,
      dueDate: input.vencimento,
      invoiceUrl: `https://sandbox.asaas.com/i/${id}`,
      bankSlipUrl: `https://sandbox.asaas.com/b/${id}`,
      mock: true,
    };
  }

  const base = process.env.ASAAS_BASE_URL || "https://api-sandbox.asaas.com/v3";
  const key = process.env.ASAAS_API_KEY!;

  const customerRes = await fetch(`${base}/customers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      access_token: key,
    },
    body: JSON.stringify({
      name: input.clienteNome,
      email: input.clienteEmail || undefined,
      cpfCnpj: input.clienteCpfCnpj || undefined,
    }),
  });

  if (!customerRes.ok) {
    const txt = await customerRes.text();
    throw new Error(`Asaas cliente: ${customerRes.status} ${txt.slice(0, 200)}`);
  }

  const customer = (await customerRes.json()) as { id: string };

  const payRes = await fetch(`${base}/payments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      access_token: key,
    },
    body: JSON.stringify({
      customer: customer.id,
      billingType: input.billingType,
      value: input.valor,
      dueDate: input.vencimento,
      description: input.descricao.slice(0, 500),
      externalReference: input.externalReference,
    }),
  });

  if (!payRes.ok) {
    const txt = await payRes.text();
    throw new Error(`Asaas cobrança: ${payRes.status} ${txt.slice(0, 200)}`);
  }

  const pay = (await payRes.json()) as {
    id: string;
    status: string;
    invoiceUrl?: string;
    bankSlipUrl?: string;
  };

  let pixCopiaECola: string | undefined;
  let encodedImage: string | undefined;

  if (input.billingType === "PIX") {
    const qr = await fetch(`${base}/payments/${pay.id}/pixQrCode`, {
      headers: { access_token: key },
    });
    if (qr.ok) {
      const data = (await qr.json()) as {
        payload?: string;
        encodedImage?: string;
      };
      pixCopiaECola = data.payload;
      encodedImage = data.encodedImage;
    }
  }

  return {
    id: pay.id,
    status: pay.status,
    billingType: input.billingType,
    value: input.valor,
    dueDate: input.vencimento,
    invoiceUrl: pay.invoiceUrl,
    bankSlipUrl: pay.bankSlipUrl,
    pixCopiaECola,
    encodedImage,
    mock: false,
  };
}

export function mapearStatusAsaas(status: string): "pendente" | "pago" | "vencido" | "cancelado" {
  const s = status.toUpperCase();
  if (["RECEIVED", "CONFIRMED", "RECEIVED_IN_CASH"].includes(s)) return "pago";
  if (["OVERDUE"].includes(s)) return "vencido";
  if (["DELETED", "REFUNDED", "REFUND_REQUESTED"].includes(s)) return "cancelado";
  return "pendente";
}
