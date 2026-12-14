import Link from "next/link";
import { Bell, ChevronDown, Heart, Menu, MessageCircle, Search, ShieldCheck, Tag, User, Zap } from "lucide-react";
import { auth, isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "@/lib/actions";
import { CATEGORIES } from "@/lib/categories";
import { CategoryBar } from "./CategoryBar";
import { CategoryBarGate } from "./CategoryBarGate";
import { Logo } from "./Logo";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/#deals", label: "Deals" },
  { href: "/category/services", label: "Services" },
  { href: "/sell", label: "Sell" },
  { href: "/advertise", label: "Advertise" },
];

const ic = { size: 21, strokeWidth: 1.7, "aria-hidden": true } as const;

export async function Header() {
  const session = await auth();
  const me = session?.user?.id;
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
        <span><Tag size={14} aria-hidden="true" /> Free to list and chat</span>
        <span><ShieldCheck size={14} aria-hidden="true" /> ID-verified sellers</span>
        <span><Zap size={14} aria-hidden="true" /> New flash deals every day</span>
      </div>

      {/* Barra principal: logo | menu central | ícones */}
      <div className="mainbar">
        <Link href="/" aria-label="Kiosk home" className="mainbar-logo"><Logo /></Link>

        <nav className="mainnav" aria-label="Main">
          {NAV.slice(0, 1).map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
          <details className="dropdown">
            <summary>Categories <ChevronDown size={15} aria-hidden="true" /></summary>
            <div className="dropdown-panel cat-panel">
              {CATEGORIES.map((c) => <Link key={c.slug} href={`/category/${c.slug}`}>{c.name}</Link>)}
              <Link href="/search" className="dropdown-all">View all listings →</Link>
            </div>
          </details>
          {NAV.slice(1).map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
        </nav>

        <div className="mainbar-icons">
          <details className="dropdown search-drop">
            <summary aria-label="Search" className="icon-btn"><Search {...ic} /></summary>
            <form action="/search" className="dropdown-panel search-panel" role="search">
              <input name="q" placeholder="Find it near you: bikes, sofas, photographers…" aria-label="Search" autoFocus />
              <button className="btn-accent">Search</button>
            </form>
          </details>
          <Link href="/saved" aria-label="Saved listings" className="icon-btn"><Heart {...ic} /></Link>
          <Link href="/messages" aria-label={unread ? `Messages: ${unread} unread` : "Messages"} className="icon-btn">
            <MessageCircle {...ic} />{count(unread)}
          </Link>
          <Link href="/messages" aria-label={unread ? `Notifications: ${unread} new` : "Notifications"} className="icon-btn hide-sm">
            <Bell {...ic} />{count(unread)}
          </Link>
          {session?.user ? (
            <details className="dropdown account-drop">
              <summary aria-label="My account" className="icon-btn"><User {...ic} /></summary>
              <div className="dropdown-panel account-panel">
                <Link href="/store/settings">My store</Link>
                <Link href="/messages">Messages</Link>
                <Link href="/saved">Saved</Link>
                <Link href="/invite">Invite friends</Link>
                {admin && <Link href="/admin/verifications">Admin: seller approvals</Link>}
                {admin && <Link href="/admin/branding">Admin: logos &amp; cards</Link>}
                <form action={logout}><button className="link">Log out</button></form>
              </div>
            </details>
          ) : (
            <Link href="/login" aria-label="Log in or sign up" className="icon-btn"><User {...ic} /></Link>
          )}
          <Link href="/sell" className="btn-sell">Sell</Link>
          <details className="dropdown menu-drop">
            <summary aria-label="Menu" className="icon-btn"><Menu {...ic} /></summary>
            <div className="dropdown-panel account-panel">
              {NAV.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
              <Link href="/search">All categories</Link>
            </div>
          </details>
        </div>
      </div>
      <CategoryBarGate><CategoryBar /></CategoryBarGate>
    </header>
  );
}
