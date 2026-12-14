"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { submitBrandAsset } from "@/lib/branding";
import { STORE_PALETTE } from "@/lib/categories";
import { LOGO_FONTS } from "./fonts";
import { LOGO_ICONS } from "./icons";

type Kind = "LOGO" | "CARD";
type Source = "UPLOAD" | "EDITOR" | "CANVA";

const MAX_CHARS = 1_900_000; // ~1,4 MB depois de decodificar o base64

/** Envia a imagem (data URL) para a fila de aprovação e mostra o resultado. */
function useSend() {
  const [state, dispatch, pending] = useActionState(submitBrandAsset, undefined);
  const send = (kind: Kind, source: Source, image: string) => {
    const fd = new FormData();
    fd.set("kind", kind);
    fd.set("source", source);
    fd.set("image", image);
    startTransition(() => dispatch(fd));
  };
  const feedback = (
    <>
      {state?.error && <p className="error" role="alert">{state.error}</p>}
      {state?.ok && <p className="ok" role="status">{state.ok}</p>}
    </>
  );
  return { send, pending, feedback };
}

/** Lê o arquivo, reduz no navegador e devolve um data URL leve (PNG para logo, JPEG para cartão). */
async function shrink(file: File, kind: Kind): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const max = kind === "LOGO" ? 800 : 1600;
    const scale = Math.min(1, max / Math.max(img.naturalWidth || max, img.naturalHeight || max));
    const w = Math.max(1, Math.round((img.naturalWidth || max) * scale));
    const h = Math.max(1, Math.round((img.naturalHeight || max) * scale));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    if (kind === "CARD") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(img, 0, 0, w, h);
    let out = kind === "LOGO" ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.88);
    if (out.length > MAX_CHARS) {
      const webp = c.toDataURL("image/webp", 0.9); // alguns navegadores não geram WEBP e devolvem PNG
      if (webp.startsWith("data:image/webp") && webp.length <= MAX_CHARS) return webp;
      ctx.globalCompositeOperation = "destination-over";
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, w, h);
      out = c.toDataURL("image/jpeg", 0.8);
    }
    return out;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Escolher um arquivo do computador/celular, ver a prévia e mandar para aprovação. */
export function Uploader({ kind, source, cta }: { kind: Kind; source: Source; cta: string }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const { send, pending, feedback } = useSend();
  return (
    <div className="uploader">
      <label className={`dropzone ${kind === "CARD" ? "dropzone-card" : ""}`}>
        {preview ? <img src={preview} alt="Preview" /> : <span><b>Choose a file</b><small>PNG, JPG or WEBP{kind === "LOGO" ? " · square works best" : ""}</small></span>}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            setErr(null);
            if (!f) return;
            if (f.size > 15 * 1024 * 1024) { setErr("That file is over 15 MB. Please pick a smaller one."); return; }
            try { setPreview(await shrink(f, kind)); } catch { setErr("We couldn't read that image. Try a PNG or JPG."); }
          }}
        />
      </label>
      {err && <p className="error" role="alert">{err}</p>}
      {feedback}
      <button type="button" className="btn-accent" disabled={!preview || pending} onClick={() => preview && send(kind, source, preview)}>
        {pending ? "Sending…" : cta}
      </button>
    </div>
  );
}

const SHAPES = [["circle", "Circle"], ["rounded", "Rounded"], ["square", "Square"], ["awning", "Market awning"], ["none", "No background"]] as const;
type Shape = (typeof SHAPES)[number][0];
const LIGHTS = ["#FFFFFF", "#F6F0E6", "#FCE7A8", "#FBE2D8", "#E0EDE4", "#DCEBFA"];

type Design = { text: string; tagline: string; font: string; icon: string; shape: Shape; bg: string; fg: string };

const SIZE = 600;

