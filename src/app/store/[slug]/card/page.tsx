import "@/app/brand.css";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { externalUrl } from "@/lib/format";
import { CATEGORIES } from "@/lib/categories";
import { ShareCard } from "./ShareCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await db.store.findUnique({ where: { slug }, select: { name: true } });
  return { title: store ? `${store.name} – business card on Kiosk` : "Business card – Kiosk" };
}

/** Endereço público do site, para o link e o QR code. */
async function siteUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** "https://instagram.com/loja/" ou "loja" → "@loja". */
function igHandle(v: string) {
  const h = v.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "").split(/[/?#]/)[0];
  return h ? `@${h}` : "Instagram";
}

/** Business card digital da loja: logo, nome, contato, cupom e QR code para a loja. */
export default async function StoreCard({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await db.store.findUnique({ where: { slug }, include: { user: { select: { city: true, verification: { select: { status: true } } } } } });
  if (!store) notFound();
  const me = await currentUserId();
  const base = await siteUrl();
  const storeUrl = `${base}/store/${store.slug}`;
  const cardUrl = `${storeUrl}/card`;
  const qr = await QRCode.toString(storeUrl, { type: "svg", margin: 0, color: { dark: "#17130e", light: "#0000" } });
  const fg = store.darkText ? "#1c1b1a" : "#ffffff";
  const segment = CATEGORIES.find((c) => c.slug === store.segment)?.name;
  const verified = store.user.verification?.status === "APPROVED";
  const contacts = [
    store.cardPhone && { label: "Phone", value: store.cardPhone, href: `tel:${store.cardPhone.replace(/[^\d+]/g, "")}` },
    store.cardEmail && { label: "Email", value: store.cardEmail, href: `mailto:${store.cardEmail}` },
    store.website && { label: "Web", value: store.website.replace(/^https?:\/\//, "").replace(/\/$/, ""), href: externalUrl(store.website)! },
    store.instagram && { label: "Instagram", value: igHandle(store.instagram), href: externalUrl(store.instagram)! },
  ].filter(Boolean) as { label: string; value: string; href: string }[];

  return (
    <div className="bizcard-page">
      <p className="crumbs no-print"><Link href={`/store/${store.slug}`}>← Back to {store.name}</Link></p>
      <article className="bizcard" style={{ "--store": store.color, "--store-fg": fg } as React.CSSProperties}>
        <div className="bizcard-front">
          <div className="bizcard-logo">{store.logoUrl ? <img src={store.logoUrl} alt={`${store.name} logo`} /> : store.name.slice(0, 2).toUpperCase()}</div>
          <div className="bizcard-name">
            <h1>{store.name}</h1>
            <span>{verified && "✓ Verified seller · "}{segment ?? "Local store"}{store.user.city ? ` · ${store.user.city}` : ""}</span>
          </div>
        </div>
        <div className="bizcard-back">
          <dl>
            {contacts.map((c) => (
              <div key={c.label}><dt>{c.label}</dt><dd><a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{c.value}</a></dd></div>
            ))}
            <div><dt>Kiosk</dt><dd><a href={storeUrl}>Chat with me on Kiosk</a></dd></div>
          </dl>
          {store.couponCode && (
            <div className="bizcard-coupon">
              <small>{store.couponText || "Show this code for a discount"}</small>
              <b>{store.couponCode}</b>
            </div>
          )}
          <div className="bizcard-qr" aria-label="QR code to my Kiosk store" dangerouslySetInnerHTML={{ __html: qr }} />
        </div>
      </article>
      <div className="no-print stack">
        <ShareCard url={cardUrl} title={`${store.name} on Kiosk`} />
        {me === store.userId && <p className="muted">Want to change your logo or contact details? <Link href="/store/branding">Edit logo &amp; business card</Link></p>}
        {store.cardUrl && (
          <figure className="bizcard-own">
            <img src={store.cardUrl} alt={`${store.name} printed business card`} />
            <figcaption className="muted">Printed business card</figcaption>
          </figure>
        )}
      </div>
    </div>
  );
}
