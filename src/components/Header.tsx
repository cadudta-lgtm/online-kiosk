import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "@/lib/actions";
import { CategoryBar } from "./CategoryBar";
import { Logo } from "./Logo";

const icon = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export async function Header() {
  const session = await auth();
  const me = session?.user?.id;
  // Mensagens não lidas (de outra pessoa, em conversas minhas) e novos pedidos de conversa.
  const unread = me
    ? await db.message.count({ where: { readAt: null, senderId: { not: me }, conversation: { OR: [{ buyerId: me }, { sellerId: me }] } } })
    : 0;
  const count = (n: number) => (n > 0 ? <span className="count">{n > 99 ? "99+" : n}</span> : null);
  return (
    <header>
      <div className="awning" aria-hidden="true" />
      <div className="topbar">
        <Link href="/" aria-label="Kiosk home"><Logo /></Link>
        <form action="/search" className="search" role="search">
          <input name="q" placeholder="Find it near you: bikes, sofas, photographers…" aria-label="Search" />
          <button aria-label="Search">
            <svg {...icon} width={20} height={20} strokeWidth={2.2} aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          </button>
        </form>
        <nav className="nav">
          {session?.user ? (
            <>
              <Link href="/store/settings">My store</Link>
              <Link href="/invite">Invite</Link>
              <form action={logout}><button className="link">Log out</button></form>
            </>
          ) : (
            <>
              <Link href="/login">Sign up</Link>
              <Link href="/login">Log in</Link>
            </>
          )}
          <span className="divider" aria-hidden="true" />
          <Link href="/saved" aria-label="Saved listings" className="icon-link">
            <svg {...icon} aria-hidden="true"><path d="M12 20s-7.5-4.6-9.3-9.2C1.4 7.4 3.6 4 7 4c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.4 0 5.6 3.4 4.3 6.8C19.5 15.4 12 20 12 20z" /></svg>
          </Link>
          <Link href="/messages" aria-label={unread ? `Notifications: ${unread} new` : "Notifications"} className="icon-link">
            <svg {...icon} aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>
            {count(unread)}
          </Link>
          <Link href="/messages" aria-label={unread ? `Messages: ${unread} unread` : "Messages"} className="icon-link">
            <svg {...icon} width={26} height={26} aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" /></svg>
            {count(unread)}
          </Link>
          <Link href="/sell" className="btn-sell">Sell</Link>
        </nav>
      </div>
      <CategoryBar />
    </header>
  );
}
