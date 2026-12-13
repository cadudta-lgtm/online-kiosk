import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { submitVerification } from "@/lib/actions";
import { CATEGORIES } from "@/lib/categories";
import { ActionForm } from "@/components/ActionForm";

export const dynamic = "force-dynamic";

export default async function VerificationPage() {
  const userId = await currentUserId();
  if (!userId) redirect("/entrar?next=/vender/verificacao");
  const v = await db.sellerVerification.findUnique({ where: { userId } });

  if (v?.status === "APPROVED")
    return (
      <div className="narrow box stack">
        <h1>Você é um vendedor verificado ✓</h1>
        <p className="muted">Seu selo aparece nos anúncios e na sua loja.</p>
        <div className="row"><Link href="/anunciar" className="btn-accent">Criar anúncio</Link><Link href="/painel/loja" className="btn-dark">Personalizar minha loja</Link></div>
      </div>
    );
  if (v?.status === "PENDING")
    return <div className="narrow box"><h1>Cadastro em análise</h1><p className="muted">Recebemos seus dados. A análise leva até 1 dia útil.</p></div>;

  return (
    <div className="narrow">
      <h1>Quero vender: verificação de identidade</h1>
      <p className="muted">Todo vendedor passa por esta checagem antes de anunciar. É o que gera o selo “Vendedor verificado” e passa segurança ao cliente. Seu endereço e documentos nunca aparecem no site.</p>
      {v?.status === "REJECTED" && <p className="error">Seu cadastro anterior não foi aprovado{v.notes ? `: ${v.notes}` : ""}. Corrija e envie de novo.</p>}
      <ActionForm action={submitVerification} submit="Enviar para análise" pendingLabel="Enviando…">
        <label>Nome completo<input name="fullName" required /></label>
        <div className="row">
          <label>CPF ou CNPJ<input name="document" required inputMode="numeric" /></label>
          <label>Celular<input name="phone" required inputMode="tel" placeholder="(11) 90000-0000" /></label>
        </div>
        <div className="row">
          <label>Data de nascimento<input name="birthDate" type="date" required /></label>
          <label>Segmento principal
            <select name="segment" defaultValue=""><option value="">Escolha</option>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
          </label>
        </div>
        <label>Endereço completo<input name="address" required placeholder="Rua, número, bairro, cidade, CEP" /></label>
        {/* TODO: trocar por upload real (Supabase Storage, bucket privado). */}
        <label>Documento com foto (frente) – link da imagem<input name="docFrontUrl" type="url" required /></label>
        <label>Documento com foto (verso) – link da imagem<input name="docBackUrl" type="url" required /></label>
        <label>Selfie segurando o documento – link da imagem<input name="selfieUrl" type="url" required /></label>
        <label>Nome da sua loja / marca<input name="storeName" required /></label>
      </ActionForm>
    </div>
  );
}
