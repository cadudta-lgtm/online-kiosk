"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { LOCALES } from "@/lib/i18n/config";
import { setLanguage } from "@/lib/i18n/actions";
import { useI18n } from "@/lib/i18n/client";

/** Seletor de idioma (cabeçalho e rodapé). Guarda a escolha num cookie e recarrega a página. */
export function LanguageSwitcher({ variant = "header" }: { variant?: "header" | "footer" }) {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <label className={`lang-switch lang-${variant}`} data-pending={pending || undefined}>
      <Globe size={variant === "header" ? 19 : 16} strokeWidth={1.7} aria-hidden="true" />
      <span className="sr-only">{t("lang.choose")}</span>
      <select
        value={locale}
        aria-label={t("lang.choose")}
        disabled={pending}
        onChange={(e) => {
          const code = e.target.value;
          start(async () => {
            await setLanguage(code);
            router.refresh();
          });
        }}
      >
        {LOCALES.map((l) => (
          <option key={l.code} value={l.code} lang={l.htmlLang}>{l.label}</option>
        ))}
      </select>
    </label>
  );
}
