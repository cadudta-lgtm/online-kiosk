"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// A faixa de categorias só aparece na home, na busca e nas páginas de categoria.
export function CategoryBarGate({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "/";
  const show = path === "/" || path.startsWith("/search") || path.startsWith("/category/");
  return show ? <>{children}</> : null;
}
