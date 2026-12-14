import type { CardData } from "@/lib/storeCard";

/**
 * Business card digital. O lado da marca é um "botão": tocar nele leva direto para a loja.
 * Componente puro (sem hooks): usado na página do cartão e na prévia ao vivo do editor.
 */
export function BizCard({ card, qrSvg, preview = false }: { card: CardData; qrSvg?: string; preview?: boolean }) {
  const Front = preview ? "div" : "a";
  return (
    <article className={`bizcard bizcard--${card.theme}`} style={{ "--store": card.color, "--store-fg": card.fg } as React.CSSProperties}>
      <Front className="bizcard-front" {...(preview ? {} : { href: `${card.storeUrl}?src=card`, "aria-label": `Visit ${card.name} on Kiosk` })}>
        <div className="bizcard-logo">{card.logoUrl ? <img src={card.logoUrl} alt={`${card.name} logo`} /> : card.name.slice(0, 2).toUpperCase()}</div>
        <div className="bizcard-name">
          <h1>{card.name}</h1>
          {card.tagline && <p className="bizcard-tagline">{card.tagline}</p>}
          <span>{card.verified && "✓ Verified seller · "}{card.subtitle}</span>
        </div>
        <span className="bizcard-visit">Tap to visit my store →</span>
      </Front>
      <div className="bizcard-back">
        <dl>
          {card.contacts.map((c) => (
            <div key={c.label}><dt>{c.label}</dt><dd><a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{c.value}</a></dd></div>
          ))}
          <div><dt>Kiosk</dt><dd><a href={`${card.storeUrl}?src=card`}>Chat with me on Kiosk</a></dd></div>
        </dl>
        {card.couponCode && (
          <div className="bizcard-coupon">
            <small>{card.couponText || "Show this code for a discount"}</small>
            <b>{card.couponCode}</b>
          </div>
        )}
        {qrSvg && <div className="bizcard-qr" aria-label="QR code to my Kiosk store" dangerouslySetInnerHTML={{ __html: qrSvg }} />}
      </div>
    </article>
  );
}
