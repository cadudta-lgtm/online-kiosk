"use client";

import "./PhotoUpload.css";
import { useEffect, useRef, useState } from "react";
import { readDraft } from "@/lib/formDraft";

type Kind = "listing" | "id" | "review";
type Item = { key: string; preview: string; url?: string; error?: string; progress: boolean };

/** Reduz a foto no navegador (lado maior até `max` px, JPEG) para subir rápido até no 4G. */
async function compress(file: File, max: number, quality: number): Promise<Blob> {
  if (!file.type.startsWith("image/") && !/\.(heic|heif)$/i.test(file.name)) throw new Error("not-image");
  let bmp: ImageBitmap | HTMLImageElement;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Safari antigo: carrega por <img>
    const url = URL.createObjectURL(file);
    try {
      bmp = await new Promise<HTMLImageElement>((ok, fail) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = fail;
        i.src = url;
      });
    } catch {
      throw new Error("unreadable");
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }
  const w0 = bmp.width, h0 = bmp.height;
  const scale = Math.min(1, max / Math.max(w0, h0));
  const w = Math.round(w0 * scale), h = Math.round(h0 * scale);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff"; // PNG transparente vira fundo branco
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  let q = quality;
  for (;;) {
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", q));
    if (!blob) throw new Error("unreadable");
    if (blob.size <= 3.5 * 1024 * 1024 || q < 0.5) return blob;
    q -= 0.12;
  }
}

async function uploadOne(file: File, kind: Kind): Promise<string> {
  const blob = await compress(file, kind === "id" ? 2200 : 1600, kind === "id" ? 0.88 : 0.82);
  const fd = new FormData();
  fd.set("kind", kind);
  fd.set("file", blob, "photo.jpg");
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.url) throw new Error(json.error || "Upload failed. Please try again.");
  return json.url as string;
}

const friendly = (e: unknown) => {
  const m = e instanceof Error ? e.message : "";
  if (m === "not-image") return "That file isn't a photo.";
  if (m === "unreadable") return "We couldn't open this photo. Try another one, or take a screenshot of it.";
  return m || "Upload failed. Please try again.";
};

