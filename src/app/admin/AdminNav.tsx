import Link from "next/link";
import { db } from "@/lib/db";

/** Abas do admin: painel, verificações, segurança do chat, avaliações, logos/cartões e lojas prontas (com o número de pendências). */
export async function AdminNav({ active }: { active: "dashboard" | "verifications" | "safety" | "reviews" | "branding" | "stores" }) {
  const [v, reports, alerts, reviews] = await Promise.all([
    db.sellerVerification.count({ where: { status: "PENDING" } }),
    db.chatReport.count({ where: { status: "OPEN" } }),
    db.safetyAlert.count({ where: { status: "OPEN" } }),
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
      {tab("safety", "/admin/safety", "Chat safety", reports + alerts)}
      {tab("reviews", "/admin/reviews", "Reported reviews", reviews)}
      {tab("branding", "/admin/branding", "Logos & cards")}
      {tab("stores", "/admin/stores", "Business stores")}
    </nav>
  );
}
