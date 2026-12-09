import PDFDocument from "pdfkit";
import { STATUS_LABELS } from "./validations";
import { APP_NOME } from "./branding";

type OrcamentoPdf = {
  titulo: string;
  status: string;
  clienteNome: string;
  clienteEmail?: string | null;
  clienteTelefone?: string | null;
  diasTrabalhados: number;
  desconto: number;
  total: number;
  observacoes?: string | null;
  validadeEm?: Date | null;
  aprovadoEm?: Date | null;
  assinadoEm?: Date | null;
  assinaturaDataUrl?: string | null;
  prestador: {
    nome: string;
    email: string;
    telefone?: string | null;
    documento?: string | null;
  };
  secoes: {
    titulo: string;
    itens: {
      descricao: string;
      quantidade: number;
      unidade: string;
      valorUnitario: number;
    }[];
  }[];
};

function moeda(v: number): string {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function dataBr(d?: Date | null): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("pt-BR", { timeZone: "America/Fortaleza" });
}

export async function gerarPdfOrcamento(o: OrcamentoPdf): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    const chunks: Buffer[] = [];
    doc.on("data", (c) => chunks.push(c as Buffer));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fontSize(18).text(APP_NOME, { align: "left" });
    doc.moveDown(0.3);
    doc.fontSize(11).fillColor("#444").text(o.prestador.nome);
    if (o.prestador.documento) doc.text(`Documento: ${o.prestador.documento}`);
    if (o.prestador.telefone) doc.text(`Telefone: ${o.prestador.telefone}`);
    doc.text(`E-mail: ${o.prestador.email}`);
    doc.moveDown();

    doc.fillColor("#000").fontSize(16).text(o.titulo);
    doc.fontSize(10).fillColor("#555");
    doc.text(`Status: ${STATUS_LABELS[o.status] || o.status}`);
    doc.text(`Cliente: ${o.clienteNome}`);
    if (o.clienteEmail) doc.text(`E-mail do cliente: ${o.clienteEmail}`);
    if (o.clienteTelefone) doc.text(`Telefone do cliente: ${o.clienteTelefone}`);
    doc.text(`Validade: ${dataBr(o.validadeEm)}`);
    doc.text(`Dias trabalhados: ${o.diasTrabalhados}`);
    doc.moveDown();

    for (const secao of o.secoes) {
      doc.fillColor("#000").fontSize(12).text(secao.titulo, { underline: true });
      doc.moveDown(0.3);
      for (const item of secao.itens) {
        const sub = item.quantidade * item.valorUnitario;
        doc
          .fontSize(10)
          .fillColor("#222")
          .text(
            `${item.descricao} — ${item.quantidade} ${item.unidade} × ${moeda(item.valorUnitario)} = ${moeda(sub)}`
          );
      }
      doc.moveDown(0.6);
    }

    if (o.desconto > 0) {
      doc.fontSize(10).text(`Desconto: ${moeda(o.desconto)}`);
    }
    doc.fontSize(13).fillColor("#000").text(`Total: ${moeda(o.total)}`, { continued: false });
    doc.moveDown();

    if (o.observacoes) {
      doc.fontSize(10).fillColor("#444").text("Observações:");
      doc.text(o.observacoes);
      doc.moveDown();
    }

    if (o.aprovadoEm) doc.text(`Aprovado em: ${dataBr(o.aprovadoEm)}`);
    if (o.assinadoEm) doc.text(`Assinado em: ${dataBr(o.assinadoEm)}`);

    if (o.assinaturaDataUrl?.startsWith("data:image")) {
      try {
        const b64 = o.assinaturaDataUrl.split(",")[1];
        if (b64) {
          const img = Buffer.from(b64, "base64");
          doc.moveDown();
          doc.fontSize(10).fillColor("#000").text("Assinatura do cliente:");
          doc.image(img, { fit: [240, 100] });
        }
      } catch {
        doc.text("(Assinatura não pôde ser renderizada)");
      }
    }

    doc.end();
  });
}
