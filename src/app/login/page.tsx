import Link from "next/link";
import { devLoginEnabled } from "@/lib/auth";
import { loginDev, loginGoogle } from "@/lib/actions";
import { getI18n } from "@/lib/i18n/server";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; blocked?: string; error?: string }> }) {
  const { next, blocked, error } = await searchParams;
  const { t } = await getI18n();
  const safeNext = next?.startsWith("/") ? next : "/";
  return (
    <div className="narrow">
      <div className="box stack">
        <h1>{t("login.title")}</h1>
        {(blocked || error === "AccessDenied") && <p className="error" role="alert">{t("login.blocked")}</p>}
        <p className="muted">{t("login.sub")}</p>
        <form action={loginGoogle}>
          <input type="hidden" name="next" value={safeNext} />
          <button className="btn-google wide">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 12.2c0-.6 0-1.2-.2-1.7H12v3.3h4.5a4 4 0 0 1-1.7 2.6" /><path d="M12 20a8 8 0 1 1 5.3-14" /></svg>
            {t("login.google")}
          </button>
        </form>
        <small className="muted">{t("login.sellNote")}</small>
        <small className="muted">{t("login.agree1")} <Link href="/terms">{t("footer.terms")}</Link> {t("login.agree2")} <Link href="/privacy">{t("footer.privacy")}</Link>. {t("login.agree3")}</small>
      </div>
      {devLoginEnabled && (
        <form action={loginDev} className="box form">
          <strong>{t("login.devTitle")}</strong>
          <input type="hidden" name="next" value={safeNext} />
          <label>{t("login.email")}<input name="email" type="email" required /></label>
          <button className="btn-dark">{t("login.devBtn")}</button>
        </form>
      )}
    </div>
  );
}
