import Link from "next/link";
import { LEGAL, LEGAL_UPDATED } from "@/lib/legal";

const LABELS: Record<keyof typeof LEGAL, string> = {
  entity: "Legal entity name",
  companyNumber: "Company number / NZBN",
  address: "Address for notices",
  email: "Contact email",
  privacyOfficer: "Privacy Officer",
};

/** Mostra o dado da empresa ou, se ainda não foi preenchido, um aviso [entre colchetes]. */
export function L({ k }: { k: keyof typeof LEGAL }) {
  const value = LEGAL[k];
  if (!value) return <mark className="legal-ph">[{LABELS[k]} – to be confirmed]</mark>;
  if (k === "email") return <a href={`mailto:${value}`}>{value}</a>;
  return <>{value}</>;
}

/** "Kiosk (operated by X)" */
export function Operator() {
  return <>Kiosk is operated by <L k="entity" /> (<L k="companyNumber" />), <L k="address" />, New Zealand</>;
}

export function LegalHeader({ title, intro }: { title: string; intro?: React.ReactNode }) {
  return (
    <header className="legal-head">
      <span className="kicker">Kiosk policies</span>
      <h1>{title}</h1>
      <p className="muted">Last updated: {LEGAL_UPDATED}</p>
      {intro ? <p className="legal-intro">{intro}</p> : null}
    </header>
  );
}

export function MailLink({ subject, body, children }: { subject: string; body?: string; children: React.ReactNode }) {
  if (!LEGAL.email) return <span>{children} (<L k="email" />)</span>;
  const q = `subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;
  return <a href={`mailto:${LEGAL.email}?${q}`}>{children}</a>;
}

export function Related({ links }: { links: { href: string; label: string }[] }) {
  return (
    <p className="legal-related">
      See also:{" "}
      {links.map((l, i) => (
        <span key={l.href}>{i > 0 ? " · " : ""}<Link href={l.href}>{l.label}</Link></span>
      ))}
    </p>
  );
}
