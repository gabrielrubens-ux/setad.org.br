import { redirect } from "next/navigation";
import { obterPrestadorDaSessao } from "@/lib/session";
import { LandingFazerOrcamento } from "@/components/LandingFazerOrcamento";

export default async function Home() {
  const p = await obterPrestadorDaSessao();
  if (p) redirect("/orcamentos");
  return <LandingFazerOrcamento />;
}