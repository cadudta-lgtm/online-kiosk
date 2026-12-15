// Idiomas do site. O inglês é o padrão; a escolha da pessoa fica num cookie (sem mudar as URLs).
export const LOCALES = [
  { code: "en", label: "English", htmlLang: "en-NZ", intl: "en-NZ" },
  { code: "mi", label: "Te Reo Māori", htmlLang: "mi", intl: "en-NZ" },
  { code: "zh", label: "中文（简体）", htmlLang: "zh-Hans", intl: "zh-CN" },
  { code: "hi", label: "हिन्दी", htmlLang: "hi", intl: "hi-IN" },
  { code: "es", label: "Español", htmlLang: "es", intl: "es" },
  { code: "pt", label: "Português", htmlLang: "pt-BR", intl: "pt-BR" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "kiosk_lang";

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && LOCALES.some((l) => l.code === v);
}

export function localeInfo(code: Locale) {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0];
}
