import { STORE_SEGMENTS } from "@/lib/categories";
import { externalUrl, formatPrice } from "@/lib/format";
import { readServices } from "@/lib/storeDrafts";

type D = {
  name: string; description: string | null; segment: string | null; city: string | null; color: string; darkText: boolean; logoUrl: string | null;
  website: string | null; instagram: string | null; facebook: string | null; whatsapp: string | null; tiktok: string | null; youtube: string | null; linkedin: string | null;
  services: unknown;
};
const SOCIALS = [["website", "Website"], ["instagram", "Instagram"], ["facebook", "Facebook"], ["whatsapp", "WhatsApp"], ["tiktok", "TikTok"], ["youtube", "YouTube"], ["linkedin", "LinkedIn"]] as const;

/** Como a loja vai ficar (mesmo visual da página da loja). Usado pelo admin e pelo dono antes de aceitar. */
export function DraftPreview({ d }: { d: D }) {
  const services = readServices(d.services);
  const segment = STORE_SEGMENTS.find((c) => c.slug === d.segment)?.name;
  return (
    <div className="store draft-preview" style={{ "--store": d.color, "--store-fg": d.darkText ? "#1c1b1a" : "#ffffff" } as React.CSSProperties}>
      <section className="store-hero">
        <div className="store-logo">{d.logoUrl ? <img src={d.logoUrl} alt={`${d.name} logo`} /> : d.name.slice(0, 2).toUpperCase()}</div>
        <div className="store-info">
          <span className="store-meta">{segment ?? "Store"}{d.city ? ` · ${d.city}` : ""}</span>
          <h1>{d.name}</h1>
          {d.description && <p>{d.description}</p>}
        </div>
      </section>
      <nav className="socials" aria-label="Links">
        {SOCIALS.filter(([k]) => d[k]).map(([k, label]) => <a key={k} href={externalUrl(d[k])!} target="_blank" rel="noopener noreferrer"><span className="dot" />{label}</a>)}
      </nav>
      {services.length > 0 && (
        <>
          <h2>{services.every((s) => s.kind === "PRODUCT") ? "Products" : services.some((s) => s.kind === "PRODUCT") ? "Products and services" : "Services"} ({services.length})</h2>
          <div className="grid">
            {services.map((s, i) => (
              <div key={i} className="card">
                <div className="card-img">
                  {s.photos[0] ? <img src={s.photos[0]} alt="" /> : <span>No photo</span>}
                  <span className="price-tag"><span className="price-tag-hole" aria-hidden="true" />{Number(s.price) > 0 ? `${s.kind === "PRODUCT" ? "" : "From "}${formatPrice(Math.round(Number(s.price) * 100))}` : "Ask for a quote"}</span>
                </div>
                <div className="card-body"><span className="card-title">{s.title}</span><small className="card-city">{s.photos.length} {s.photos.length === 1 ? "photo" : "photos"}</small></div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
