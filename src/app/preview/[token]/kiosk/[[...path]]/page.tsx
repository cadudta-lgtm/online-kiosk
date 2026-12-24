import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findPreview } from "@/lib/storeDrafts";
import { previewAds } from "@/lib/previewAds";
import { CATEGORIES } from "@/lib/categories";
import { getI18n } from "@/lib/i18n/server";
import { catLabel } from "@/lib/i18n/translate";
import { HomeView } from "@/components/HomeView";
import { SearchView, type SearchParams } from "@/components/SearchView";
import { CategoryView } from "@/components/CategoryView";
import { PreviewGone } from "../../PreviewGone";
import "../../preview.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Your ads on Kiosk – preview", description: "Private preview", robots: { index: false, follow: false }, referrer: "no-referrer" };

type Props = { params: Promise<{ token: string; path?: string[] }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

/** O Kiosk como vai ficar quando o cliente aceitar: início, busca e categorias com os anúncios dele entre os outros. Só quem tem o link vê. */
export default async function KioskPreview({ params, searchParams }: Props) {
  const { token, path = [] } = await params;
  const d = await findPreview(token);
  if (!d) return <PreviewGone />;
  const [mine, { t }] = await Promise.all([previewAds(d, token), getI18n()]);
  const sp: SearchParams & { seg?: string } = Object.fromEntries(Object.entries(await searchParams).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));
  const [page, slug] = path;
  const base = `/preview/${token}/kiosk`;
  // Atalhos para as categorias onde estão os anúncios do cliente, da que tem mais para a que tem menos.
  const cats = CATEGORIES.map((c) => ({ ...c, n: mine.filter((a) => a.category === c.slug).length })).filter((c) => c.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);

  let view;
  if (path.length === 0) view = <HomeView seg={sp.seg} mine={mine} />;
  else if (page === "search" && path.length === 1) view = <SearchView sp={sp} mine={mine} />;
  else if (page === "category" && path.length === 2 && slug !== "vehicles") view = <CategoryView slug={slug} mine={mine} />;
  else notFound();

  return (
    <>
      <div className="preview-bar preview-bar-kiosk">
        <p><strong>Private preview.</strong> This is how {d.name} will look on Kiosk, next to other sellers. Your ads aren&rsquo;t public yet: only people with this link see them here.</p>
        <nav aria-label="Preview">
          <a href={base} aria-current={path.length === 0 ? "page" : undefined}>Home</a>
          {cats.map((c) => <a key={c.slug} href={`${base}/category/${c.slug}`} aria-current={slug === c.slug ? "page" : undefined}>{catLabel(t, c.slug, c.name)} ({c.n})</a>)}
          <a href={`/preview/${token}`}>Your page <span aria-hidden="true">→</span></a>
        </nav>
      </div>
      {view}
    </>
  );
}
