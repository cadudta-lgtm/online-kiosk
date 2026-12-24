"use client";

import { startTransition, useActionState, useState } from "react";
import { updateCardDetails } from "@/lib/branding";
import { CARD_THEMES, type CardTheme } from "@/lib/cardThemes";
import type { CardData } from "@/lib/storeCard";
import { BizCard } from "@/components/BizCard";

/** Editor do business card com prévia ao vivo: estilo, frase, telefone e e-mail. */
export function CardEditor({ card, phone, email, qrSvg }: { card: CardData; phone: string; email: string; qrSvg: string }) {
  const [theme, setTheme] = useState<CardTheme>(card.theme);
  const [tagline, setTagline] = useState(card.tagline ?? "");
  const [p, setP] = useState(phone);
  const [e, setE] = useState(email);
  const [state, dispatch, pending] = useActionState(updateCardDetails, undefined);

  // Contatos da prévia: telefone e e-mail vêm do formulário; site e Instagram, da loja.
  const others = card.contacts.filter((c) => c.label !== "Phone" && c.label !== "Email");
  const contacts = [
    ...(p.trim() ? [{ label: "Phone", value: p.trim(), href: "#" }] : []),
    ...(e.trim() ? [{ label: "Email", value: e.trim(), href: "#" }] : []),
    ...others,
  ];
  const live: CardData = { ...card, theme, tagline: tagline.trim() || null, contacts };

  return (
    <div className="card-editor">
      <div className="card-editor-preview"><BizCard card={live} qrSvg={qrSvg} preview /></div>
      <form
        className="form"
        onSubmit={(ev) => {
          ev.preventDefault();
          const fd = new FormData();
          fd.set("cardTheme", theme); fd.set("cardTagline", tagline); fd.set("cardPhone", p); fd.set("cardEmail", e);
          startTransition(() => dispatch(fd));
        }}
      >
        <fieldset className="theme-row">
          <legend>Card style</legend>
          {CARD_THEMES.map((t) => (
            <button key={t.id} type="button" aria-pressed={theme === t.id} onClick={() => setTheme(t.id)} style={{ "--store": card.color, "--store-fg": card.fg } as React.CSSProperties}>
              <span className={`theme-swatch theme-swatch--${t.id}`} aria-hidden="true" />{t.label}
            </button>
          ))}
        </fieldset>
        <label>Tagline<input value={tagline} maxLength={60} onChange={(ev) => setTagline(ev.target.value)} placeholder="e.g. Wedding & portrait photographer" /></label>
        <div className="row">
          <label>Phone shown on the card<input value={p} onChange={(ev) => setP(ev.target.value)} placeholder="021 123 4567" /></label>
          <label>Email shown on the card<input type="email" value={e} onChange={(ev) => setE(ev.target.value)} placeholder="hello@mystore.co.nz" /></label>
        </div>
        <small className="muted">Leave phone and email empty to keep them private: buyers can always chat with you on Kiosk.</small>
        {state?.error && <p className="error" role="alert">{state.error}</p>}
        {state?.ok && <p className="ok" role="status">{state.ok}</p>}
        <button className="btn-accent" disabled={pending}>{pending ? "Saving…" : "Save my card"}</button>
      </form>
    </div>
  );
}
