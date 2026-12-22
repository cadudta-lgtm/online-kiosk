// Arquivos enviados (fotos dos anúncios e documentos da verificação).
// Na Cloudflare: bucket R2 privado (binding UPLOADS), com os mesmos caminhos. O @vercel/blob só é carregado fora dela.
// Na Vercel: Vercel Blob num armazenamento PRIVADO (BLOB_READ_WRITE_TOKEN, criado ao ligar o store ao projeto).
//  - Fotos de anúncio e de avaliação: servidas a todos por /photo/listings/... (com cache longo na CDN).
//  - Documentos e selfies: só o admin vê, por /admin/doc/ids/... (checa ADMIN_EMAILS a cada pedido).
// Sem token (testes locais): grava em .uploads/ no disco.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cloudflare } from "./cloudflare";

export type UploadKind = "listing" | "id" | "review";
export const FOLDER: Record<UploadKind, string> = { listing: "listings", id: "ids", review: "reviews" };
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // a Vercel aceita até 4,5 MB por pedido

const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const LOCAL_DIR = path.join(process.cwd(), ".uploads");

/** Caminho seguro: pasta/usuário/arquivo.ext, só letras, números, - e _. */
export const SAFE_PATH = /^(listings|ids|reviews)\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.(jpg|png|webp)$/;

export function sniffImage(buf: Uint8Array): { ext: "jpg" | "png" | "webp"; type: string } | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return { ext: "png", type: "image/png" };
  if (String.fromCharCode(...buf.slice(0, 4)) === "RIFF" && String.fromCharCode(...buf.slice(8, 12)) === "WEBP") return { ext: "webp", type: "image/webp" };
  return null;
}

export async function saveFile(pathname: string, data: Uint8Array, contentType: string) {
  const cf = cloudflare();
  if (cf) {
    // onlyIf: nunca sobrescreve um arquivo existente (put devolve null).
    const saved = await cf.env.UPLOADS.put(pathname, data, { httpMetadata: { contentType }, onlyIf: { etagDoesNotMatch: "*" } });
    if (!saved) throw new Error("File already exists");
    return;
  }
  if (useBlob()) {
    const { put } = await import("@vercel/blob");
    await put(pathname, Buffer.from(data), { access: "private", contentType, addRandomSuffix: false, allowOverwrite: false });
    return;
  }
  const file = path.join(LOCAL_DIR, pathname);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, data);
}

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Devolve o arquivo para ser enviado ao navegador, ou null se não existir. */
export async function readFileStream(pathname: string): Promise<{ body: ReadableStream | Uint8Array; type: string } | null> {
  if (!SAFE_PATH.test(pathname)) return null;
  const type = TYPES[pathname.split(".").pop()!];
  const cf = cloudflare();
  if (cf) {
    const obj = await cf.env.UPLOADS.get(pathname);
    return obj ? { body: obj.body, type } : null;
  }
  if (useBlob()) {
    const { get } = await import("@vercel/blob");
    const res = await get(pathname, { access: "private" }).catch(() => null);
    if (!res || !res.stream) return null;
    return { body: res.stream, type };
  }
  try {
    return { body: new Uint8Array(await readFile(path.join(LOCAL_DIR, pathname))), type };
  } catch {
    return null;
  }
}

/** Fotos de anúncio são guardadas no anúncio como /photo/listings/<usuário>/<arquivo>. */
export const photoUrl = (pathname: string) => `/photo/${pathname}`;
export const isOwnListingPhoto = (url: string, userId: string) =>
  url.startsWith(`/photo/listings/${userId}/`) && SAFE_PATH.test(url.slice("/photo/".length));
export const isOwnReviewPhoto = (url: string, userId: string) =>
  url.startsWith(`/photo/reviews/${userId}/`) && SAFE_PATH.test(url.slice("/photo/".length));
export const isOwnIdFile = (pathname: string, userId: string) =>
  pathname.startsWith(`ids/${userId}/`) && SAFE_PATH.test(pathname);
