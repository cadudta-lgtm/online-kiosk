import Link from "next/link";
import { db } from "@/lib/db";

/** Abas do admin: painel, verificações e logos/cartões (com o número de pendências). */
export async function AdminNav({ active }: { active: "dashboard" | "verifications" | "branding" | "reviews" }) {
  const [v, r] = await Promise.all([
    db.sellerVerification.count({ where: { status: "PENDING" } }),
    db.review.count({ where: { reports: { some: { status: "OPEN" } } } }),
  ]);
  const tab = (id: typeof active, href: string, label: string, n?: number) => (
    <Link href={href} className={`adm-tab${active === id ? " on" : ""}`} aria-current={active === id ? "page" : undefined}>
      {label}{n ? <span className="adm-badge">{n}</span> : null}
    </Link>
  );
  return (
    <nav className="adm-tabs" aria-label="Admin">
      {tab("dashboard", "/admin", "Dashboard")}
      {tab("verifications", "/admin/verifications", "Seller verifications", v)}
      {tab("branding", "/admin/branding", "Logos & cards")}
      {tab("reviews", "/admin/reviews", "Reported reviews", r)}
    </nav>
  );
}
