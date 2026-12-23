// Agência de intercâmbio (tema "voyage"): prepara os dados no servidor; a página em dois idiomas fica em Voyage.tsx.
import "./voyage.css";
import Link from "next/link";
import { fontUrl, type Storefront } from "@/lib/storefronts";
import type { Exchange } from "@/lib/exchange";
import { externalUrl } from "@/lib/format";
import { productLines } from "@/lib/productLines";
import { CustomerReviews } from "@/components/ReviewList";
import { AddListingCta } from "@/components/AddListingCta";
import { PricesPage } from "./PricesPage";
import { Voyage } from "./Voyage";
import type { Live, ViewAd, ViewStore } from "./StoreView";

type Social = "instagram" | "facebook" | "whatsapp" | "tiktok" | "youtube" | "linkedin";

export function VoyageView({ store, sf, x, ads, item, chat, base, prices, onPrices, price, href, sp, live, socials }: {
  store: ViewStore; sf: Storefront; x: Exchange; ads: ViewAd[]; item?: ViewAd; chat: string; base: string; prices?: string; onPrices: boolean;
  price: (a: ViewAd) => string; href: (id: string) => string; sp: Record<string, string | string[] | undefined>; live?: Live; socials: readonly (readonly [Social, string])[];
}) {
  const owner = !!live?.owner;
  const known = new Set(x.courses.map((c) => c.ad));
  const links = Object.fromEntries(ads.map((a) => [a.title, href(a.id)]));
  const extra = ads.filter((a) => !known.has(a.title) && !/lodge|renew/i.test(a.title)).map((a) => ({ title: a.title, href: href(a.id) })); // o que o dono anunciar além dos cursos
  const social = socials.filter(([k]) => store[k]).map(([k, label]) => ({ label, href: externalUrl(store[k])! }));
  const colors = { "--logo": sf.logoColors?.main, "--logo2": sf.logoColors?.second, "--sun": sf.logoColors?.sun };

  return (
    <div className={`store sf sf-theme-voyage sf-own vy${onPrices ? " sf-prices" : ""}`} id="top" style={colors as React.CSSProperties}>
      <link rel="stylesheet" href={fontUrl(sf)} precedence="default" />
      {owner && (
        <div className="sf-owner">
          <span>This is your store page.</span>
          {live?.verification === "APPROVED" && <Link href="/sell">+ Add a listing</Link>}
          <Link href="/store/settings">Customise page</Link>
          <Link href="/store/studio">Design Studio</Link>
        </div>
      )}
      <Voyage
        x={x} name={store.name} logo={store.logoUrl} words={store.cardTagline} base={base} chat={chat} live={!!live} prices={prices} links={links} extra={extra}
        social={social} website={store.website ? externalUrl(store.website)! : undefined}
        item={item && { title: item.title, text: productLines(item.description).text, price: price(item), img: item.images[0] }}
        pricesPage={onPrices ? <PricesPage ads={live ? [...ads].reverse() : ads} sf={sf} shop={store.slug} price={price} href={href} home={base || "#top"} chat={`${base}#plan`} /> : undefined}
      >
        {owner && <AddListingCta status={live?.verification} count={ads.length} />}
        {live && <div className="box" id="reviews"><CustomerReviews sellerId={live.userId} basePath={base} searchParams={sp} /></div>}
        {live && !owner && (
          <p className="vy-report">
            Store names, logos and business cards are published by the seller. Something wrong or copied from your brand?{" "}
            <Link href={`/report?store=${store.slug}`}>Report this store</Link>
          </p>
        )}
      </Voyage>
    </div>
  );
}
