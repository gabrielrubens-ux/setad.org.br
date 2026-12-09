"use client";

import { useEffect, useId, useRef, useState } from "react";
import { formatarDocumento, type TipoDocumento } from "@/lib/documento";

export type ClienteSugestao = {
  id: string;
  nome: string;
  documento: string;
  tipoDocumento: string;
  email: string | null;
  telefone: string | null;
};

type Props = {
  nome: string;
  onNomeChange: (v: string) => void;
  onSelecionar: (c: ClienteSugestao) => void;
};

export function ClienteBusca({ nome, onNomeChange, onSelecionar }: Props) {
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [sugestoes, setSugestoes] = useState<ClienteSugestao[]>([]);
  const [aberto, setAberto] = useState(false);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    if (nome.trim().length < 3) {
      setSugestoes([]);
      setAberto(false);
      return;
    }

    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setCarregando(true);
      try {
        const res = await fetch(`/api/clientes?q=${encodeURIComponent(nome.trim())}`, {
          signal: ctrl.signal,
        });
        const data = await res.json();
        const lista = (data.clientes || []) as ClienteSugestao[];
        setSugestoes(lista);
        setAberto(lista.length > 0);
      } catch {
        if (!ctrl.signal.aborted) {
          setSugestoes([]);
          setAberto(false);
        }
      } finally {
        if (!ctrl.signal.aborted) setCarregando(false);
      }
    }, 280);

    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [nome]);

  useEffect(() => {
    function fora(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setAberto(false);
      }
    }
    document.addEventListener("mousedown", fora);
    return () => document.removeEventListener("mousedown", fora);
  }, []);

  function escolher(c: ClienteSugestao) {
    onSelecionar(c);
    onNomeChange(c.nome);
    setAberto(false);
  }

  return (
    <div ref={wrapRef} className="relative">
      <label className="block text-sm">
        Cliente
        <input
          required
          autoComplete="off"
          role="combobox"
          aria-expanded={aberto}
          aria-controls={listId}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          value={nome}
          placeholder="Digite 3+ letras para buscar"
          onChange={(e) => onNomeChange(e.target.value)}
          onFocus={() => sugestoes.length > 0 && setAberto(true)}
        />
      </label>
      {carregando && nome.trim().length >= 3 && (
        <p className="mt-1 text-xs text-slate-500">Buscando clientes…</p>
      )}
      {aberto && sugestoes.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-30 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
        >
          {sugestoes.map((c) => (
            <li key={c.id} role="option" aria-selected={false}>
              <button
                type="button"
                className="flex w-full flex-col items-start px-3 py-2 text-left text-sm hover:bg-teal-50"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => escolher(c)}
              >
                <span className="font-medium text-slate-900">{c.nome}</span>
                <span className="text-xs text-slate-600">
                  {c.tipoDocumento.toUpperCase()}:{" "}
                  {formatarDocumento(c.documento, c.tipoDocumento as TipoDocumento)}
                  {c.telefone ? ` · ${c.telefone}` : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}