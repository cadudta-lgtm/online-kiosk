import Link from "next/link";
import { auth } from "@/lib/auth";
import { logout } from "@/lib/actions";
import { CategoryBar } from "./CategoryBar";

const icon = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export async function Header() {
  const session = await auth();
  return (
    <header>
      <div className="topbar">
        <Link href="/" className="logo">kiosk<span>.</span></Link>
        <form action="/busca" className="search" role="search">
          <input name="q" placeholder="Buscar qualquer coisa" aria-label="Buscar" />
          <button aria-label="Buscar">
            <svg {...icon} stroke="#1c1b1a" strokeWidth={2} aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          </button>
        </form>
        <nav className="nav">
          {session?.user ? (
            <>
              <Link href="/painel/loja">Minha loja</Link>
              <form action={logout}><button className="link">Sair</button></form>
            </>
          ) : (
            <>
              <Link href="/entrar">Cadastrar</Link>
              <Link href="/entrar">Entrar</Link>
            </>
          )}
          <span className="divider" aria-hidden="true" />
          <Link href="/mensagens" aria-label="Notificações" className="icon-link">
            <svg {...icon} aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>
          </Link>
          <Link href="/mensagens" aria-label="Mensagens" className="icon-link">
            <svg {...icon} width={26} height={26} aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" /></svg>
          </Link>
          <Link href="/anunciar" className="btn-sell">Vender</Link>
        </nav>
      </div>
      <CategoryBar />
    </header>
  );
}
