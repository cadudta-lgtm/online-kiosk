import type { Locale } from "./config";
import { en, type MessageKey } from "./messages/en";
import { mi } from "./messages/mi";
import { zh } from "./messages/zh";
import { hi } from "./messages/hi";
import { es } from "./messages/es";
import { pt } from "./messages/pt";

export type { MessageKey };
export type Messages = Record<MessageKey, string>;
export type Vars = Record<string, string | number>;

// Cada idioma pode deixar frases de fora: nesse caso aparece o texto em inglês.
const PARTIAL: Record<Locale, Partial<Messages>> = { en, mi, zh, hi, es, pt };

export function messagesFor(locale: Locale): Messages {
  return { ...en, ...PARTIAL[locale] };
}

/** Troca {nome} pelo valor. */
export function format(text: string, vars?: Vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export function makeT(messages: Messages) {
  return (key: MessageKey, vars?: Vars) => format(messages[key] ?? key, vars);
}
export type T = ReturnType<typeof makeT>;

/** Nome traduzido da categoria (cai no nome do banco se a categoria for nova e ainda sem tradução). */
export function catLabel(t: T, slug: string, fallback?: string) {
  const key = `cat.${slug}`;
  return key in en ? t(key as MessageKey) : (fallback ?? slug);
}
