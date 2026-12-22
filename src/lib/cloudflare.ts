// Acesso aos recursos da Cloudflare (banco via Hyperdrive, fotos no R2).
// Fora da Cloudflare (Vercel, next dev, scripts) devolve null, e o site usa o caminho de sempre.
// O OpenNext guarda o contexto de cada pedido neste símbolo global.

type R2Object = { body: ReadableStream };
type R2Bucket = {
  get(key: string): Promise<R2Object | null>;
  put(key: string, data: Uint8Array, opts: { httpMetadata: { contentType: string }; onlyIf: { etagDoesNotMatch: string } }): Promise<unknown | null>;
};
export type CloudflareContext = {
  env: { HYPERDRIVE: { connectionString: string }; UPLOADS: R2Bucket; DB_SCHEMA?: string };
  ctx: object;
};

export function cloudflare(): CloudflareContext | null {
  return (globalThis as Record<symbol, unknown>)[Symbol.for("__cloudflare-context__")] as CloudflareContext | undefined ?? null;
}
