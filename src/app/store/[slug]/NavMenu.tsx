"use client";
// Menu de três linhas do celular e do tablet. Fecha ao escolher, ao tocar fora e com Esc.
import Link from "next/link";
import { useEffect, useRef } from "react";
import { List } from "@phosphor-icons/react/dist/ssr";

export function NavMenu({ label, links, current }: { label: string; links: [string, string][]; current?: string }) {
  const box = useRef<HTMLDetailsElement>(null);
  const close = () => { if (box.current) box.current.open = false; };
  useEffect(() => {
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) close(); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("pointerdown", out);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", esc); };
  }, []);
  return (
    <details ref={box} className="br-burger">
      <summary aria-label={label}><List size={24} weight="bold" /></summary>
      <nav aria-label={label}>
        {links.map(([to, text]) => <Link key={to} href={to} onClick={close} aria-current={to === current ? "page" : undefined}>{text}</Link>)}
      </nav>
    </details>
  );
}
