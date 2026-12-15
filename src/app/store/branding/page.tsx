import "@/app/brand.css";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { removeBrandImage, withdrawBrandAsset } from "@/lib/branding";
import QRCode from "qrcode";
import { loadCard } from "@/lib/storeCard";
import { CardEditor } from "./CardEditor";
import { LogoTabs, Uploader } from "./BrandStudio";

export const dynamic = "force-dynamic";
export const metadata = { title: "Logo & business card – Kiosk" };

type Asset = { id: string; status: string; notes: string | null; createdAt: Date };

/** Mostra o que está no ar, o que está esperando aprovação e o último motivo de recusa. */
function Status({ live, pending, rejected, what, kind }: { live: string | null; pending?: Asset; rejected?: Asset; what: string; kind: "LOGO" | "CARD" }) {
  return (
    <div className="brand-status">
      <div className={`brand-thumb ${kind === "CARD" ? "brand-thumb-card" : ""}`}>
        {live ? <img src={live} alt={`Your ${what}`} /> : <span className="muted">No {what} yet</span>}
        <small>Live on your store</small>
      </div>
      {pending && (
        <div className={`brand-thumb ${kind === "CARD" ? "brand-thumb-card" : ""} is-pending`}>
          <img src={`/logo/${pending.id}`} alt={`Your new ${what}, waiting for approval`} />
          <small>Waiting for approval</small>
          <form action={withdrawBrandAsset.bind(null, pending.id)}><button className="btn-text">Cancel</button></form>
        </div>
      )}
      <div className="stack">
        {pending && <p className="pill-note">⏳ We&apos;re checking your new {what}. It usually takes less than a day.</p>}
        {rejected && !pending && <p className="error">Our team removed your last {what}{rejected.notes ? `: ${rejected.notes}` : "."} Please use another one.</p>}
        {live && <form action={removeBrandImage.bind(null, kind)}><button className="btn-text">Remove {what} from my store</button></form>}
      </div>
    </div>
  );
}

export default async function BrandingPage() {
  const userId = await currentUserId();
  if (!userId) redirect("/login?next=/store/branding");
  const store = await db.store.findUnique({ where: { userId } });
  if (!store) redirect("/seller/verify");
  const assets = await db.brandAsset.findMany({
    where: { storeId: store.id },
    select: { id: true, kind: true, status: true, notes: true, createdAt: true },
    take: 20,
    orderBy: { createdAt: "desc" },
  });
  const card = (await loadCard(store.slug))!;
  const qr = await QRCode.toString(card.storeUrl, { type: "svg", margin: 0, color: { dark: "#17130e", light: "#0000" } });
  // O mais recente de cada tipo: se foi tirado do ar pelo admin, avisamos o vendedor.
  const find = (kind: string, status: string) => {
    const latest = assets.find((a) => a.kind === kind);
    return latest?.status === status ? latest : undefined;
  };

  return (
    <div className="narrow brand-page">
      <div className="row-between">
        <h1>Logo &amp; business card</h1>
        <Link href={`/store/${store.slug}/card`}>View my business card →</Link>
      </div>
      <p className="muted">Your logo shows at the top of your store, on your business card and in the Top sellers list. It goes live as soon as you save it. Please only use images that belong to your own business.</p>

      <section className="brand-studio-cta">
        <div>
          <h2>Design Studio</h2>
          <p>Drag-and-drop editor with 79 templates for each of 18 types of business, 79 fonts, 2,000+ icons, shapes and your own photos. Make a logo or a business card in minutes.</p>
        </div>
        <div className="row">
          <Link href="/store/studio" className="btn-accent">Design a logo</Link>
          <Link href="/store/studio?format=card" className="btn-line" style={{ background: "#fff" }}>Design a business card</Link>
        </div>
      </section>

      <section className="box stack">
        <h2>Your logo</h2>
        <Status live={store.logoUrl} pending={find("LOGO", "PENDING")} rejected={find("LOGO", "REJECTED")} what="logo" kind="LOGO" />
      </section>
      <LogoTabs storeName={store.name} storeColor={store.color} />

      <section className="box stack">
        <h2>Business card</h2>
        <p className="muted">Your digital business card uses your logo, colour, contact and coupon. Pick a style and see it change live. Anyone who taps the card goes straight to your store.</p>
        <CardEditor card={card} phone={store.cardPhone ?? ""} email={store.cardEmail ?? ""} qrSvg={qr} />
        <p className="muted">Share it with a link, a QR code or a card button on other websites: <Link href={`/store/${store.slug}/card`}>open my card and sharing options →</Link></p>
        <h3>My own business card (optional)</h3>
        <Status live={store.cardUrl} pending={find("CARD", "PENDING")} rejected={find("CARD", "REJECTED")} what="business card" kind="CARD" />
        <Uploader kind="CARD" source="UPLOAD" cta="Use this business card" />
      </section>
    </div>
  );
}
