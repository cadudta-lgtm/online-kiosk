"use client";
// Menu do celular: fecha quando a pessoa escolhe um lugar ou toca fora.
import { useEffect, useRef, type ReactNode } from "react";
import { List } from "@phosphor-icons/react";

export function TrailerMenu({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { const d = ref.current; if (d?.open && !(e.target as Element).closest("summary")) d.open = false; };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  return <details className="tk-more" ref={ref}><summary aria-label="Menu"><List size={26} weight="bold" /></summary><div>{children}</div></details>;
}