/** Desenha o logo no canvas. É o mesmo desenho da prévia e do arquivo enviado. */
function draw(ctx: CanvasRenderingContext2D, d: Design) {
  const font = LOGO_FONTS.find((f) => f.id === d.font) ?? LOGO_FONTS[0];
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.save();
  // Fundo
  ctx.fillStyle = d.bg;
  ctx.beginPath();
  if (d.shape === "circle") ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 4, 0, Math.PI * 2);
  else if (d.shape === "rounded" || d.shape === "awning") ctx.roundRect(4, 4, SIZE - 8, SIZE - 8, 110);
  else if (d.shape === "square") ctx.rect(0, 0, SIZE, SIZE);
  if (d.shape !== "none") ctx.fill();
  if (d.shape === "awning") {
    // Toldo listrado com recorte em ondas, como o do Kiosk
    ctx.save();
    ctx.clip();
    const band = 92, stripe = 60;
    for (let x = 0, i = 0; x < SIZE; x += stripe, i++) {
      ctx.fillStyle = i % 2 ? d.bg : d.fg;
      ctx.fillRect(x, 0, stripe, band);
      ctx.beginPath();
      ctx.arc(x + stripe / 2, band, stripe / 2, 0, Math.PI);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();

  // Ícone e textos
  const icon = LOGO_ICONS[d.icon]?.d;
  const hasText = d.text.trim().length > 0;
  const hasTag = d.tagline.trim().length > 0;
  const top = d.shape === "awning" ? 130 : 0;
  const area = SIZE - top;
  const maxW = d.shape === "circle" ? SIZE * 0.66 : SIZE * 0.78;
  const iconSize = icon ? (hasText ? 150 : 280) : 0;
  let textSize = 0;
  if (hasText) {
    textSize = icon ? 120 : 230;
    ctx.font = `${font.weight} ${textSize}px ${font.family}`;
    while (textSize > 24 && ctx.measureText(d.text).width > maxW) { textSize -= 4; ctx.font = `${font.weight} ${textSize}px ${font.family}`; }
  }
  const tagSize = hasTag ? 38 : 0;
  const gap = 24;
  const block = iconSize + (icon && hasText ? gap : 0) + textSize * 0.85 + (hasTag ? gap + tagSize : 0);
  let y = top + (area - block) / 2;
  ctx.fillStyle = d.fg;
  ctx.strokeStyle = d.fg;
  if (icon) {
    ctx.save();
    ctx.translate((SIZE - iconSize) / 2, y);
    ctx.scale(iconSize / 24, iconSize / 24);
    ctx.lineWidth = 1.9;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(new Path2D(icon));
    ctx.restore();
    y += iconSize + (hasText ? gap : 0);
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  if (hasText) {
    ctx.font = `${font.weight} ${textSize}px ${font.family}`;
    y += textSize * 0.85;
    ctx.fillText(d.text, SIZE / 2, y);
  }
  if (hasTag) {
    let size = tagSize;
    ctx.font = `600 ${size}px ${LOGO_FONTS[1].family}`;
    while (size > 16 && ctx.measureText(d.tagline.toUpperCase()).width > maxW) { size -= 2; ctx.font = `600 ${size}px ${LOGO_FONTS[1].family}`; }
    if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "3px";
    ctx.fillText(d.tagline.toUpperCase(), SIZE / 2, y + gap + size);
  }
}

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words.slice(0, 2).map((w) => w[0]) : [name.slice(0, 2)]).join("").toUpperCase();
}

function Swatches({ value, onChange, colors, label }: { value: string; onChange: (v: string) => void; colors: readonly string[]; label: string }) {
  return (
    <fieldset className="mini-swatches">
      <legend>{label}</legend>
      {colors.map((c) => (
        <button key={c} type="button" aria-label={c} aria-pressed={value.toLowerCase() === c.toLowerCase()} style={{ background: c }} onClick={() => onChange(c)} />
      ))}
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label={`${label}: any colour`} />
    </fieldset>
  );
}

