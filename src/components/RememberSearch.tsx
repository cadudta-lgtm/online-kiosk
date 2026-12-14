"use client";

import { useEffect } from "react";
import { rememberSearch } from "@/lib/recentSearches";

/** Guarda a busca no navegador, para aparecer em "Recent searches" no painel do comprador. */
export function RememberSearch({ q }: { q: string }) {
  useEffect(() => rememberSearch(q), [q]);
  return null;
}
