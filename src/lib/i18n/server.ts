import { cache } from "react";
import { cookies } from "next/headers";
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, localeInfo, type Locale } from "./config";
import { makeT, messagesFor } from "./translate";

export const getLocale = cache(async (): Promise<Locale> => {
  const v = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : DEFAULT_LOCALE;
});

/** Para páginas e componentes do servidor: const { t } = await getI18n(); */
export const getI18n = cache(async () => {
  const locale = await getLocale();
  const messages = messagesFor(locale);
  const info = localeInfo(locale);
  return {
    locale,
    messages,
    t: makeT(messages),
    /** Datas no formato do idioma escolhido. */
    date: (d: Date) => d.toLocaleDateString(info.intl),
  };
});