/** Criador de logo simples: iniciais, fonte, ícone, formato e cores. */
export function LogoMaker({ storeName, storeColor }: { storeName: string; storeColor: string }) {
  const [d, setD] = useState<Design>({ text: initials(storeName), tagline: storeName, font: "bold", icon: "none", shape: "circle", bg: storeColor, fg: "#FFFFFF" });
  const [ready, setReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { send, pending, feedback } = useSend();
  const set = <K extends keyof Design>(k: K, v: Design[K]) => setD((p) => ({ ...p, [k]: v }));

  // Espera as fontes carregarem para o desenho sair certo.
  useEffect(() => {
    Promise.all(LOGO_FONTS.map((f) => document.fonts.load(`${f.weight} 80px ${f.family}`))).finally(() => setReady(true));
  }, []);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (ctx) draw(ctx, d);
  }, [d, ready]);

  return (
    <div className="maker">
      <div className="maker-preview">
        <canvas ref={canvas} width={SIZE} height={SIZE} aria-label="Logo preview" />
        <small className="muted">This is exactly how your logo will look.</small>
      </div>
      <div className="maker-controls form">
        <div className="row">
          <label>Logo text<input value={d.text} maxLength={14} onChange={(e) => set("text", e.target.value)} placeholder="e.g. SL" /></label>
          <label>Small line underneath<input value={d.tagline} maxLength={32} onChange={(e) => set("tagline", e.target.value)} placeholder="optional" /></label>
        </div>
        <fieldset className="choice-row">
          <legend>Font</legend>
          {LOGO_FONTS.map((f) => (
            <button key={f.id} type="button" className={f.className} aria-pressed={d.font === f.id} onClick={() => set("font", f.id)}>{f.label}</button>
          ))}
        </fieldset>
        <fieldset className="choice-row">
          <legend>Shape</legend>
          {SHAPES.map(([id, label]) => <button key={id} type="button" aria-pressed={d.shape === id} onClick={() => set("shape", id)}>{label}</button>)}
        </fieldset>
        <fieldset className="icon-row">
          <legend>Icon</legend>
          {Object.entries(LOGO_ICONS).map(([id, ic]) => (
            <button key={id} type="button" title={ic.label} aria-label={ic.label} aria-pressed={d.icon === id} onClick={() => set("icon", id)}>
              {ic.d ? <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={ic.d} /></svg> : "—"}
            </button>
          ))}
        </fieldset>
        <Swatches label="Background colour" value={d.bg} onChange={(v) => set("bg", v)} colors={[...STORE_PALETTE.slice(0, 14), ...LIGHTS]} />
        <Swatches label="Text and icon colour" value={d.fg} onChange={(v) => set("fg", v)} colors={["#FFFFFF", "#111111", ...STORE_PALETTE.slice(0, 10), ...LIGHTS.slice(1)]} />
        {feedback}
        <button type="button" className="btn-accent" disabled={pending || !ready} onClick={() => canvas.current && send("LOGO", "EDITOR", canvas.current.toDataURL("image/png"))}>
          {pending ? "Sending…" : "Use this logo (send for approval)"}
        </button>
      </div>
    </div>
  );
}

/** As três formas de ter um logo, em abas. */
export function LogoTabs({ storeName, storeColor }: { storeName: string; storeColor: string }) {
  const [tab, setTab] = useState<"upload" | "create" | "canva">("upload");
  return (
    <div>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "upload"} onClick={() => setTab("upload")}>I already have a logo</button>
        <button type="button" role="tab" aria-selected={tab === "create"} onClick={() => setTab("create")}>Create one here</button>
        <button type="button" role="tab" aria-selected={tab === "canva"} onClick={() => setTab("canva")}>Design it in Canva</button>
      </div>
      {tab === "upload" && (
        <div className="box stack">
          <p className="muted">Upload the logo you already use. A square image with a plain or transparent background looks best.</p>
          <Uploader kind="LOGO" source="UPLOAD" cta="Send my logo for approval" />
        </div>
      )}
      {tab === "create" && <div className="box"><LogoMaker storeName={storeName} storeColor={storeColor} /></div>}
      {tab === "canva" && (
        <div className="box stack">
          <ol className="steps">
            <li>Open Canva (free account) and pick a logo template you like.</li>
            <li>Change the name and colours, then click <b>Share → Download</b> and choose <b>PNG</b>.</li>
            <li>Come back to this page and upload the file below.</li>
          </ol>
          <div className="row">
            <a className="btn-dark" href="https://www.canva.com/create/logos/" target="_blank" rel="noopener noreferrer">Open Canva logo maker ↗</a>
            <a className="btn-line" href="https://www.canva.com/create/business-cards/" target="_blank" rel="noopener noreferrer">Canva business cards ↗</a>
          </div>
          <Uploader kind="LOGO" source="CANVA" cta="Send my Canva logo for approval" />
        </div>
      )}
    </div>
  );
}
