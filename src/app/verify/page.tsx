import { redirect } from "next/navigation";

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code } = await searchParams;
  if (code) redirect(`/receipt/${encodeURIComponent(code.trim().toUpperCase())}`);
  return (
    <div className="narrow">
      <h1>Verificar recibo</h1>
      <p className="muted">Digite o código antifraude (ex.: KSK-7Q4M-28XD) para conferir se um recibo é verdadeiro.</p>
      <form className="box form">
        <label>Código<input name="code" required placeholder="KSK-XXXX-XXXX" /></label>
        <button className="btn-accent">Verificar</button>
      </form>
    </div>
  );
}
