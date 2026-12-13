import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { updateStore } from "@/lib/actions";
import { CATEGORIES, STORE_PALETTE } from "@/lib/categories";
import { ActionForm } from "@/components/ActionForm";

export const dynamic = "force-dynamic";

const SOCIALS = [
  ["website", "Site oficial"], ["instagram", "Instagram"], ["facebook", "Facebook"], ["whatsapp", "WhatsApp (link wa.me)"],
  ["tiktok", "TikTok"], ["youtube", "YouTube"], ["linkedin", "LinkedIn"],
] as const;

export default async function StoreSettings() {
  const userId = await currentUserId();
  if (!userId) redirect("/entrar?next=/painel/loja");
  const store = await db.store.findUnique({ where: { userId } });
  if (!store) redirect("/vender/verificacao");
  const inPalette = (STORE_PALETTE as readonly string[]).includes(store.color);

  return (
    <div className="narrow">
      <div className="row-between">
        <h1>Personalizar minha loja</h1>
        <Link href={`/loja/${store.slug}`}>Ver minha loja →</Link>
      </div>
      <ActionForm action={updateStore} submit="Salvar alterações">
        <label>Nome da loja<input name="name" defaultValue={store.name} required /></label>
        <label>Sobre você / sua empresa<textarea name="description" rows={4} defaultValue={store.description ?? ""} /></label>
        <div className="row">
          <label>Logo (link da imagem)<input name="logoUrl" type="url" defaultValue={store.logoUrl ?? ""} /></label>
          <label>Segmento
            <select name="segment" defaultValue={store.segment ?? ""}><option value="">Nenhum</option>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
          </label>
        </div>
        <fieldset className="palette">
          <legend>Cor da página: escolha uma das 30 cores…</legend>
          <div className="swatches">
            {STORE_PALETTE.map((hex) => (
              <label key={hex} className="swatch" style={{ background: hex }} title={hex}>
                <input type="radio" name="palette" value={hex} defaultChecked={store.color === hex} aria-label={`Cor ${hex}`} />
              </label>
            ))}
          </div>
          <div className="custom-color">
            <label className="inline"><input type="radio" name="palette" value="custom" defaultChecked={!inPalette} /> …ou use a cor exata do seu logo:</label>
            <input type="color" name="customColor" defaultValue={store.color} aria-label="Cor do logo" />
          </div>
          <label className="inline"><input type="checkbox" name="darkText" defaultChecked={store.darkText} /> Usar texto escuro (para cores claras)</label>
        </fieldset>
        <strong>Redes sociais e site</strong>
        {SOCIALS.map(([name, label]) => (
          <label key={name}>{label}<input name={name} defaultValue={store[name] ?? ""} placeholder="https://…" /></label>
        ))}
      </ActionForm>
    </div>
  );
}
