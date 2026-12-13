import Link from "next/link";
import { auth } from "@/lib/auth";
import { logout } from "@/lib/actions";
import { CategoryBar } from "./CategoryBar";
import { Logo } from "./Logo";

const icon = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export async function Header() {
  const session = await auth();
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
              <form action={logout}><button className="link">Log out</button></form>
            </>
          ) : (
            <>
              <Link href="/login">Sign up</Link>
              <Link href="/login">Log in</Link>
            </>
          )}
          <span className="divider" aria-hidden="true" />
          <Link href="/messages" aria-label="Notifications" className="icon-link">
            <svg {...icon} aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>
          </Link>
          <Link href="/messages" aria-label="Messages" className="icon-link">
            <svg {...icon} width={26} height={26} aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" /></svg>
          </Link>
          <Link href="/sell" className="btn-sell">Sell</Link>
        </nav>
      </div>
      <CategoryBar />
    </header>
  );
}
