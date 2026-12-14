import Link from "next/link";
import { Eye, MessageCircle, Heart, Pencil, Pause, Play, CheckCircle2, Trash2 } from "lucide-react";
import { deleteAd, setAdStatus } from "@/lib/actions";
import { formatPrice } from "@/lib/format";
import { listingChecklist } from "@/lib/sellerTips";

const LABEL = { ACTIVE: "Live", PAUSED: "Paused", SOLD: "Sold" } as const;

type Row = {
  id: string; title: string; description: string; priceCents: number; images: string[]; status: "ACTIVE" | "PAUSED" | "SOLD"; views: number; createdAt: Date;
  _count: { conversations: number; favorites: number };
};

// Lista de anúncios do vendedor com status, números e ações (usada no painel do vendedor).
export function MyListingsTable({ ads }: { ads: Row[] }) {
  return (
    <>
      {ads.length === 0 ? (
        <p className="muted">You have no listings yet.</p>
      ) : (
        <ul className="my-ads">
          {ads.map((ad) => (
            <li key={ad.id} className={`box my-ad st-${ad.status.toLowerCase()}`}>
              <Link href={`/listing/${ad.id}`} className="my-ad-img">{ad.images[0] ? <img src={ad.images[0]} alt="" /> : null}</Link>
              <div className="my-ad-main">
                <span className={`my-ad-status st-${ad.status.toLowerCase()}`}>{LABEL[ad.status]}</span>
                <Link href={`/listing/${ad.id}`} className="my-ad-title">{ad.title}</Link>
                <span className="my-ad-price">{formatPrice(ad.priceCents)}</span>
                <span className="my-ad-stats muted">
                  <span title="Views"><Eye size={15} aria-hidden="true" /> {ad.views} views</span>
                  <span title="Chats"><MessageCircle size={15} aria-hidden="true" /> {ad._count.conversations} chats</span>
                  <span title="Saved"><Heart size={15} aria-hidden="true" /> {ad._count.favorites} saved</span>
                  <span>Listed {ad.createdAt.toLocaleDateString("en-NZ")}</span>
                </span>
                <Quality ad={ad} />
              </div>
              <div className="my-ad-actions">
                <Link href={`/sell/${ad.id}/edit`} className="btn-line"><Pencil size={15} aria-hidden="true" /> Edit</Link>
                {ad.status === "ACTIVE" && (
                  <form action={setAdStatus.bind(null, ad.id, "PAUSED")}><button className="btn-line"><Pause size={15} aria-hidden="true" /> Pause</button></form>
                )}
                {ad.status !== "ACTIVE" && (
                  <form action={setAdStatus.bind(null, ad.id, "ACTIVE")}><button className="btn-line"><Play size={15} aria-hidden="true" /> {ad.status === "SOLD" ? "Relist" : "Resume"}</button></form>
                )}
                {ad.status !== "SOLD" && (
                  <form action={setAdStatus.bind(null, ad.id, "SOLD")}><button className="btn-line"><CheckCircle2 size={15} aria-hidden="true" /> Mark as sold</button></form>
                )}
                <details className="my-ad-del">
                  <summary className="btn-line danger"><Trash2 size={15} aria-hidden="true" /> Delete</summary>
                  <form action={deleteAd.bind(null, ad.id)} className="my-ad-del-panel">
                    <span>Delete this listing for good? This can&apos;t be undone.</span>
                    <button className="btn-danger">Yes, delete</button>
                  </form>
                </details>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Quality({ ad }: { ad: Row }) {
  const q = listingChecklist(ad);
  if (q.score === q.total) return <span className="my-ad-quality ok">✓ Listing quality: great</span>;
  return (
    <details className="my-ad-quality">
      <summary>Listing quality: {q.score}/{q.total}. See how to improve</summary>
      <ul>{q.items.map((i) => <li key={i.label} className={i.ok ? "ok" : ""}>{i.ok ? "✓" : "○"} {i.label}</li>)}</ul>
    </details>
  );
}
