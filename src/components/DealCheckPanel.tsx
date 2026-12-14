import Link from "next/link";
import { Bot, CheckCircle2, Clock, HelpCircle, XCircle } from "lucide-react";
import { answerDealCheck } from "@/lib/dealCheckActions";
import { ASK_AFTER_DAYS, SELLER_SILENCE_DAYS, answers, assistantDue, dealState, isFinal, sellerDaysLeft, type Answer, type DealState } from "@/lib/dealCheck";
import { formatPrice } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/translate";
import { ActionForm } from "./ActionForm";
import "./DealCheck.css";

type DealRow = {
  code: string; amountCents: number; createdAt: Date; offerId: string | null;
  handover: string | null; place: string | null; agreedWhen: string | null;
  buyerConfirmedAt: Date | null; sellerConfirmedAt: Date | null;
  buyerAnswer: string | null; sellerAnswer: string | null;
  buyerAnsweredAt: Date | null; sellerAnsweredAt: Date | null;
  buyerAmountCents: number | null; sellerAmountCents: number | null;
  buyerDealDate: Date | null; sellerDealDate: Date | null;
  buyerNote: string | null; sellerNote: string | null;
  resolution: string | null; resolutionNote: string | null;
};
type OfferRow = { id: string; amountCents: number; handover: string; place: string | null; when: string | null; respondedAt: Date | null; createdAt: Date };

const nzDay = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Pacific/Auckland" }); // 2026-12-14

/**
 * Kiosk Assistant: pergunta a cada lado, em separado, se a negociação aconteceu
 * e mostra a resposta do outro lado (antifraude). Usado no chat e no recibo.
 */
