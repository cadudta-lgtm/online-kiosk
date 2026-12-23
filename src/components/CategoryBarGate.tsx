"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// A faixa de categorias só aparece na home, na busca e nas páginas de categoria.
export function CategoryBarGate({ children }: { children: ReactNode }) {
  // Na prévia do cliente (/preview/<token>/kiosk/...), vale o caminho depois de "kiosk".
  const path = (usePathname() ?? "/").replace(/^\/preview\/[^/]+\/kiosk/, "") || "/";
  const show = path === "/" || path.startsWith("/search") || path.startsWith("/category/");
  return show ? <>{children}</> : null;
}
