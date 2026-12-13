"use client";

import { useState } from "react";
import { createAd } from "@/lib/actions";
import { MAX_PHOTOS, MIN_PHOTOS } from "@/lib/categories";
import { ActionForm } from "@/components/ActionForm";

export function AdForm({ categories }: { categories: { id: string; name: string }[] }) {
  const [photos, setPhotos] = useState("");
  const count = photos.split("\n").filter((l) => /^https?:\/\//.test(l.trim())).length;
  return (
    <ActionForm action={createAd} submit="Publicar anúncio" pendingLabel="Publicando…">
      <fieldset className="inline-group">
        <legend>O que você está anunciando?</legend>
        <label className="inline"><input type="radio" name="kind" value="PRODUCT" defaultChecked /> Produto</label>
        <label className="inline"><input type="radio" name="kind" value="SERVICE" /> Serviço (o cliente vai para a sua loja)</label>
      </fieldset>
      <label>Título<input name="title" required maxLength={120} placeholder="Ex.: Smartphone 128 GB, seminovo" /></label>
      <div className="row">
        <label>Categoria
          <select name="categoryId" required>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </label>
        <label>Preço (R$)<input name="price" required inputMode="decimal" placeholder="0,00" /></label>
      </div>
      <label>Condição
        <select name="condition"><option value="USED">Usado</option><option value="NEW">Novo</option></select>
      </label>
      <label>Descrição (mínimo 30 caracteres)<textarea name="description" rows={6} required minLength={30} /></label>
      <label>
        Fotos: uma URL por linha (mínimo {MIN_PHOTOS}, até {MAX_PHOTOS})
        <textarea name="images" rows={6} value={photos} onChange={(e) => setPhotos(e.target.value)} />
        <small className={count >= MIN_PHOTOS ? "ok-text" : "muted"}>{count} de {MIN_PHOTOS} fotos obrigatórias</small>
      </label>
      <label>Cidade<input name="city" required placeholder="Ex.: São Paulo, SP" /></label>
    </ActionForm>
  );
}
