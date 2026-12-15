import "./studio.css";
import Link from "next/link";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { loadCard } from "@/lib/storeCard";
import { DesignStudio } from "./DesignStudio";
import { googleFontsHref } from "./studioFonts";

export const dynamic = "force-dynamic";
export const metadata = { title: "Design Studio – Kiosk" };

// Editor de arrastar (estilo Canva) para o logo e o business card da loja.
export default async function StudioPage({ searchParams }: { searchParams: Promise<{ format?: string }> }) {
  const userId = await currentUserId();
  if (!userId) redirect("/login?next=/store/studio");
  const store = await db.store.findUnique({ where: { userId } });
  if (!store) redirect("/store/open");
  const card = await loadCard(store.slug);
  const url = card?.storeUrl ?? "";
  const qr = url ? await QRCode.toDataURL(url, { margin: 1, width: 600, color: { dark: "#14213D", light: "#ffffff" } }) : "";
  const { format } = await searchParams;
  return (
    <div className="studio-page">
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href={googleFontsHref} />
      <div className="row-between">
        <h1>Design Studio</h1>
        <Link href="/store/branding">← Logo &amp; business card</Link>
      </div>
      <DesignStudio
        initialFormat={format === "card" ? "CARD" : "LOGO"}
        logoUrl={store.logoUrl}
        store={{
          name: store.name, color: store.color, tagline: store.cardTagline ?? "", phone: store.cardPhone ?? "", email: store.cardEmail ?? "",
          website: store.website ?? "", url: url.replace(/^https?:\/\//, ""), qr,
        }}
      />
    </div>
  );
}
