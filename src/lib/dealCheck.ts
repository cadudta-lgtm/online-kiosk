// Kiosk Assistant: regras do "a negociação aconteceu?" (sem IA, só regras; grátis).
//
//  - Uns dias depois da proposta aceita, o assistente pergunta a cada lado, em separado:
//    "A negociação aconteceu?" (Sim / Não / Ainda não). Cada lado SEMPRE vê o que o outro respondeu.
//  - Os dois dizem Sim            → recibo confirmado (conta para ranking e libera avaliação dos dois lados).
//  - Só o comprador diz Sim e o vendedor não responde em 7 dias → recibo validado pelas provas do chat
//    (conversa + proposta aceita). O comprador pode avaliar (selo diferente), mas NÃO conta para o ranking.
//  - Só o vendedor diz Sim        → nunca conta para nada (evita vendedor inflando o próprio ranking).
//  - Um diz Sim e o outro Não     → divergência: o caso vai para a equipe do Kiosk em /admin/safety.
//  - Os dois dizem Não            → o negócio não aconteceu (recibo anulado).

export const ASK_AFTER_DAYS = 2;        // quando o assistente começa a perguntar, depois da proposta aceita
export const SELLER_SILENCE_DAYS = 7;   // prazo do vendedor para responder depois do Sim do comprador
export const REFUSAL_ALERT = 3;         // recusas (Não ou silêncio) em 90 dias que geram alerta para o admin
export const REFUSAL_WINDOW_DAYS = 90;

export const ANSWERS = ["YES", "NO", "NOT_YET"] as const;
export type Answer = (typeof ANSWERS)[number];

export type DealState =
  | "PENDING"        // falta resposta
  | "CONFIRMED"      // os dois disseram Sim
  | "BUYER_VERIFIED" // só o comprador; vendedor em silêncio por 7 dias; provas do chat
  | "DISPUTED"       // respostas diferentes: equipe do Kiosk decide
  | "ADMIN_CONFIRMED"
  | "VOID";          // não aconteceu (os dois disseram Não, ou o admin decidiu)

export type DealCheckFields = {
  buyerConfirmedAt: Date | null;
  sellerConfirmedAt: Date | null;
  buyerAnswer?: string | null;
  sellerAnswer?: string | null;
  buyerAnsweredAt?: Date | null;
  offerId?: string | null;
  resolution?: string | null;
};

const DAY = 864e5;

/** Resposta efetiva de cada lado (recibos antigos só têm a data de confirmação). */
export function answers(d: DealCheckFields) {
  const buyer = (d.buyerAnswer ?? (d.buyerConfirmedAt ? "YES" : null)) as Answer | null;
  const seller = (d.sellerAnswer ?? (d.sellerConfirmedAt ? "YES" : null)) as Answer | null;
  return { buyer, seller };
}

export function dealState(d: DealCheckFields, now = new Date()): DealState {
  if (d.resolution === "HAPPENED") return "ADMIN_CONFIRMED";
  if (d.resolution === "DID_NOT_HAPPEN") return "VOID";
  const { buyer, seller } = answers(d);
  if (buyer === "YES" && seller === "YES") return "CONFIRMED";
  if ((buyer === "YES" && seller === "NO") || (buyer === "NO" && seller === "YES")) return "DISPUTED";
  if (buyer === "NO" && seller === "NO") return "VOID";
  // Silêncio do vendedor: só vale quando há proposta aceita no chat (prova do combinado).
  const since = d.buyerAnsweredAt ?? d.buyerConfirmedAt;
  if (buyer === "YES" && seller !== "NO" && d.offerId && since && now.getTime() - since.getTime() >= SELLER_SILENCE_DAYS * DAY)
    return "BUYER_VERIFIED";
  return "PENDING";
}

/** Recibo fechado: ninguém muda mais a resposta (só o admin, numa divergência). */
export const isFinal = (s: DealState) => s === "CONFIRMED" || s === "ADMIN_CONFIRMED" || s === "VOID";

/** Quem pode avaliar. Confirmação de um lado só nunca libera avaliação a favor do vendedor. */
export function canReview(d: DealCheckFields & { buyerId: string; sellerId: string }, userId: string | null | undefined, now = new Date()) {
  if (!userId) return null;
  const s = dealState(d, now);
  if (s === "CONFIRMED") return userId === d.buyerId || userId === d.sellerId ? ("BOTH" as const) : null;
  if (s === "ADMIN_CONFIRMED") return userId === d.buyerId || userId === d.sellerId ? ("ADMIN" as const) : null;
  if (s === "BUYER_VERIFIED") return userId === d.buyerId ? ("BUYER_CHAT" as const) : null;
  return null;
}

/** Dias que faltam para o vendedor responder (depois do Sim do comprador). */
export function sellerDaysLeft(d: DealCheckFields, now = new Date()) {
  const since = d.buyerAnsweredAt ?? d.buyerConfirmedAt;
  if (!since) return null;
  return Math.max(0, Math.ceil((since.getTime() + SELLER_SILENCE_DAYS * DAY - now.getTime()) / DAY));
}

/** O assistente já deve perguntar? (alguns dias depois da proposta aceita) */
export const assistantDue = (acceptedAt: Date | null | undefined, now = new Date()) =>
  !!acceptedAt && now.getTime() - acceptedAt.getTime() >= ASK_AFTER_DAYS * DAY;
