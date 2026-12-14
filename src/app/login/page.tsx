import Link from "next/link";
import { devLoginEnabled } from "@/lib/auth";
import { loginDev, loginGoogle } from "@/lib/actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safeNext = next?.startsWith("/") ? next : "/";
  return (
    <div className="narrow">
      <div className="box stack">
        <h1>Log in to Kiosk</h1>
        <p className="muted">Buyers and sellers log in with Google. If it's your first time, your account is created straight away.</p>
        <form action={loginGoogle}>
          <input type="hidden" name="next" value={safeNext} />
          <button className="btn-google wide">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 12.2c0-.6 0-1.2-.2-1.7H12v3.3h4.5a4 4 0 0 1-1.7 2.6" /><path d="M12 20a8 8 0 1 1 5.3-14" /></svg>
            Continue with Google
          </button>
        </form>
        <small className="muted">To sell, you'll complete a quick identity check after logging in.</small>
        <small className="muted">By continuing you agree to the <Link href="/terms">Terms of use</Link> and confirm you have read the <Link href="/privacy">Privacy policy</Link>. You must be 16 or older.</small>
      </div>
      {devLoginEnabled && (
        <form action={loginDev} className="box form">
          <strong>Test login (development only)</strong>
          <input type="hidden" name="next" value={safeNext} />
          <label>Email<input name="email" type="email" required /></label>
          <button className="btn-dark">Log in without Google</button>
        </form>
      )}
    </div>
  );
}
