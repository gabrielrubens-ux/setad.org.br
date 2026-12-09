/** Monta link wa.me para enviar texto (ex.: link do orçamento). */
export function montarLinkWhatsApp(telefone: string | null | undefined, mensagem: string): string | null {
  if (!telefone) return null;
  const digitos = telefone.replace(/\D/g, "");
  if (digitos.length < 10) return null;
  const numero = digitos.startsWith("55") ? digitos : `55${digitos}`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}

export function mensagemOrcamentoCliente(params: {
  nomePrestador: string;
  tituloOrcamento: string;
  url: string;
  total?: number;
}): string {
  const total =
    params.total != null
      ? `\nValor: ${params.total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}`
      : "";
  return `Olá! ${params.nomePrestador} enviou um orçamento: *${params.tituloOrcamento}*.${total}\n\nRevise, aprove e assine aqui:\n${params.url}`;
}