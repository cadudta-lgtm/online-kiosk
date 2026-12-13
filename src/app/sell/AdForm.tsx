"use client";

import { useState } from "react";
import { createAd } from "@/lib/actions";
import { MAX_PHOTOS, MIN_PHOTOS } from "@/lib/categories";
import { ActionForm } from "@/components/ActionForm";

export function AdForm({ categories }: { categories: { id: string; name: string }[] }) {
  const [photos, setPhotos] = useState("");
  const count = photos.split("\n").filter((l) => /^https?:\/\//.test(l.trim())).length;
  return (
    <ActionForm action={createAd} submit="Publish listing" pendingLabel="Publishing…">
      <fieldset className="inline-group">
        <legend>What are you listing?</legend>
        <label className="inline"><input type="radio" name="kind" value="PRODUCT" defaultChecked /> Product</label>
        <label className="inline"><input type="radio" name="kind" value="SERVICE" /> Service (customers go to your store page)</label>
      </fieldset>
      <label>Title<input name="title" required maxLength={120} placeholder="e.g. 128 GB smartphone, like new" /></label>
      <div className="row">
        <label>Category
          <select name="categoryId" required>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </label>
        <label>Price (NZ$)<input name="price" required inputMode="decimal" placeholder="0.00" /></label>
      </div>
      <label>Condition
        <select name="condition"><option value="USED">Used</option><option value="NEW">New</option></select>
      </label>
      <label>Description (at least 30 characters)<textarea name="description" rows={6} required minLength={30} /></label>
      <label>
        Photos: one URL per line (at least {MIN_PHOTOS}, up to {MAX_PHOTOS})
        <textarea name="images" rows={6} value={photos} onChange={(e) => setPhotos(e.target.value)} />
        <small className={count >= MIN_PHOTOS ? "ok-text" : "muted"}>{count} of {MIN_PHOTOS} required photos</small>
      </label>
      <label>Town / city<input name="city" required placeholder="e.g. Auckland" /></label>
    </ActionForm>
  );
}
