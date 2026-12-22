"use client";

import { saveStoreDraft } from "@/lib/storeDraftActions";
import { MAX_PHOTOS, MIN_PHOTOS, STORE_PALETTE } from "@/lib/categories";
import { ActionForm } from "@/components/ActionForm";
import { PhotoUploader } from "@/components/PhotoUpload";
import type { DraftService } from "@/lib/storeDrafts";

type Draft = {
  id: string; ownerEmail: string; contactName: string | null; name: string; description: string | null; segment: string | null; city: string | null;
  color: string; darkText: boolean; logoUrl: string | null; website: string | null; instagram: string | null; facebook: string | null; whatsapp: string | null;
  tiktok: string | null; youtube: string | null; linkedin: string | null; cardPhone: string | null; cardEmail: string | null; cardTagline: string | null;
};

const LINKS = [
  ["website", "Official website"], ["instagram", "Instagram"], ["facebook", "Facebook"], ["whatsapp", "WhatsApp (wa.me link)"],
  ["tiktok", "TikTok"], ["youtube", "YouTube"], ["linkedin", "LinkedIn"],
] as const;

/** Formulário do admin para montar a loja de uma empresa (rascunho invisível até o dono aceitar). */
export function StoreDraftForm({ draft, services = [], segments, categories, maxServices, servicesCategoryId }: {
  draft?: Draft; services?: DraftService[]; segments: { slug: string; name: string }[]; categories: { id: string; name: string }[]; maxServices: number; servicesCategoryId?: string;
}) {
  const action = saveStoreDraft.bind(null, draft?.id ?? null);
  const inPalette = !draft || (STORE_PALETTE as readonly string[]).includes(draft.color);
  return (
    <ActionForm action={action} submit={draft ? "Save draft" : "Create draft"} pendingLabel="Saving…">
      <h2>Owner</h2>
      <p className="muted small">Only someone who signs in with Google using this exact email (confirmed by Google) can accept this store.</p>
      <div className="row">
        <label>Owner&rsquo;s email<input type="email" name="ownerEmail" defaultValue={draft?.ownerEmail} required placeholder="owner@business.co.nz" /></label>
        <label>Contact name (for the email)<input name="contactName" defaultValue={draft?.contactName ?? ""} placeholder="e.g. Sarah" /></label>
      </div>

      <h2>Store page</h2>
      <div className="row">
        <label>Business name<input name="name" defaultValue={draft?.name} required maxLength={60} /></label>
        <label>Town / city<input name="city" defaultValue={draft?.city ?? ""} placeholder="e.g. Auckland" /></label>
      </div>
      <label>About the business<textarea name="description" rows={4} defaultValue={draft?.description ?? ""} maxLength={1000} placeholder="Use the text the business sent you, not copied from their website." /></label>
      <label>Main category
        <select name="segment" defaultValue={draft?.segment ?? ""}><option value="">None</option>{segments.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
      </label>
      <PhotoUploader name="logo" min={0} max={1} initial={draft?.logoUrl ? [draft.logoUrl] : []} label="Logo (optional, 1 image the business sent you)" hint="Square images look best." />
      <fieldset className="palette">
        <legend>Page colour</legend>
        <div className="swatches">
          {STORE_PALETTE.map((hex) => (
            <label key={hex} className="swatch" style={{ background: hex }} title={hex}>
              <input type="radio" name="palette" value={hex} defaultChecked={(draft?.color ?? STORE_PALETTE[0]) === hex} aria-label={`Colour ${hex}`} />
            </label>
          ))}
        </div>
        <div className="custom-color">
          <label className="inline"><input type="radio" name="palette" value="custom" defaultChecked={!inPalette} /> …or the exact colour of their logo:</label>
          <input type="color" name="customColor" defaultValue={draft?.color ?? "#0F3B47"} aria-label="Logo colour" />
        </div>
        <label className="inline"><input type="checkbox" name="darkText" defaultChecked={draft?.darkText} /> Dark text (for light colours)</label>
      </fieldset>

      <h2>Links and business card</h2>
      <div className="row wrap">
        {LINKS.map(([k, label]) => <label key={k}>{label}<input name={k} defaultValue={draft?.[k] ?? ""} /></label>)}
      </div>
      <div className="row">
        <label>Card phone<input name="cardPhone" defaultValue={draft?.cardPhone ?? ""} /></label>
        <label>Card email<input name="cardEmail" defaultValue={draft?.cardEmail ?? ""} /></label>
        <label>Card tagline<input name="cardTagline" defaultValue={draft?.cardTagline ?? ""} maxLength={80} /></label>
      </div>

      <h2>Products and services (optional)</h2>
      <p className="muted small">Each item becomes a listing when the owner accepts. It stays hidden until they pass seller verification. Leave the title empty to skip a slot. Each needs at least {MIN_PHOTOS} photos.</p>
      {Array.from({ length: maxServices }, (_, i) => {
        const s = services[i];
        const n = i + 1;
        const slot = (
          <fieldset className="box stack draft-service">
            <legend>Item {n}</legend>
            <div className="row">
              <label>Type
                <select name={`s${n}_kind`} defaultValue={s?.kind ?? "SERVICE"}><option value="SERVICE">Service</option><option value="PRODUCT">Product</option></select>
              </label>
              <label>Title<input name={`s${n}_title`} defaultValue={s?.title} maxLength={120} placeholder="e.g. Full house clean (3 bedrooms)" /></label>
              <label>Price (NZ$)<input name={`s${n}_price`} defaultValue={s?.price} inputMode="decimal" placeholder="0 = ask for a quote" /></label>
              <label>Category
                <select name={`s${n}_category`} defaultValue={s?.categoryId ?? servicesCategoryId}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              </label>
            </div>
            <label>Description<textarea name={`s${n}_description`} rows={3} defaultValue={s?.description} /></label>
            <small className="muted">Is it a class? Add a line like <b>Times: Mon, Wed 6pm-7pm; Sat 10am-11am</b> and it goes into the weekly timetable (Martial arts &amp; fitness classes pages).</small>
            <PhotoUploader name={`s${n}_photos`} min={0} max={MAX_PHOTOS} initial={s?.photos ?? []} label={`Photos (at least ${MIN_PHOTOS} if you add this item)`} hint="Use photos the business sent you and is happy to publish." />
          </fieldset>
        );
        // Mostra os serviços preenchidos e um vazio; os outros ficam recolhidos.
        return i <= services.length ? <div key={n}>{slot}</div> : <details key={n} className="draft-more"><summary>+ Add item {n}</summary>{slot}</details>;
      })}
    </ActionForm>
  );
}
