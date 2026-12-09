"use client";

import Link from "next/link";
import { APP_NOME } from "@/lib/branding";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { href: "/orcamentos", label: "Orçamentos" },
  { href: "/clientes", label: "Clientes" },
  { href: "/servicos", label: "Serviços" },
  { href: "/perfil", label: "Perfil" },
];

export function AppNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function sair() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 border-b border-teal-900/10 bg-[#0b3d3a]/95 text-teal-50 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/orcamentos" className="font-semibold tracking-tight">
          {APP_NOME}
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-md px-2 py-1 ${
                pathname.startsWith(l.href)
                  ? "bg-white/15 text-white"
                  : "text-teal-100/80 hover:bg-white/10"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={sair}
            className="ml-1 rounded-md px-2 py-1 text-teal-100/70 hover:bg-white/10"
          >
            Sair
          </button>
        </nav>
      </div>
    </header>
  );
}
