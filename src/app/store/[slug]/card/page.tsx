import "@/app/brand.css";
import "@/app/store/[slug]/storefront.css";
import { storefrontFor, THEME_FONT_URL } from "@/lib/storefronts";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { loadCard, siteUrl } from "@/lib/storeCard";
import { BizCard } from "@/components/BizCard";
import { SharePanel } from "./ShareCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await db.store.findUnique({ where: { slug }, select: { name: true, cardTagline: true, description: true } });
  if (!store) return { title: "Business card – Kiosk" };
  const base = await siteUrl();
  const title = `${store.name} – business card on Kiosk`;
  const description = store.cardTagline ?? store.description?.slice(0, 150) ?? "Chat with me on Kiosk, New Zealand's local marketplace.";
  // A imagem do "cartão botão" aparece como prévia quando o link é enviado no WhatsApp, Facebook, etc.
  const image = `${base}/store/${slug}/badge`;
  return { title, description, openGraph: { title, description, images: [{ url: image, width: 1200, height: 630 }] }, twitter: { card: "summary_large_image", images: [image] } };
}

/** Business card digital da loja + todas as formas de compartilhar (link, QR, botão para outros sites). */
export default async function StoreCard({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const card = await loadCard(slug);
  if (!card) notFound();
  const store = await db.store.findUnique({ where: { slug }, select: { userId: true, cardUrl: true } });
  const me = await currentUserId();
  const qr = await QRCode.toString(`${card.storeUrl}?src=qr`, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#17130e", light: "#0000" } });
  const base = await siteUrl();

  const seg = (await db.store.findUnique({ where: { slug: card.slug }, select: { segment: true } }))?.segment;
  const theme = storefrontFor(seg, card.slug).theme;
  return (
    <div className={`bizcard-page${theme !== "classic" ? ` sf-pt sf-pt-${theme}` : ""}`}>
      {THEME_FONT_URL[theme] && <link rel="stylesheet" href={THEME_FONT_URL[theme]} precedence="default" />}
      <p className="crumbs no-print"><Link href={`/store/${card.slug}`}>← Back to {card.name}</Link></p>
      <BizCard card={card} qrSvg={qr} />
      <div className="no-print stack">
        <SharePanel slug={card.slug} name={card.name} base={base} cardUrl={card.cardUrl} storeUrl={card.storeUrl} owner={me === store?.userId} />
        {store?.cardUrl && (
          <figure className="bizcard-own">
            <img src={store.cardUrl} alt={`${card.name} printed business card`} />
            <figcaption className="muted">Printed business card</figcaption>
          </figure>
        )}
      </div>
    </div>
  );
}
