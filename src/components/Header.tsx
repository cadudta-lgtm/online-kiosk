import Link from "next/link";
import { Bell, ChevronDown, Heart, Menu, MessageCircle, Search, ShieldCheck, Tag, User, Zap } from "lucide-react";
import { auth, currentUserId, isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "@/lib/actions";
import { CATEGORIES } from "@/lib/categories";
import { CategoryBar } from "./CategoryBar";
import { CategoryBarGate } from "./CategoryBarGate";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { getI18n } from "@/lib/i18n/server";
import { catLabel, type MessageKey } from "@/lib/i18n/translate";

const NAV: { href: string; label: MessageKey }[] = [
  { href: "/", label: "nav.home" },
  { href: "/vehicles", label: "cat.vehicles" },
  { href: "/#deals", label: "nav.deals" },
  { href: "/category/services", label: "nav.services" },
  { href: "/sell", label: "nav.sell" },
  { href: "/advertise", label: "nav.advertise" },
];

const ic = { size: 21, strokeWidth: 1.7, "aria-hidden": true } as const;

export async function Header() {
  const me = await currentUserId(); // null também para conta bloqueada
  const session = me ? await auth() : null;
  const { t } = await getI18n();
  const admin = me ? await isAdmin() : false;
  // Mensagens não lidas (de outra pessoa, em conversas minhas).
  const unread = me
    ? await db.message.count({ where: { readAt: null, senderId: { not: me }, conversation: { OR: [{ buyerId: me }, { sellerId: me }] } } })
    : 0;
  const count = (n: number) => (n > 0 ? <span className="count">{n > 99 ? "99+" : n}</span> : null);

  return (
    <header>
      {/* Faixa fina de avisos */}
      <div className="announce">
        <span><Tag size={14} aria-hidden="true" /> {t("header.announce.free")}</span>
        <span><ShieldCheck size={14} aria-hidden="true" /> {t("header.announce.verified")}</span>
        <span><Zap size={14} aria-hidden="true" /> {t("header.announce.flash")}</span>
      </div>

      {/* Barra principal: logo | menu central | ícones */}
      <div className="mainbar">
        <Link href="/" aria-label={t("header.home")} className="mainbar-logo"><Logo /></Link>

        <nav className="mainnav" aria-label={t("header.mainNav")}>
          {NAV.slice(0, 1).map((n) => <Link key={n.href} href={n.href}>{t(n.label)}</Link>)}
          <details className="dropdown">
            <summary>{t("nav.categories")} <ChevronDown size={15} aria-hidden="true" /></summary>
            <div className="dropdown-panel cat-panel">
              {CATEGORIES.map((c) => <Link key={c.slug} href={c.slug === "vehicles" ? "/vehicles" : `/category/${c.slug}`}>{catLabel(t, c.slug, c.name)}</Link>)}
              <Link href="/search" className="dropdown-all">{t("nav.viewAllListings")}</Link>
            </div>
          </details>
          {NAV.slice(1).map((n) => <Link key={n.href} href={n.href}>{t(n.label)}</Link>)}
        </nav>

        <div className="mainbar-icons">
          <details className="dropdown search-drop">
            <summary aria-label={t("header.search")} className="icon-btn"><Search {...ic} /></summary>
            <form action="/search" className="dropdown-panel search-panel" role="search">
              <input name="q" placeholder={t("header.searchPlaceholder")} aria-label={t("header.search")} autoFocus />
              <button className="btn-accent">{t("header.search")}</button>
            </form>
          </details>
          <Link href="/saved" aria-label={t("header.saved")} className="icon-btn"><Heart {...ic} /></Link>
          <Link href="/messages" aria-label={unread ? t("header.messagesUnread", { n: unread }) : t("header.messages")} className="icon-btn">
            <MessageCircle {...ic} />{count(unread)}
          </Link>
          <Link href="/messages" aria-label={unread ? t("header.notificationsNew", { n: unread }) : t("header.notifications")} className="icon-btn hide-sm">
            <Bell {...ic} />{count(unread)}
          </Link>
          {session?.user ? (
            <details className="dropdown account-drop">
              <summary aria-label={t("header.account")} className="icon-btn"><User {...ic} /></summary>
              <div className="dropdown-panel account-panel">
                <Link href="/buying">{t("account.buyer")}</Link>
                <Link href="/dashboard">{t("account.dashboard")}</Link>
                <Link href="/seller-tips">{t("account.tips")}</Link>
                <Link href="/store/settings">{t("account.store")}</Link>
                <Link href="/messages">{t("account.messages")}</Link>
                <Link href="/saved">{t("account.saved")}</Link>
                <Link href="/invite">{t("account.invite")}</Link>
                {admin && (
                  <>
                    <span className="account-sep">Admin</span>
                    <Link href="/admin">Admin dashboard</Link>
                    <Link href="/admin/verifications">Seller verifications</Link>
                    <Link href="/admin/branding">Logos &amp; cards</Link>
                    <Link href="/admin/reviews">Reported reviews</Link>
                  </>
                )}
                <form action={logout}><button className="link">{t("account.logout")}</button></form>
              </div>
            </details>
          ) : (
            <Link href="/login" aria-label={t("header.login")} className="icon-btn"><User {...ic} /></Link>
          )}
          <LanguageSwitcher />
          <Link href="/sell" className="btn-sell">{t("nav.sell")}</Link>
          <details className="dropdown menu-drop">
            <summary aria-label={t("nav.menu")} className="icon-btn"><Menu {...ic} /></summary>
            <div className="dropdown-panel account-panel">
              {NAV.map((n) => <Link key={n.href} href={n.href}>{t(n.label)}</Link>)}
              <Link href="/search">{t("nav.allCategories")}</Link>
            </div>
          </details>
        </div>
      </div>
      <CategoryBarGate><CategoryBar /></CategoryBarGate>
    </header>
  );
}
