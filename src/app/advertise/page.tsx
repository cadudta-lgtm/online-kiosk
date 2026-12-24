import Link from "next/link";

export const metadata = { title: "Advertise on Kiosk" };

export default function AdvertisePage() {
  return (
    <div className="narrow">
      <span className="kicker">Advertising</span>
      <h1 className="display">Reach buyers across Aotearoa.</h1>
      <div className="box stack">
        <p>The banner on the Kiosk home page is seen by every visitor. It suits local businesses, events, launches and seasonal sales.</p>
        <p className="muted">Advertising slots are opening soon. In the meantime, the best way to reach buyers is to open a verified store: it's free, and your products and services show up in search, categories and the top-rated ranking.</p>
        <div className="cta-row">
          <Link href="/seller/verify" className="btn-accent">Open a free store</Link>
          <Link href="/search" className="btn-line">Browse listings</Link>
        </div>
      </div>
    </div>
  );
}
