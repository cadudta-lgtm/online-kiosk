import "./Reviews.css";
import Link from "next/link";
import { currentUserId } from "@/lib/auth";
import { findReviews, parseReviewFilter, reviewSummary, shortName, REPLY_MAX, REPORT_REASONS } from "@/lib/reviews";
import { replyToReview, reportReview, toggleHelpful } from "@/lib/reviewActions";
import { ActionForm } from "./ActionForm";
import { StarMeter } from "./Stars";
import { getI18n } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/messages/en";

const REVIEW_KEYS = ["rstars", "rmedia", "rsort", "rmore"];
type SP = Record<string, string | string[] | undefined>;


/**
 * Avaliações de clientes no estilo Amazon: resumo com média e histograma, fotos dos clientes,
 * filtros (estrelas, com fotos, mais recentes), "Helpful", resposta do vendedor e denúncia.
 * Toda avaliação vem de um negócio com recibo confirmado pelos dois lados ("Verified deal").
 */
export async function CustomerReviews({ sellerId, basePath, searchParams = {}, pageSize = 10, sellerName }: {
  sellerId: string; basePath: string; searchParams?: SP; pageSize?: number; sellerName?: string;
}) {
  const me = await currentUserId();
  const { t, date: dateNZ } = await getI18n();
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
        <h2>{sellerName ? t("reviews.headingFor", { name: sellerName }) : t("reviews.heading")}</h2>
        {summary.count > 0 ? (
          <>
            <div className="cr-avg">
              <StarMeter value={summary.avg} size={22} />
              <strong>{t("reviews.outOf", { avg: summary.avg.toFixed(1) })}</strong>
            </div>
            <p className="muted cr-count">{summary.count === 1 ? t("reviews.ratingsOne") : t("reviews.ratings", { n: summary.count })}</p>
            <ul className="cr-hist">
              {[5, 4, 3, 2, 1].map((n) => {
                const c = summary.byStars[n - 1];
                const pct = summary.count ? Math.round((c / summary.count) * 100) : 0;
                const label = n === 1 ? t("reviews.starOne") : t("reviews.star", { n });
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
          <p className="muted">{t("reviews.none")}</p>
        )}
        <div className="cr-how">
          <strong>{t("reviews.howTitle")}</strong>
          <p>{t("reviews.how1")}</p>
          <p>{t("reviews.how2")} <Link href="/messages">{t("reviews.howLink")}</Link></p>
        </div>
      </div>

      <div className="cr-main">
        {summary.photos.length > 0 && (
          <div className="cr-photos">
            <div className="row-between">
              <strong>{t("reviews.withPhotos")}</strong>
              <Link href={href({ rmedia: f.media ? undefined : "1", rmore: undefined })}>{f.media ? t("reviews.showAll") : t("reviews.seeAll", { n: summary.withPhotos })}</Link>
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
              <Link href={href({ rstars: undefined, rmedia: undefined, rmore: undefined })} aria-current={!filtered ? "true" : undefined}>{t("reviews.all")}</Link>
              {[5, 4, 3, 2, 1].map((n) => (
                <Link key={n} href={href({ rstars: String(n), rmore: undefined })} aria-current={f.stars === n ? "true" : undefined}>{n} ★</Link>
              ))}
              <Link href={href({ rmedia: f.media ? undefined : "1", rmore: undefined })} aria-current={f.media ? "true" : undefined}>{t("reviews.photosFilter")}</Link>
            </div>
            <div className="cr-sort">
              <span className="muted">{t("reviews.sortBy")}</span>
              <Link href={href({ rsort: undefined, rmore: undefined })} aria-current={f.sort === "top" ? "true" : undefined}>{t("reviews.top")}</Link>
              <Link href={href({ rsort: "recent", rmore: undefined })} aria-current={f.sort === "recent" ? "true" : undefined}>{t("reviews.recent")}</Link>
            </div>
          </div>
        )}

        {filtered && (
          <p className="muted cr-showing">
            {t("reviews.showing", { n: total })}{" "}
            <Link href={href({ rstars: undefined, rmedia: undefined, rmore: undefined })}>{t("reviews.clear")}</Link>
          </p>
        )}

        <div className="cr-list">
          {rows.map((r) => {
            const mine = me === r.authorId;
            const isSeller = me === r.targetId;
            const voted = r.votes.length > 0;
            const replier = r.target.store?.name ?? shortName(r.target.name);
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
                  {r.author.city ? t("reviews.reviewedIn", { city: r.author.city, date: dateNZ(r.createdAt) }) : t("reviews.reviewedOn", { date: dateNZ(r.createdAt) })}{r.editedAt ? ` · ${t("reviews.edited")}` : ""}
                </small>
                <small className="cr-meta">
                  <span className={`cr-verified${r.verifiedBy === "BUYER_CHAT" ? " cr-buyer-only" : ""}`} title={r.verifiedBy === "BUYER_CHAT" ? t("dc.state.BUYER_VERIFIED") : undefined}>
                    {r.verifiedBy === "BUYER_CHAT" ? t("reviews.buyerVerified") : r.verifiedBy === "ADMIN" ? t("reviews.adminVerified") : t("reviews.verified")}
                  </span>
                  <span className="muted">· <Link href={`/listing/${r.ad.id}`}>{r.ad.title}</Link> · {t("reviews.receipt")} <Link href={`/receipt/${r.deal.code}`}>{r.deal.code}</Link></span>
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
                    <strong>{t("reviews.responseFrom", { name: replier })}</strong>
                    {r.sellerReplyAt && <small className="muted"> · {dateNZ(r.sellerReplyAt)}</small>}
                    <p>{r.sellerReply}</p>
                  </div>
                )}

                {r.helpfulCount > 0 && (
                  <small className="muted">{r.helpfulCount === 1 ? t("reviews.helpfulOne") : t("reviews.helpfulMany", { n: r.helpfulCount })}</small>
                )}
                <div className="cr-actions">
                  {!mine && (
                    <form action={toggleHelpful.bind(null, r.id, `${back}#review-${r.id}`)}>
                      <button className={voted ? "cr-helpful on" : "cr-helpful"} aria-pressed={voted}>{voted ? t("reviews.helpfulOn") : t("reviews.helpful")}</button>
                    </form>
                  )}
                  {mine && <Link href={`/receipt/${r.deal.code}`} className="cr-link">{t("reviews.edit")}</Link>}
                  {isSeller && (
                    <details className="cr-pop">
                      <summary className="cr-link">{r.sellerReply ? t("reviews.replyEdit") : t("reviews.reply")}</summary>
                      <ActionForm action={replyToReview.bind(null, r.id)} submit={r.sellerReply ? t("reviews.replyUpdate") : t("reviews.replyPost")} className="form cr-form">
                        <label>
                          {t("reviews.replyLabel")}
                          <textarea name="reply" rows={3} maxLength={REPLY_MAX} defaultValue={r.sellerReply ?? ""} placeholder={t("reviews.replyPlaceholder")} />
                        </label>
                        <small className="muted">{t("reviews.replyHint")}</small>
                      </ActionForm>
                    </details>
                  )}
                  {!mine && (
                    me ? (
                      r.reports.length > 0 ? (
                        <span className="muted cr-link-static">{t("reviews.reported")}</span>
                      ) : (
                        <details className="cr-pop">
                          <summary className="cr-link">{t("reviews.report")}</summary>
                          <ActionForm action={reportReview.bind(null, r.id)} submit={t("reviews.reportSend")} className="form cr-form">
                            <label>
                              {t("reviews.reportQ")}
                              <select name="reason" required defaultValue="">
                                <option value="" disabled>{t("reviews.reportChoose")}</option>
                                {REPORT_REASONS.map(([k]) => <option key={k} value={k}>{t(`reviews.reason.${k}` as MessageKey)}</option>)}
                              </select>
                            </label>
                            <label>{t("reviews.reportDetails")}<textarea name="details" rows={2} maxLength={1000} /></label>
                            <small className="muted">{t("reviews.reportNote")} <Link href="/guidelines">→</Link></small>
                          </ActionForm>
                        </details>
                      )
                    ) : (
                      <Link href={`/login?next=${encodeURIComponent(`${back}#review-${r.id}`)}`} className="cr-link">{t("reviews.report")}</Link>
                    )
                  )}
                </div>
              </article>
            );
          })}
          {rows.length === 0 && summary.count > 0 && <p className="muted">{t("reviews.noMatch")}</p>}
        </div>

        {rows.length < total && (
          <Link href={href({ rmore: String(more) })} className="btn-line cr-more">{t("reviews.more", { n: total - rows.length })}</Link>
        )}
      </div>
    </section>
  );
}
