export type TipoDocumento = "cpf" | "cnpj";

/** Remove tudo que não for dígito. */
export function apenasDigitos(doc: string): string {
  return doc.replace(/\D/g, "");
}

export function detectarTipoDocumento(digitos: string): TipoDocumento | null {
  if (digitos.length === 11) return "cpf";
  if (digitos.length === 14) return "cnpj";
  return null;
}

export function validarCpfCnpj(doc: string): { ok: boolean; digitos: string; tipo: TipoDocumento | null; erro?: string } {
  const digitos = apenasDigitos(doc);
  if (!digitos) {
    return { ok: false, digitos: "", tipo: null, erro: "Informe CPF ou CNPJ do cliente" };
  }
  const tipo = detectarTipoDocumento(digitos);
  if (!tipo) {
    return {
      ok: false,
      digitos,
      tipo: null,
      erro: "CPF deve ter 11 dígitos ou CNPJ 14 dígitos",
    };
  }
  return { ok: true, digitos, tipo };
}

export function formatarDocumento(digitos: string, tipo: TipoDocumento): string {
  if (tipo === "cpf" && digitos.length === 11) {
    return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
  }
  if (tipo === "cnpj" && digitos.length === 14) {
    return `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}.${digitos.slice(5, 8)}/${digitos.slice(8, 12)}-${digitos.slice(12)}`;
  }
  return digitos;
}