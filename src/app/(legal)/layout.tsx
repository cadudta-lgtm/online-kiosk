import Link from "next/link";
import { LEGAL_PAGES } from "@/lib/legal";
import "./legal.css";
import { localeInfo } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";

export default async function LegalLayout({ children }: { children: React.ReactNode }) {
  const { locale, t } = await getI18n();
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
      <article className="legal box" lang="en-NZ">
        {locale !== "en" && <p className="legal-lang-note" role="note" lang={localeInfo(locale).htmlLang}>{t("legal.englishOnly")}</p>}
        {children}
      </article>
    </div>
  );
}
