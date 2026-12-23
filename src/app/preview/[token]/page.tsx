import type { Metadata } from "next";
import { findPreview, readServices } from "@/lib/storeDrafts";
import { StoreView } from "@/app/store/[slug]/StoreView";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await findPreview((await params).token);
  return { title: d ? `${d.name} – preview` : "Preview", description: "Private preview", robots: { index: false, follow: false }, referrer: "no-referrer" };
}

/** Prévia isolada: o cliente vê só a loja dele enquanto ela é montada, sem nenhum link para o resto do Kiosk. */
export default async function StorePreview({ params, searchParams }: Props) {
  const { token } = await params;
  const d = await findPreview(token);
  if (!d)
    return (
      <div className="narrow">
        <div className="box stack">
          <h1>This preview isn&rsquo;t available</h1>
          <p>The link may be incomplete or no longer active. Please ask the person who sent it to you for a new one.</p>
        </div>
      </div>
    );
  const ads = readServices(d.services).map((s, i) => ({
    id: String(i + 1), kind: s.kind ?? ("SERVICE" as const), title: s.title, description: s.description, priceCents: Math.round(Number(s.price) * 100) || 0, images: s.photos, views: 0,
  }));
  return (
    <>
      <p className="preview-bar"><strong>Private preview.</strong> Your page is still being built and isn&rsquo;t public yet.</p>
      <StoreView store={{ ...d, couponCode: null, couponText: null }} city={d.city} ads={ads} sp={await searchParams} base={`/preview/${token}`} />
    </>
  );
}
