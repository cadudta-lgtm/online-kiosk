import { createHash, randomInt } from "node:crypto";

// Sem letras/números que se confundem (0/O, 1/I/L).
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** Código antifraude no formato KSK-XXXX-XXXX. */
export function newDealCode() {
  const part = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `KSK-${part()}-${part()}`;
}

/** Impressão digital das mensagens da conversa no momento do recibo. */
export function evidenceHash(messages: { id: string; senderId: string; body: string; createdAt: Date }[]) {
  const h = createHash("sha256");
  for (const m of messages) h.update(`${m.id}|${m.senderId}|${m.createdAt.toISOString()}|${m.body}\n`);
  return h.digest("hex");
}

export function dealStatus(d: { buyerConfirmedAt: Date | null; sellerConfirmedAt: Date | null }) {
  if (d.buyerConfirmedAt && d.sellerConfirmedAt) return "CONFIRMED" as const;
  return "PENDING" as const;
}
