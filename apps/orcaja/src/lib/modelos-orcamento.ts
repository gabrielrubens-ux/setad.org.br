import type { OrcamentoFormData } from "@/components/OrcamentoForm";

export type ModeloId =
  | "eletricista"
  | "pintor"
  | "oficina"
  | "marcenaria"
  | "servicos_gerais";

export type ModeloOrcamento = {
  id: ModeloId;
  rotulo: string;
  descricao: string;
  emoji: string;
  inicial: Partial<OrcamentoFormData>;
};

export const MODELOS_ORCAMENTO: ModeloOrcamento[] = [
  {
    id: "eletricista",
    rotulo: "Eletricista",
    descricao: "Instalações, reparos e materiais",
    emoji: "⚡",
    inicial: {
      titulo: "Orçamento — serviços elétricos",
      secoes: [
        {
          titulo: "Mão de obra",
          itens: [
            { descricao: "Visita técnica e diagnóstico", quantidade: 1, unidade: "visita", valorUnitario: 120 },
            { descricao: "Instalação / reparo", quantidade: 1, unidade: "hora", valorUnitario: 95 },
          ],
        },
        {
          titulo: "Materiais",
          itens: [{ descricao: "Materiais elétricos (estimativa)", quantidade: 1, unidade: "un", valorUnitario: 0 }],
        },
      ],
    },
  },
  {
    id: "pintor",
    rotulo: "Pintor",
    descricao: "Preparação, pintura e acabamento",
    emoji: "🎨",
    inicial: {
      titulo: "Orçamento — pintura",
      secoes: [
        {
          titulo: "Serviços",
          itens: [
            { descricao: "Preparação de superfície", quantidade: 1, unidade: "m²", valorUnitario: 12 },
            { descricao: "Pintura (2 demãos)", quantidade: 1, unidade: "m²", valorUnitario: 18 },
          ],
        },
        {
          titulo: "Materiais",
          itens: [{ descricao: "Tinta e insumos", quantidade: 1, unidade: "un", valorUnitario: 0 }],
        },
      ],
    },
  },
  {
    id: "oficina",
    rotulo: "Oficina mecânica",
    descricao: "Peças e mão de obra",
    emoji: "🔧",
    inicial: {
      titulo: "Orçamento — oficina",
      secoes: [
        {
          titulo: "Diagnóstico e mão de obra",
          itens: [
            { descricao: "Diagnóstico", quantidade: 1, unidade: "un", valorUnitario: 80 },
            { descricao: "Serviço mecânico", quantidade: 1, unidade: "hora", valorUnitario: 110 },
          ],
        },
        {
          titulo: "Peças",
          itens: [{ descricao: "Peças (conforme necessidade)", quantidade: 1, unidade: "un", valorUnitario: 0 }],
        },
      ],
    },
  },
  {
    id: "marcenaria",
    rotulo: "Marcenaria",
    descricao: "Móveis sob medida e instalação",
    emoji: "🪚",
    inicial: {
      titulo: "Orçamento — marcenaria",
      secoes: [
        {
          titulo: "Projeto e produção",
          itens: [
            { descricao: "Projeto e medição", quantidade: 1, unidade: "un", valorUnitario: 350 },
            { descricao: "Móvel sob medida", quantidade: 1, unidade: "un", valorUnitario: 0 },
          ],
        },
        {
          titulo: "Instalação",
          itens: [{ descricao: "Montagem e instalação", quantidade: 1, unidade: "dia", valorUnitario: 280 }],
        },
      ],
    },
  },
  {
    id: "servicos_gerais",
    rotulo: "Serviços gerais",
    descricao: "Modelo em branco flexível",
    emoji: "📋",
    inicial: {
      titulo: "Orçamento de serviços",
      secoes: [
        {
          titulo: "Serviços",
          itens: [{ descricao: "Serviço", quantidade: 1, unidade: "un", valorUnitario: 0 }],
        },
      ],
    },
  },
];

export function modeloPorId(id: string | null | undefined): ModeloOrcamento | undefined {
  return MODELOS_ORCAMENTO.find((m) => m.id === id);
}