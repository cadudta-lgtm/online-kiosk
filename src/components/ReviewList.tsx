import "./Reviews.css";
import Link from "next/link";
import { currentUserId } from "@/lib/auth";
import { findReviews, parseReviewFilter, reviewSummary, shortName, REPLY_MAX, REPORT_REASONS } from "@/lib/reviews";
import { replyToReview, reportReview, toggleHelpful } from "@/lib/reviewActions";
import { ActionForm } from "./ActionForm";
import { StarMeter } from "./Stars";

const REVIEW_KEYS = ["rstars", "rmedia", "rsort", "rmore"];
type SP = Record<string, string | string[] | undefined>;

const dateNZ = (d: Date) => d.toLocaleDateString("en-NZ", { day: "numeric", month: "long", year: "numeric", timeZone: "Pacific/Auckland" });

/**
 * Avaliações de clientes no estilo Amazon: resumo com média e histograma, fotos dos clientes,
 * filtros (estrelas, com fotos, mais recentes), "Helpful", resposta do vendedor e denúncia.
 * Toda avaliação vem de um negócio com recibo confirmado pelos dois lados ("Verified deal").
 */
export async function CustomerReviews({ sellerId, basePath, searchParams = {}, pageSize = 10, heading = "Customer reviews" }: {
  sellerId: string; basePath: string; searchParams?: SP; pageSize?: number; heading?: string;
}) {
  const me = await currentUserId();
  const f = parseReviewFilter(searchParams, pageSize);
  const [summary, { rows, total }] = await Promise.all([reviewSummary(sellerId), findReviews(sellerId, f, me)]);

  // Monta links mantendo os outros parâmetros da página (ex.: ?tab=products da loja).
  const href = (change: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) if (typeof v === "string" && !REVIEW_KEYS.includes(k)) q.set(k, v);
    const next = { rstars: f.stars ? String(f.stars) : undefined, rmedia: f.media ? "1" : undefined, rsort: f.sort === "recent" ? "recent" : undefined, ...change };
    for (const [k, v] of Object.entries(next)) if (v) q.set(k, v);
    const s = q.toString();
    return `${basePath}${s ? `?${s}` : ""}#reviews`;
  };
  const back = href({ rmore: undefined }).replace("#reviews", "");
  const filtered = Boolean(f.stars || f.media);
  const more = Math.round(f.take / pageSize);

  return (
    <section id="reviews" className="cr">
      <div className="cr-side">
        <h2>{heading}</h2>
        {summary.count > 0 ? (
          <>
            <div className="cr-avg">
              <StarMeter value={summary.avg} size={22} />
              <strong>{summary.avg.toFixed(1)} out of 5</strong>
            </div>
            <p className="muted cr-count">{summary.count} verified {summary.count === 1 ? "rating" : "ratings"}</p>
            <ul className="cr-hist">
              {[5, 4, 3, 2, 1].map((n) => {
                const c = summary.byStars[n - 1];
                const pct = summary.count ? Math.round((c / summary.count) * 100) : 0;
                const label = `${n} star`;
                const row = (
                  <>
                    <span className="cr-hist-label">{label}</span>
                    <span className="cr-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
                    <span className="cr-hist-pct">{pct}%</span>
                  </>
                );
                return (
                  <li key={n}>
                    {c > 0 ? (
                      <Link href={href({ rstars: f.stars === n ? undefined : String(n), rmore: undefined })} aria-current={f.stars === n ? "true" : undefined} aria-label={`${pct}% of reviews have ${n} stars`}>{row}</Link>
                    ) : (
                      <span className="cr-hist-empty" aria-label={`0% of reviews have ${n} stars`}>{row}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <p className="muted">No reviews yet.</p>
        )}
        <div className="cr-how">
          <strong>How reviews work on Kiosk</strong>
          <p>Only buyers whose receipt was confirmed by both sides can leave a review, so every review is a <b>verified deal</b>. Kiosk never pays for reviews and never hides honest negative ones.</p>
          <p>Bought from this seller? Open your receipt from <Link href="/messages">Messages</Link> to write a review.</p>
        </div>
      </div>

      <div className="cr-main">
        {summary.photos.length > 0 && (
          <div className="cr-photos">
            <div className="row-between">
              <strong>Reviews with photos</strong>
              <Link href={href({ rmedia: f.media ? undefined : "1", rmore: undefined })}>{f.media ? "Show all reviews" : `See all ${summary.withPhotos}`}</Link>
            </div>
            <div className="cr-photo-strip">
              {summary.photos.map((p, i) => (
                <a key={p.url + i} href={`#review-${p.reviewId}`}><img src={p.url} alt="Customer photo" loading="lazy" /></a>
              ))}
            </div>
          </div>
        )}

        {summary.count > 0 && (
          <div className="cr-filters" role="group" aria-label="Filter and sort reviews">
            <div className="pills">
              <Link href={href({ rstars: undefined, rmedia: undefined, rmore: undefined })} aria-current={!filtered ? "true" : undefined}>All</Link>
              {[5, 4, 3, 2, 1].map((n) => (
                <Link key={n} href={href({ rstars: String(n), rmore: undefined })} aria-current={f.stars === n ? "true" : undefined}>{n} ★</Link>
              ))}
              <Link href={href({ rmedia: f.media ? undefined : "1", rmore: undefined })} aria-current={f.media ? "true" : undefined}>📷 With photos</Link>
            </div>
            <div className="cr-sort">
              <span className="muted">Sort by</span>
              <Link href={href({ rsort: undefined, rmore: undefined })} aria-current={f.sort === "top" ? "true" : undefined}>Top reviews</Link>
              <Link href={href({ rsort: "recent", rmore: undefined })} aria-current={f.sort === "recent" ? "true" : undefined}>Most recent</Link>
            </div>
          </div>
        )}

        {filtered && (
          <p className="muted cr-showing">
            Showing {total} {total === 1 ? "review" : "reviews"}{f.stars ? ` with ${f.stars} ${f.stars === 1 ? "star" : "stars"}` : ""}{f.media ? " with photos" : ""}.{" "}
            <Link href={href({ rstars: undefined, rmedia: undefined, rmore: undefined })}>Clear filter</Link>
          </p>
        )}

        <div className="cr-list">
          {rows.map((r) => {
            const mine = me === r.authorId;
            const isSeller = me === r.targetId;
            const voted = r.votes.length > 0;
            const sellerName = r.target.store?.name ?? shortName(r.target.name);
            return (
              <article key={r.id} id={`review-${r.id}`} className="cr-review">
                <div className="cr-author">
                  <span className="cr-avatar" aria-hidden="true">{r.author.name.trim()[0]?.toUpperCase()}</span>
                  <span>{shortName(r.author.name)}</span>
                </div>
                <div className="cr-head">
                  <StarMeter value={r.rating} />
                  <strong className="cr-title">{r.title || (r.comment ? r.comment.split(/[.!?\n]/)[0].slice(0, 80) : `${r.rating}-star review`)}</strong>
                </div>
                <small className="muted">
                  Reviewed{r.author.city ? ` in ${r.author.city}` : ""} on {dateNZ(r.createdAt)}{r.editedAt ? " · edited" : ""}
                </small>
                <small className="cr-meta">
                  <span className="cr-verified">✓ Verified deal</span>
                  <span className="muted">· <Link href={`/listing/${r.ad.id}`}>{r.ad.title}</Link> · receipt <Link href={`/receipt/${r.deal.code}`}>{r.deal.code}</Link></span>
                </small>
                {r.comment && <p className="cr-text">{r.comment}</p>}
                {r.photos.length > 0 && (
                  <div className="cr-review-photos">
                    {r.photos.map((src, i) => (
                      <a key={src} href={src} target="_blank" rel="noopener"><img src={src} alt={`Photo ${i + 1} from ${shortName(r.author.name)}`} loading="lazy" /></a>
                    ))}
                  </div>
                )}

                {r.sellerReply && (
                  <div className="cr-reply">
                    <strong>Response from {sellerName}</strong>
                    {r.sellerReplyAt && <small className="muted"> · {dateNZ(r.sellerReplyAt)}</small>}
                    <p>{r.sellerReply}</p>
                  </div>
                )}

                {r.helpfulCount > 0 && (
                  <small className="muted">{r.helpfulCount === 1 ? "One person" : `${r.helpfulCount} people`} found this helpful</small>
                )}
                <div className="cr-actions">
                  {!mine && (
                    <form action={toggleHelpful.bind(null, r.id, `${back}#review-${r.id}`)}>
                      <button className={voted ? "cr-helpful on" : "cr-helpful"} aria-pressed={voted}>{voted ? "✓ Helpful" : "Helpful"}</button>
                    </form>
                  )}
                  {mine && <Link href={`/receipt/${r.deal.code}`} className="cr-link">Edit your review</Link>}
                  {isSeller && (
                    <details className="cr-pop">
                      <summary className="cr-link">{r.sellerReply ? "Edit your reply" : "Reply publicly"}</summary>
                      <ActionForm action={replyToReview.bind(null, r.id)} submit={r.sellerReply ? "Update reply" : "Post reply"} className="form cr-form">
                        <label>
                          Your public reply
                          <textarea name="reply" rows={3} maxLength={REPLY_MAX} defaultValue={r.sellerReply ?? ""} placeholder="Thank the buyer or explain what happened. Be polite and don't share personal details." />
                        </label>
                        <small className="muted">Everyone can see your reply. Leave it empty to remove it.</small>
                      </ActionForm>
                    </details>
                  )}
                  {!mine && (
                    me ? (
                      r.reports.length > 0 ? (
                        <span className="muted cr-link-static">Reported</span>
                      ) : (
                        <details className="cr-pop">
                          <summary className="cr-link">Report</summary>
                          <ActionForm action={reportReview.bind(null, r.id)} submit="Send report" className="form cr-form">
                            <label>
                              What's wrong with this review?
                              <select name="reason" required defaultValue="">
                                <option value="" disabled>Choose a reason</option>
                                {REPORT_REASONS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                              </select>
                            </label>
                            <label>Details (optional)<textarea name="details" rows={2} maxLength={1000} /></label>
                            <small className="muted">We only remove reviews that break the <Link href="/guidelines">community guidelines</Link>. A review isn&apos;t removed just because it&apos;s negative.</small>
                          </ActionForm>
                        </details>
                      )
                    ) : (
                      <Link href={`/login?next=${encodeURIComponent(`${back}#review-${r.id}`)}`} className="cr-link">Report</Link>
                    )
                  )}
                </div>
              </article>
            );
          })}
          {rows.length === 0 && summary.count > 0 && <p className="muted">No reviews match this filter.</p>}
        </div>

        {rows.length < total && (
          <Link href={href({ rmore: String(more) })} className="btn-line cr-more">See more reviews ({total - rows.length} more)</Link>
        )}
      </div>
    </section>
  );
}
