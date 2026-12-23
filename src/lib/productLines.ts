// Linhas especiais na descrição do produto (tipo de página "cosmetics"), escritas pelo próprio dono:
//   Brand: Natura        -> a marca, acima do nome
//   Was: $65             -> preço antigo riscado e o desconto
//   Photo: Natura        -> crédito da foto de campanha, na página do produto
//   Course: Churrasco    -> parte do cardápio (restaurantes, tema "brasa")
//   Say: pee-KAHN-ya     -> como se fala o nome do prato
//   From: Brazil         -> país de origem (lojas com vitrine por país, tema "world")
//   Kind: Sweets         -> prateleira da loja, usada nos filtros (q: "kind: sweets")
// Elas saem do texto e viram parte do cartão. Nenhuma mudança no banco.

const LINE = /^[ \t]*(brand|was|photo|from|kind|course|say):[ \t]*(.+?)[ \t]*$/gim;

export type ProductLines = { brand?: string; wasCents?: number; credit?: string; from?: string; course?: string; say?: string; text: string };

export function productLines(description: string): ProductLines {
  const out: ProductLines = { text: description.replace(LINE, "").replace(/\n{3,}/g, "\n\n").trim() };
  for (const [, key, value] of description.matchAll(LINE)) {
    if (/^brand$/i.test(key)) out.brand = value;
    else if (/^photo$/i.test(key)) out.credit = value;
    else if (/^course$/i.test(key)) out.course = value;
    else if (/^say$/i.test(key)) out.say = value;
    else if (/^from$/i.test(key)) out.from = value;
    else if (/^kind$/i.test(key)) continue; // só para os filtros
    else {
      const cents = Math.round(Number(value.replace(/[^\d.]/g, "")) * 100);
      if (cents > 0) out.wasCents = cents;
    }
  }
  return out;
}

/** Desconto em %, só quando o preço antigo é mesmo maior. */
export const discount = (priceCents: number, wasCents?: number) =>
  wasCents && priceCents > 0 && wasCents > priceCents ? Math.round((1 - priceCents / wasCents) * 100) : 0;

/**
 * Enquadramento da foto no fim do endereço, depois de "#":
 *   crop=x,y,w  recorte quadrado (em %: canto esquerdo, topo e largura)
 *   pos=75,50   ponto da foto que fica no centro;  mpos = o mesmo no banner do celular
 *   fit=42,46   foto larga em quadro quadrado: mostra inteira a faixa que começa em 42% e tem 46% da largura (sem cortar logos nem pessoas)
 *   top=50a9c7  cor do alto da foto, que completa o quadro acima dela
 *   bg=7a0d2a   cor do fundo da foto: ela entra no banner, e o fundo continua nessa cor
 *   hero=1      foto recortada (fundo transparente) que vira a capa do restaurante (tema "brasa")
 */
export function framing(src: string) {
  const [url, hash = ""] = src.split("#");
  const p = new URLSearchParams(hash);
  const nums = (k: string) => (p.get(k) ?? "").split(",").map(Number).filter((n) => Number.isFinite(n) && n >= 0 && n <= 100);
  const at = (k: string) => { const n = nums(k); return p.has(k) && n.length === 2 ? `${n[0]}% ${n[1]}%` : undefined; };
  const c = p.has("crop") ? nums("crop") : [];
  const fit = p.has("fit") ? nums("fit") : [];
  const hex = (v: string | null) => (v && /^[0-9a-f]{6}$/i.test(v) ? `#${v}` : undefined);
  return {
    url,
    pos: at("pos"),
    mpos: at("mpos"),
    hero: p.has("hero"),
    fit: fit.length === 2 && fit[1] > 0 ? { x: fit[0], w: fit[1] } : undefined,
    top: hex(p.get("top")),
    crop: c.length === 3 && c[2] > 0 && c[2] < 100 ? { x: c[0], y: c[1], w: c[2] } : undefined,
    bg: hex(p.get("bg")),
  };
}
