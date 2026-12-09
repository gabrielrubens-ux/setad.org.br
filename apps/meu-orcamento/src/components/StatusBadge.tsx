import { STATUS_LABELS } from "@/lib/validations";

const CORES: Record<string, string> = {
  rascunho: "bg-slate-100 text-slate-700",
  enviado: "bg-sky-100 text-sky-800",
  em_revisao: "bg-amber-100 text-amber-900",
  aprovado: "bg-emerald-100 text-emerald-800",
  assinado: "bg-teal-100 text-teal-900",
  cobrado: "bg-violet-100 text-violet-900",
  pago: "bg-green-200 text-green-900",
  cancelado: "bg-zinc-200 text-zinc-700",
  recusado: "bg-rose-100 text-rose-800",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ${CORES[status] || "bg-slate-100 text-slate-700"}`}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}
