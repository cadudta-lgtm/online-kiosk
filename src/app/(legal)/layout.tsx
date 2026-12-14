import Link from "next/link";
import { LEGAL_PAGES } from "@/lib/legal";
import "./legal.css";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  const groups = ["Legal", "Trust & safety"] as const;
  return (
    <div className="legal-wrap">
      <aside className="legal-nav" aria-label="Kiosk policies">
        <Link href="/legal" className="legal-nav-home">All policies</Link>
        {groups.map((g) => (
          <nav key={g}>
            <strong>{g}</strong>
            {LEGAL_PAGES.filter((p) => p.group === g).map((p) => (
              <Link key={p.href} href={p.href}>{p.title}</Link>
            ))}
          </nav>
        ))}
      </aside>
      <article className="legal box">{children}</article>
    </div>
  );
}
