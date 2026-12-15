"use client";

import { createAd, updateAd } from "@/lib/actions";
import { MAX_PHOTOS, MIN_PHOTOS } from "@/lib/categories";
import { ActionForm } from "@/components/ActionForm";
import { PhotoUploader } from "@/components/PhotoUpload";

type Existing = { id: string; kind: string; title: string; categoryId: string; priceCents: number; condition: string; description: string; images: string[]; city: string };

// canSellServices: só contas profissionais (com página de loja) anunciam serviços; pessoa física anuncia produtos.
export function AdForm({ categories, ad, canSellServices = false }: { categories: { id: string; name: string }[]; ad?: Existing; canSellServices?: boolean }) {
  const action = ad ? updateAd.bind(null, ad.id) : createAd;
  return (
    <ActionForm action={action} submit={ad ? "Save changes" : "Publish listing"} pendingLabel={ad ? "Saving…" : "Publishing…"}>
      <fieldset className="inline-group">
        <legend>What are you listing?</legend>
        <label className="inline"><input type="radio" name="kind" value="PRODUCT" defaultChecked={!ad || ad.kind === "PRODUCT"} /> Product</label>
        {canSellServices || ad?.kind === "SERVICE" ? (
          <label className="inline"><input type="radio" name="kind" value="SERVICE" defaultChecked={ad?.kind === "SERVICE"} /> Service (customers go to your store page)</label>
        ) : (
          <small className="muted">Offering a service or running a business? <a href="/store/open">Open a business store</a> first.</small>
        )}
      </fieldset>
      <label>Title<input name="title" defaultValue={ad?.title} required maxLength={120} placeholder="e.g. 128 GB smartphone, like new" /></label>
      <div className="row">
        <label>Category
          <select name="categoryId" defaultValue={ad?.categoryId} required>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </label>
        <label>Price (NZ$)<input name="price" defaultValue={ad ? (ad.priceCents / 100).toFixed(2) : undefined} required inputMode="decimal" placeholder="0.00" /></label>
      </div>
      <label>Condition
        <select name="condition" defaultValue={ad?.condition ?? "USED"}><option value="USED">Used</option><option value="NEW">New</option></select>
      </label>
      <label>Description (at least 30 characters)<textarea name="description" defaultValue={ad?.description} rows={6} required minLength={30} /></label>
      <PhotoUploader name="images" min={MIN_PHOTOS} max={MAX_PHOTOS} initial={ad?.images} />
      <label>Town / city<input name="city" defaultValue={ad?.city} required placeholder="e.g. Auckland" /></label>
    </ActionForm>
  );
}
