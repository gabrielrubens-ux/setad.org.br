import { redirect } from "next/navigation";
import { obterPrestadorDaSessao } from "@/lib/session";
import { LandingOrcaJa } from "@/components/LandingOrcaJa";

export default async function Home() {
  const p = await obterPrestadorDaSessao();
  if (p) redirect("/orcamentos");
  return <LandingOrcaJa />;
}