/** Zona de soltar arquivos (computador) + botões de câmera e galeria (celular). */
function DropZone({ onFiles, multiple, capture, label, hint }: {
  onFiles: (f: File[]) => void; multiple: boolean; capture: "environment" | "user"; label: string; hint?: string;
}) {
  const gallery = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const take = (list: FileList | null) => { if (list?.length) onFiles(Array.from(list)); };
  return (
    <div
      className={`dropzone${over ? " over" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
    >
      <strong>{label}</strong>
      {hint && <small className="muted">{hint}</small>}
      <div className="dropzone-buttons">
        <button type="button" className="btn-accent" onClick={() => camera.current?.click()}>📷 Take photo</button>
        <button type="button" className="btn-line" onClick={() => gallery.current?.click()}>🖼️ Choose from {multiple ? "gallery / files" : "gallery / file"}</button>
      </div>
      <small className="muted dropzone-drag">…or drag and drop {multiple ? "photos" : "a photo"} here</small>
      <input ref={gallery} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
      <input ref={camera} type="file" accept="image/*" capture={capture} hidden onChange={(e) => { take(e.target.files); e.target.value = ""; }} />
    </div>
  );
}

/** Várias fotos (anúncio). Guarda os endereços no campo escondido `name`, um por linha, na ordem mostrada. */
export function PhotoUploader({ name, min, max, initial = [], kind = "listing", label, hint }: {
  name: string; min: number; max: number; initial?: string[]; kind?: "listing" | "review"; label?: string; hint?: string;
}) {
  const [items, setItems] = useState<Item[]>(() => initial.map((u, i) => ({ key: `init${i}`, preview: u, url: u, progress: false })));
  const [note, setNote] = useState("");
  // Volta as fotos já enviadas se a página recarregou por causa de uma atualização do site.
  useEffect(() => {
    const saved = readDraft()?.[name]?.[0];
    if (saved) setItems(saved.split("\n").filter(Boolean).map((u, i) => ({ key: `draft${i}`, preview: u, url: u, progress: false })));
  }, [name]);
  useEffect(() => () => items.forEach((i) => i.preview.startsWith("blob:") && URL.revokeObjectURL(i.preview)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const add = async (files: File[]) => {
    setNote("");
    const room = max - items.length;
    if (room <= 0) return setNote(`You can add up to ${max} photos.`);
    if (files.length > room) setNote(`Only the first ${room} were added (max ${max} photos).`);
    const fresh = files.slice(0, room).map((f) => ({ file: f, item: { key: Math.random().toString(36).slice(2), preview: URL.createObjectURL(f), progress: true } as Item }));
    setItems((cur) => [...cur, ...fresh.map((x) => x.item)]);
    // 3 envios de cada vez
    const queue = [...fresh];
    const worker = async () => {
      for (let x = queue.shift(); x; x = queue.shift()) {
        const { file, item } = x;
        try {
          const url = await uploadOne(file, kind);
          setItems((cur) => cur.map((i) => (i.key === item.key ? { ...i, url, progress: false } : i)));
        } catch (e) {
          setItems((cur) => cur.map((i) => (i.key === item.key ? { ...i, error: friendly(e), progress: false } : i)));
        }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
  };

  const remove = (key: string) => setItems((cur) => cur.filter((i) => i.key !== key));
  const makeCover = (key: string) => setItems((cur) => [...cur.filter((i) => i.key === key), ...cur.filter((i) => i.key !== key)]);
  const done = items.filter((i) => i.url);
  const uploading = items.some((i) => i.progress);

  // Bloqueia o envio do anúncio antes de ir ao servidor se faltar foto ou ainda estiver subindo.
  const box = useRef<HTMLDivElement>(null);
  const check = useRef({ count: 0, uploading: false });
  check.current = { count: done.length, uploading };
  useEffect(() => {
    const form = box.current?.closest("form");
    if (!form) return;
    const guard = (e: Event) => {
      const { count, uploading } = check.current;
      const msg = uploading
        ? "Your photos are still uploading. Please wait a moment and try again."
        : count < min ? `Add at least ${min} photos to publish (you have ${count}).` : "";
      if (!msg) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      setNote(msg);
      box.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    form.addEventListener("submit", guard);
    return () => form.removeEventListener("submit", guard);
  }, [min]);

  return (
    <div className="uploader" ref={box}>
      <DropZone onFiles={add} multiple capture="environment" label={label ?? `Photos (at least ${min}, up to ${max})`} hint={hint ?? "The first photo is the cover. Tip: use good light and show every side."} />
      {items.length > 0 && (
        <ul className="thumbs">
          {items.map((i, n) => (
            <li key={i.key} className={i.error ? "bad" : ""}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={i.preview} alt={`Photo ${n + 1}`} />
              {n === 0 && !i.error && kind === "listing" && <span className="thumb-tag">Cover</span>}
              {i.progress && <span className="thumb-state">Uploading…</span>}
              {i.error && <span className="thumb-state">{i.error}</span>}
              <div className="thumb-actions">
                {n > 0 && i.url && kind === "listing" && <button type="button" onClick={() => makeCover(i.key)}>Make cover</button>}
                <button type="button" onClick={() => remove(i.key)} aria-label={`Remove photo ${n + 1}`}>✕</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {min > 0 ? (
        <small className={done.length >= min ? "ok-text" : "muted"}>
          {uploading ? "Uploading… please wait. " : ""}{done.length} of {min} required photos{done.length >= min ? " ✓" : ""}
        </small>
      ) : (
        <small className="muted">{uploading ? "Uploading… please wait. " : ""}{done.length} of {max} photos</small>
      )}
      {note && <small className="error-text">{note}</small>}
      <input type="hidden" name={name} value={done.map((i) => i.url).join("\n")} />
    </div>
  );
}

/** Uma foto (frente/verso do documento, selfie). Guarda o caminho privado no campo `name`. */
export function SingleUpload({ name, label, hint, selfie = false }: { name: string; label: string; hint?: string; selfie?: boolean }) {
  const [item, setItem] = useState<Item | null>(null);
  useEffect(() => {
    const saved = readDraft()?.[name]?.[0];
    if (saved) setItem({ key: "draft", preview: "", url: saved, progress: false });
  }, [name]);
  const add = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const it: Item = { key: Math.random().toString(36).slice(2), preview: URL.createObjectURL(f), progress: true };
    setItem(it);
    try {
      const url = await uploadOne(f, "id");
      setItem((cur) => (cur?.key === it.key ? { ...it, url, progress: false } : cur));
    } catch (e) {
      setItem((cur) => (cur?.key === it.key ? { ...it, error: friendly(e), progress: false } : cur));
    }
  };
  return (
    <div className="uploader single">
      {item ? (
        <div className={`single-preview${item.error ? " bad" : ""}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {item.preview ? <img src={item.preview} alt={label} /> : <span className="single-placeholder">✓</span>}
          <div>
            <strong>{label}</strong>
            <small className={item.error ? "error-text" : item.url ? "ok-text" : "muted"}>
              {item.progress ? "Uploading…" : item.error ?? "Uploaded ✓ (only the Kiosk team can see it)"}
            </small>
            <button type="button" className="btn-line" onClick={() => setItem(null)}>Change photo</button>
          </div>
        </div>
      ) : (
        <DropZone onFiles={add} multiple={false} capture={selfie ? "user" : "environment"} label={label} hint={hint} />
      )}
      <input type="hidden" name={name} value={item?.url ?? ""} />
    </div>
  );
}

/** Fotos do documento. Passaporte não tem verso: só a página da foto + selfie. */
export function IdUploads() {
  const [passport, setPassport] = useState(false);
  useEffect(() => {
    const sel = document.querySelector<HTMLSelectElement>('select[name="idType"]');
    if (!sel) return;
    const on = () => setPassport(sel.value === "PASSPORT");
    on();
    sel.addEventListener("change", on);
    return () => sel.removeEventListener("change", on);
  }, []);
  return (
    <>
      <SingleUpload
        name="docFrontUrl"
        label={passport ? "Passport – photo page" : "Driver licence – front"}
        hint={passport ? "Open the passport at the page with your photo. All corners visible, no glare." : "Place it on a dark surface, all 4 corners visible, no glare."}
      />
      {!passport && <SingleUpload name="docBackUrl" label="Driver licence – back" />}
      <SingleUpload name="selfieUrl" label={`Selfie holding your ${passport ? "passport" : "licence"}`} hint="Your face and the document must both be clear." selfie />
    </>
  );
}
