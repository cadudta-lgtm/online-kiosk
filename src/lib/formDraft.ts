// Rascunho do formulário guardado no navegador (sessionStorage) quando o site é
// atualizado no meio do preenchimento: a página recarrega e os campos voltam.
const key = () => `kiosk-draft:${location.pathname}`;

export type Draft = Record<string, string[]>;

export function saveDraft(fd: FormData) {
  const d: Draft = {};
  fd.forEach((v, k) => { if (typeof v === "string") (d[k] ??= []).push(v); });
  try { sessionStorage.setItem(key(), JSON.stringify(d)); } catch {}
}

export function readDraft(): Draft | null {
  try {
    const raw = sessionStorage.getItem(key());
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try { sessionStorage.removeItem(key()); } catch {}
}
