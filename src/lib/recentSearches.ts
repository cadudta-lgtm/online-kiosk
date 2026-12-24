// Buscas recentes do comprador, guardadas só no navegador dele (sem conta nem servidor).
const KEY = "kiosk_recent_searches";
const MAX = 10;

export function readSearches(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function rememberSearch(q: string) {
  const term = q.trim().slice(0, 80);
  if (!term) return;
  try {
    const next = [term, ...readSearches().filter((x) => x.toLowerCase() !== term.toLowerCase())].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
}

export function clearSearches() {
  try { localStorage.removeItem(KEY); } catch {}
}
