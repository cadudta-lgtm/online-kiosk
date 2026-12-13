export function formatPrice(cents: number) {
  return (cents / 100).toLocaleString("en-NZ", { style: "currency", currency: "NZD" });
}

export function stars(avg: number) {
  const full = Math.round(avg);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

export function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "loja";
}

/** Garante que um link externo tenha https:// */
export function externalUrl(u?: string | null) {
  if (!u) return null;
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
}
