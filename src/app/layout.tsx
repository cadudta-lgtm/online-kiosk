import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { Inter, Poppins } from "next/font/google";
import { Header } from "@/components/Header";
import { Logo } from "@/components/Logo";
import { Effects } from "@/components/Effects";
import { PreviewLinks } from "@/components/PreviewLinks";
import { Tracker } from "@/components/Tracker";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { I18nProvider } from "@/lib/i18n/client";
import { getI18n } from "@/lib/i18n/server";
import { localeInfo } from "@/lib/i18n/config";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Poppins({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: "Kiosk – Where the best deals meet",
  description: "Buy and sell directly with verified local sellers across New Zealand. Sort out the details in chat.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, messages, t } = await getI18n();
  const htmlProps = { lang: localeInfo(locale).htmlLang, className: `${sans.variable} ${display.variable}` };
  // Prévia do cliente (/preview/..., ver middleware.ts): só a loja, sem cabeçalho, rodapé nem estatísticas (o endereço contém o token).
  // Em /preview/.../kiosk aparece o Kiosk inteiro com os anúncios do cliente no meio, também sem estatísticas.
  const preview = (await headers()).get("x-kiosk-preview");
  if (preview === "1")
    return (
      <html {...htmlProps}>
        <body>
          <I18nProvider locale={locale} messages={messages}>
            <main className="container">{children}</main>
          </I18nProvider>
        </body>
      </html>
    );
  return (
    <html {...htmlProps}>
      <body>
       <I18nProvider locale={locale} messages={messages}>
        <Effects />
        {preview ? <PreviewLinks /> : <Suspense fallback={null}><Tracker /></Suspense>}
        <Header />
        <main className="container">{children}</main>
        <footer className="footer">
          <div className="footer-inner footer-inner-4">
            <div className="footer-brand">
              <Link href="/" aria-label={t("header.home")}><Logo /></Link>
              <p>{t("footer.tagline")}</p>
              <Link href="/sell" className="btn-accent">{t("footer.sellCta")}</Link>
            </div>
            <nav className="footer-col" aria-label={t("footer.marketplace")}>
              <strong>{t("footer.marketplace")}</strong>
              <Link href="/search">{t("footer.browse")}</Link>
              <Link href="/category/services">{t("footer.localServices")}</Link>
              <Link href="/sell">{t("footer.startSelling")}</Link>
              <Link href="/advertise">{t("footer.advertise")}</Link>
            </nav>
            <nav className="footer-col" aria-label={t("footer.trust")}>
              <strong>{t("footer.trust")}</strong>
              <Link href="/safety">{t("footer.safety")}</Link>
              <Link href="/seller-policy">{t("footer.sellerVerification")}</Link>
              <Link href="/verify">{t("footer.checkReceipt")}</Link>
              <Link href="/guidelines">{t("footer.guidelines")}</Link>
              <Link href="/prohibited-items">{t("footer.prohibited")}</Link>
              <Link href="/report">{t("footer.report")}</Link>
            </nav>
            <nav className="footer-col" aria-label={t("footer.legal")}>
              <strong>{t("footer.legal")}</strong>
              <Link href="/terms">{t("footer.terms")}</Link>
              <Link href="/privacy">{t("footer.privacy")}</Link>
              <Link href="/cookies">{t("footer.cookies")}</Link>
              <Link href="/advertising-policy">{t("footer.ads")}</Link>
              <Link href="/contact">{t("footer.contact")}</Link>
              <Link href="/legal">{t("footer.allPolicies")}</Link>
            </nav>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Kiosk · {t("footer.madeIn")}</span>
            <LanguageSwitcher variant="footer" />
            <span>{t("footer.notParty")}</span>
          </div>
        </footer>
       </I18nProvider>
      </body>
    </html>
  );
}
