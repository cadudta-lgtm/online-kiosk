import { redirect } from "next/navigation";

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code } = await searchParams;
  if (code) redirect(`/receipt/${encodeURIComponent(code.trim().toUpperCase())}`);
  return (
    <div className="narrow">
      <h1>Verify a receipt</h1>
      <p className="muted">Enter the anti-fraud code (e.g. KSK-7Q4M-28XD) to check whether a receipt is genuine.</p>
      <form className="box form">
        <label>Code<input name="code" required placeholder="KSK-XXXX-XXXX" /></label>
        <button className="btn-accent">Verify</button>
      </form>
    </div>
  );
}
