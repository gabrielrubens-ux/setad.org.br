import { AppNav } from "@/components/AppNav";

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <AppNav />
      <main className="mx-auto max-w-3xl px-4 py-5">{children}</main>
    </div>
  );
}
