import { findPreview, readServices } from "@/lib/storeDrafts";
import { StoreView } from "@/app/store/[slug]/StoreView";
import { PreviewGone } from "./PreviewGone";
import "./preview.css";

/** Prévia da loja: o cliente vê a página dele enquanto ela é montada. A faixa do topo leva para o Kiosk com os anúncios dele no meio. */
export async function loadPreview(token: string, sp: Record<string, string | string[] | undefined>, view?: "prices") {
  const d = await findPreview(token);
  if (!d) return <PreviewGone />;
  const ads = readServices(d.services).map((s, i) => ({
    id: String(i + 1), kind: s.kind ?? ("SERVICE" as const), title: s.title, description: s.description, priceCents: Math.round(Number(s.price) * 100) || 0, images: s.photos, views: 0,
  }));
  return (
    <>
      <p className="preview-bar"><strong>Private preview.</strong> Your page is still being built and isn&rsquo;t public yet. {ads.length > 0 && <a href={`/preview/${token}/kiosk`}>See your ads on Kiosk, next to other sellers <span aria-hidden="true">→</span></a>}</p>
      <StoreView store={{ ...d, couponCode: null, couponText: null }} city={d.city} ads={ads} sp={sp} base={`/preview/${token}`} view={view} />
    </>
  );
}
