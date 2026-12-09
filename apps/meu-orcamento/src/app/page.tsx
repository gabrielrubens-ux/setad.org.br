import { redirect } from "next/navigation";
import { obterPrestadorDaSessao } from "@/lib/session";

export default async function Home() {
  const p = await obterPrestadorDaSessao();
  redirect(p ? "/orcamentos" : "/login");
}
