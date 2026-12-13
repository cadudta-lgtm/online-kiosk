import { devLoginEnabled } from "@/lib/auth";
import { loginDev, loginGoogle } from "@/lib/actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safeNext = next?.startsWith("/") ? next : "/";
  return (
    <div className="narrow">
      <div className="box stack">
        <h1>Entrar no Kiosk</h1>
        <p className="muted">Compradores e vendedores entram com a conta Google. Se for o primeiro acesso, a conta é criada na hora.</p>
        <form action={loginGoogle}>
          <input type="hidden" name="next" value={safeNext} />
          <button className="btn-google wide">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 12.2c0-.6 0-1.2-.2-1.7H12v3.3h4.5a4 4 0 0 1-1.7 2.6" /><path d="M12 20a8 8 0 1 1 5.3-14" /></svg>
            Continuar com Google
          </button>
        </form>
        <small className="muted">Para vender, depois do login você passa pela verificação de identidade.</small>
      </div>
      {devLoginEnabled && (
        <form action={loginDev} className="box form">
          <strong>Login de teste (só em desenvolvimento)</strong>
          <input type="hidden" name="next" value={safeNext} />
          <label>E-mail<input name="email" type="email" required /></label>
          <button className="btn-dark">Entrar sem Google</button>
        </form>
      )}
    </div>
  );
}
