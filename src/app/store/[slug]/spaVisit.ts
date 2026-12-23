"use client";
// A visita que a pessoa está montando. Fica guardada na aba, para seguir de uma página da loja para a outra.
import { useMemo, useSyncExternalStore } from "react";

export type Pick = { id: string; opt: number };
const KEY = "spa-visit:", listeners = new Set<() => void>(), memory: Record<string, string> = {};
const read = (shop: string) => { try { return sessionStorage.getItem(KEY + shop) ?? memory[shop] ?? "[]"; } catch { return memory[shop] ?? "[]"; } };
const write = (shop: string, list: Pick[]) => {
  memory[shop] = JSON.stringify(list);
  try { sessionStorage.setItem(KEY + shop, memory[shop]); } catch { /* sem armazenamento: fica só na memória */ }
  listeners.forEach((f) => f());
};
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

export function useVisit(shop: string) {
  const raw = useSyncExternalStore(subscribe, () => read(shop), () => "[]");
  const picks = useMemo(() => JSON.parse(raw) as Pick[], [raw]);
  return {
    picks,
    has: (id: string, opt?: number) => picks.some((p) => p.id === id && (opt === undefined || p.opt === opt)),
    /** Escolhe a opção; de novo na mesma, tira; em outra do mesmo tratamento, troca. */
    toggle: (id: string, opt = 0) => write(shop, picks.some((p) => p.id === id && p.opt === opt) ? picks.filter((p) => p.id !== id) : picks.some((p) => p.id === id) ? picks.map((p) => (p.id === id ? { id, opt } : p)) : [...picks, { id, opt }]),
    add: (ids: string[]) => write(shop, [...picks, ...ids.filter((id) => !picks.some((p) => p.id === id)).map((id) => ({ id, opt: 0 }))]),
    remove: (ids: string[]) => write(shop, picks.filter((p) => !ids.includes(p.id))),
  };
}
