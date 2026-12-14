import { HandCoins } from "lucide-react";
import { makeOffer, respondOffer, withdrawOffer } from "@/lib/offerActions";
import { HANDOVER } from "@/lib/offers";
import { formatPrice } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/translate";
import { ActionForm } from "./ActionForm";
import "./Buyer.css";

type Offer = {
  id: string; fromId: string; amountCents: number; handover: string; place: string | null; when: string | null;
  note: string | null; status: "PENDING" | "ACCEPTED" | "DECLINED" | "WITHDRAWN"; createdAt: Date;
};

/** Proposta de preço + combinado de entrega, registrada no site (dentro da conversa). */
export async function OfferPanel({ conversationId, me, isBuyer, offers, listPriceCents, sold }: {
  conversationId: string; me: string; isBuyer: boolean; offers: Offer[]; listPriceCents: number; sold: boolean;
}) {
  const { t, date } = await getI18n();
  const pending = offers.find((o) => o.status === "PENDING");
  const accepted = offers.find((o) => o.status === "ACCEPTED");
  const last = offers.slice(0, 4);
  const handoverLabel = (h: string) => t(`offer.h.${h}` as MessageKey);

  return (
    <section className="box offer-panel">
      <h2><HandCoins size={18} aria-hidden="true" /> {t("offer.title")}</h2>
      <p className="muted">{t("offer.intro")}</p>

      {last.length > 0 && (
        <ul className="offer-list">
          {last.map((o) => (
            <li key={o.id} className={`offer st-${o.status.toLowerCase()}`}>
              <div>
                <strong>{formatPrice(o.amountCents)}</strong> · {handoverLabel(o.handover)}
                {o.place && <> · {o.place}</>}{o.when && <> · {o.when}</>}
                <small className="muted"> — {o.fromId === me ? t("offer.byYou") : t("offer.byThem")}, {date(o.createdAt)}</small>
                {o.note && <p className="muted offer-note">{o.note}</p>}
              </div>
              <span className="offer-status">{t(`offer.st.${o.status.toLowerCase()}` as MessageKey)}</span>
              {o.status === "PENDING" && o.fromId !== me && (
                <div className="offer-actions">
                  <form action={respondOffer.bind(null, o.id, true)}><button className="btn-accent">{t("offer.accept")}</button></form>
                  <form action={respondOffer.bind(null, o.id, false)}><button className="btn-line">{t("offer.decline")}</button></form>
                </div>
              )}
              {o.status === "PENDING" && o.fromId === me && (
                <form action={withdrawOffer.bind(null, o.id)}><button className="link">{t("offer.withdraw")}</button></form>
              )}
            </li>
          ))}
        </ul>
      )}

      {accepted && !pending && <p className="notice ok">{t("offer.acceptedNext", { amount: formatPrice(accepted.amountCents) })}</p>}

      {!sold && (
        <details open={offers.length === 0 && isBuyer}>
          <summary><strong>{pending && pending.fromId !== me ? t("offer.counter") : isBuyer ? t("offer.make") : t("offer.propose")}</strong></summary>
          <ActionForm action={makeOffer} submit={t("offer.send")} pendingLabel={t("form.wait")} className="form offer-form">
            <input type="hidden" name="conversationId" value={conversationId} />
            <label>{t("offer.amount")}
              <input name="amount" required inputMode="decimal" defaultValue={((pending?.amountCents ?? listPriceCents) / 100).toFixed(2)} />
            </label>
            <fieldset className="offer-handover">
              <legend>{t("offer.handover")}</legend>
              {HANDOVER.map((h, i) => (
                <label key={h} className="radio"><input type="radio" name="handover" value={h} defaultChecked={i === 0} required /> {handoverLabel(h)}</label>
              ))}
            </fieldset>
            <div className="row">
              <label>{t("offer.place")}<input name="place" maxLength={120} placeholder={t("offer.placeHint")} /></label>
              <label>{t("offer.when")}<input name="when" maxLength={80} placeholder={t("offer.whenHint")} /></label>
            </div>
            <label>{t("offer.note")}<input name="note" maxLength={300} /></label>
            <small className="muted">{t("offer.noPay")}</small>
          </ActionForm>
        </details>
      )}
    </section>
  );
}
