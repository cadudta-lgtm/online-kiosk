"use client";
import { createContext, useContext, useMemo } from "react";
import type { Locale } from "./config";
import { localeInfo } from "./config";
import { makeT, type Messages } from "./translate";

const Ctx = createContext<{ locale: Locale; messages: Messages } | null>(null);

export function I18nProvider({ locale, messages, children }: { locale: Locale; messages: Messages; children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, messages }), [locale, messages]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Para componentes do navegador: const { t } = useI18n(); */
export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n fora do I18nProvider");
  return { locale: v.locale, t: makeT(v.messages), intl: localeInfo(v.locale).intl };
}