export async function DealCheckPanel({ me, conv, deal, accepted, compact = false }: {
  me: string;
  conv: { id: string; buyerId: string; sellerId: string; buyerName: string; sellerName: string; adTitle: string; adPriceCents: number };
  deal: DealRow | null;
  accepted: OfferRow | null;
  compact?: boolean;
}) {
  const { t, date } = await getI18n();
  const now = new Date();
  const isBuyer = me === conv.buyerId;
  const firstName = (n: string) => n.split(" ")[0];
  const otherName = isBuyer ? conv.sellerName : firstName(conv.buyerName);
  const myName = firstName(isBuyer ? conv.buyerName : conv.sellerName);

  const state: DealState | null = deal ? dealState(deal, now) : null;
  const final = state ? isFinal(state) : false;
  const a = deal ? answers(deal) : { buyer: null, seller: null };
  const mine = isBuyer ? a.buyer : a.seller;
  const theirs = isBuyer ? a.seller : a.buyer;
  const side = (buyer: boolean) => deal && {
    answer: buyer ? a.buyer : a.seller,
    at: buyer ? deal.buyerAnsweredAt ?? deal.buyerConfirmedAt : deal.sellerAnsweredAt ?? deal.sellerConfirmedAt,
    amount: buyer ? deal.buyerAmountCents : deal.sellerAmountCents,
    day: buyer ? deal.buyerDealDate : deal.sellerDealDate,
    note: buyer ? deal.buyerNote : deal.sellerNote,
  };
  const meSide = side(isBuyer);
  const otherSide = side(!isBuyer);

  // Pré-preenchimento: o que eu já disse → o que o outro disse → a proposta aceita → o preço do anúncio.
  const defAmount = meSide?.amount ?? otherSide?.amount ?? deal?.amountCents ?? accepted?.amountCents ?? conv.adPriceCents;
  const defDay = meSide?.day ?? otherSide?.day ?? now;
  const due = assistantDue(accepted?.respondedAt ?? accepted?.createdAt, now);
  const handover = deal?.handover ?? accepted?.handover ?? null;
  const place = deal?.place ?? accepted?.place ?? null;
  const when = deal?.agreedWhen ?? accepted?.when ?? null;

  // Fala do assistente.
  let ask: string;
  if (!deal && accepted) ask = due
    ? t("dc.ask.due", { name: myName, amount: formatPrice(accepted.amountCents), item: conv.adTitle })
    : t("dc.ask.early", { days: ASK_AFTER_DAYS });
  else if (!deal) ask = t("dc.ask.manual");
  else if (final) ask = t(`dc.state.${state}` as MessageKey);
  else if (mine === "YES" && !theirs) ask = isBuyer
    ? t("dc.ask.waitSeller", { name: otherName, days: sellerDaysLeft(deal, now) ?? SELLER_SILENCE_DAYS })
    : t("dc.ask.waitBuyer", { name: otherName });
  else if (state === "DISPUTED") ask = t("dc.state.DISPUTED");
  else if (state === "BUYER_VERIFIED") ask = t("dc.state.BUYER_VERIFIED");
  else if (theirs && !mine) ask = t("dc.ask.theyAnswered", { name: otherName, answer: t(`dc.ans.${theirs}` as MessageKey) });
  else ask = t("dc.ask.due", { name: myName, amount: formatPrice(deal.amountCents), item: conv.adTitle });

  const chip = (ans: Answer | null) => {
    const k = ans ?? "NONE";
    const Icon = ans === "YES" ? CheckCircle2 : ans === "NO" ? XCircle : ans === "NOT_YET" ? Clock : HelpCircle;
    return <span className={`dc-chip dc-c-${k.toLowerCase()}`}><Icon size={15} aria-hidden="true" /> {t(`dc.ans.${k}` as MessageKey)}</span>;
  };
  const person = (label: string, s: ReturnType<typeof side>, you: boolean) => (
    <div className={`dc-side${you ? " you" : ""}`}>
      <span className="dc-who">{label}</span>
      {chip(s?.answer ?? null)}
      {s?.at && s.answer && <small className="muted">{date(s.at)}</small>}
      {s?.answer === "YES" && s.amount != null && (
        <small>{t("dc.saidAmount", { amount: formatPrice(s.amount) })}{s.day ? ` · ${date(s.day)}` : ""}</small>
      )}
      {s?.note && <q className="dc-note">{s.note}</q>}
    </div>
  );

  const amountsDiffer = deal?.buyerAmountCents && deal?.sellerAmountCents && deal.buyerAmountCents !== deal.sellerAmountCents;
  const canAnswer = !final;
  const openForm = canAnswer && (!deal ? !!accepted && due : mine !== "YES" || state === "DISPUTED");

  return (
    <section className={`box dc${state ? ` dc-st-${state.toLowerCase()}` : ""}${compact ? " compact" : ""}`} id="deal-check" aria-labelledby="dc-title">
      <div className="dc-head">
        <span className="dc-bot" aria-hidden="true"><Bot size={22} /></span>
        <div>
          <strong id="dc-title">{t("dc.title")}</strong>
          <small className="muted">{t("dc.sub")}</small>
        </div>
        {state && <span className={`dc-state dc-state-${state.toLowerCase()}`}>{t(`dc.badge.${state}` as MessageKey)}</span>}
      </div>

      <p className="dc-bubble">{ask}</p>

      {deal && (
        <div className="dc-answers" aria-label={t("dc.answersLabel")}>
          {person(t("dc.you"), meSide, true)}
          {person(isBuyer ? t("dc.seller", { name: otherName }) : t("dc.buyer", { name: otherName }), otherSide, false)}
        </div>
      )}
      {deal && <p className="dc-visible muted">{t("dc.visible", { name: otherName })}</p>}
      {amountsDiffer ? <p className="notice dc-warn">{t("dc.amountsDiffer")}</p> : null}
      {deal?.resolution && <p className="notice dc-admin"><b>{t("dc.adminDecided")}</b> {deal.resolutionNote}</p>}

      {(deal || accepted) && !compact && (
        <details className="dc-receipt">
          <summary>{t("dc.prefilled")}</summary>
          <dl>
            <dt>{t("dc.r.item")}</dt><dd>{conv.adTitle}</dd>
            <dt>{t("dc.r.buyer")}</dt><dd>{conv.buyerName}</dd>
            <dt>{t("dc.r.seller")}</dt><dd>{conv.sellerName}</dd>
            <dt>{t("dc.r.price")}</dt><dd>{formatPrice(deal?.amountCents ?? accepted?.amountCents ?? conv.adPriceCents)}</dd>
            {handover && <><dt>{t("dc.r.handover")}</dt><dd>{t(`offer.h.${handover}` as MessageKey)}{place ? ` · ${place}` : ""}</dd></>}
            {when && <><dt>{t("dc.r.when")}</dt><dd>{when}</dd></>}
            {deal && <><dt>{t("dc.r.receipt")}</dt><dd><Link href={`/receipt/${deal.code}`}>{deal.code}</Link></dd></>}
          </dl>
          <small className="muted">{t("dc.prefilledHint")}</small>
        </details>
      )}

      {canAnswer && (
        <details className="dc-form-wrap" open={openForm}>
          <summary><strong>{mine ? t("dc.change") : !deal && !accepted ? t("dc.closedDeal") : t("dc.answerNow")}</strong></summary>
          <ActionForm action={answerDealCheck} submit={t("dc.send")} pendingLabel={t("form.wait")} className="form dc-form">
            <input type="hidden" name="conversationId" value={conv.id} />
            {deal && <input type="hidden" name="code" value={deal.code} />}
            <fieldset className="dc-pick">
              <legend>{t("dc.q")}</legend>
              {(["YES", "NOT_YET", "NO"] as const).map((v) => (
                <label key={v} className={`dc-opt dc-opt-${v.toLowerCase()}`}>
                  <input type="radio" name="answer" value={v} required defaultChecked={mine === v} />
                  <span>{t(`dc.opt.${v}` as MessageKey)}</span>
                </label>
              ))}
            </fieldset>
            <div className="dc-yes">
              <small className="muted">{t("dc.yesHint")}</small>
              <div className="row">
                <label>{t("dc.amount")}<input name="amount" inputMode="decimal" defaultValue={(defAmount / 100).toFixed(2)} /></label>
                <label>{t("dc.date")}<input name="date" type="date" max={nzDay(new Date(now.getTime() + 864e5))} defaultValue={nzDay(defDay)} /></label>
              </div>
            </div>
            <label>{t("dc.note")}<input name="note" maxLength={300} defaultValue={meSide?.note ?? ""} placeholder={t("dc.noteHint")} /></label>
            <small className="muted">{t("dc.shared", { name: otherName })}</small>
          </ActionForm>
        </details>
      )}

      {!compact && (
        <details className="dc-rules">
          <summary>{t("dc.rules.title")}</summary>
          <ul>
            <li>{t("dc.rules.both")}</li>
            <li>{t("dc.rules.one", { days: SELLER_SILENCE_DAYS })}</li>
            <li>{t("dc.rules.seller")}</li>
            <li>{t("dc.rules.differ")}</li>
          </ul>
        </details>
      )}
    </section>
  );
}
