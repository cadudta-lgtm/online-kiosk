"use client";

import Link from "next/link";
import { useState } from "react";
import { track } from "@/components/Tracker";

function CopyBox({ label, value, help }: { label: string; value: string; help?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="copybox">
      <div className="row-between"><strong>{label}</strong>
        <button type="button" className="btn-line" onClick={async () => { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <textarea readOnly rows={value.length > 90 ? 3 : 1} value={value} onFocus={(e) => e.currentTarget.select()} aria-label={label} />
      {help && <small className="muted">{help}</small>}
    </div>
  );
}

/** Compartilhar o cartão: link, WhatsApp, Facebook, e-mail, QR code e o "cartão botão" para outros sites. */
export function SharePanel({ slug, name, base, cardUrl, storeUrl, owner }: { slug: string; name: string; base: string; cardUrl: string; storeUrl: string; owner: boolean }) {
  const [copied, setCopied] = useState(false);
  const text = `${name} on Kiosk: ${cardUrl}`;
  const badge = `${base}/store/${slug}/badge`;
  const iframe = `<iframe src="${base}/embed/${slug}" width="360" height="132" style="border:0;max-width:100%" title="${name.replace(/"/g, "&quot;")} on Kiosk" loading="lazy"></iframe>`;
  const imgLink = `<a href="${storeUrl}?src=card" target="_blank" rel="noopener"><img src="${badge}" alt="${name.replace(/"/g, "&quot;")} on Kiosk" width="300" height="158"></a>`;

  return (
    <div className="share-panel">
      <div className="bizcard-actions">
        <button
          type="button"
          className="btn-accent"
          onClick={async () => {
            track("share_card", { ref: slug });
            if (navigator.share) { try { await navigator.share({ title: `${name} on Kiosk`, url: cardUrl }); return; } catch { /* cancelado */ } }
            await navigator.clipboard.writeText(cardUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
          }}
        >
          {copied ? "Link copied!" : "Share my card"}
        </button>
        <a className="btn-line" onClick={() => track("share_card", { ref: slug, source: "whatsapp" })} href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a className="btn-line" onClick={() => track("share_card", { ref: slug, source: "facebook" })} href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(cardUrl)}`} target="_blank" rel="noopener noreferrer">Facebook</a>
        <a className="btn-line" onClick={() => track("share_card", { ref: slug, source: "email" })} href={`mailto:?subject=${encodeURIComponent(`${name} on Kiosk`)}&body=${encodeURIComponent(text)}`}>Email</a>
        <button type="button" className="btn-line" onClick={() => window.print()}>Print or PDF</button>
      </div>

      {owner && (
        <details className="box share-more" open>
          <summary><strong>QR code and card button for other places</strong></summary>
          <div className="share-grid">
            <div className="share-qr">
              <img src={`/store/${slug}/qr?format=svg`} alt="QR code to your store" width={160} height={160} />
              <div className="row">
                <a className="btn-dark" href={`/store/${slug}/qr?format=png&download=1`}>Download QR (PNG)</a>
                <a className="btn-line" href={`/store/${slug}/qr?format=svg&download=1`}>SVG (for print)</a>
              </div>
              <small className="muted">Put it on flyers, your shop counter, van or price tags. Scanning it opens your Kiosk store.</small>
            </div>
            <div className="share-badge">
              <a href={storeUrl} target="_blank" rel="noopener noreferrer"><img src={`/store/${slug}/badge`} alt="Your card button" /></a>
              <a className="btn-line" href={`/store/${slug}/badge?download=1`}>Download card image</a>
              <small className="muted">The card button: whoever taps it goes straight to your store. Great for WhatsApp status, Instagram stories and email signatures.</small>
            </div>
          </div>
          <CopyBox label="Card button for your website" value={iframe} help="Paste it into your website (Wix, WordPress, Squarespace: use an “Embed HTML” block)." />
          <CopyBox label="Card button for email signatures" value={imgLink} help="Works in Gmail and Outlook signatures and any page that accepts HTML." />
          <CopyBox label="Direct link to your card" value={cardUrl} />
          <p className="muted">Want to change the style or details? <Link href="/store/branding">Edit logo &amp; business card</Link></p>
        </details>
      )}
    </div>
  );
}
