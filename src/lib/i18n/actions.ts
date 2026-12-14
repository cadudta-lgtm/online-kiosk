"use server";
import { cookies } from "next/headers";
import { isLocale, LOCALE_COOKIE } from "./config";

export async function setLanguage(code: string) {
  if (!isLocale(code)) return;
  (await cookies()).set(LOCALE_COOKIE, code, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}
