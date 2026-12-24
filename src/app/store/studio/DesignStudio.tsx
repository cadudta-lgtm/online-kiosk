"use client";

import { startTransition, useActionState, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { icons, type LucideIcon } from "lucide-react";
import * as Ph from "@phosphor-icons/react";
import type { Icon as PhIcon } from "@phosphor-icons/react";
import {
  AlignCenter, AlignLeft, AlignRight, ArrowDown, ArrowUp, CaseUpper, ChevronsDown, ChevronsUp, Copy, Download, Image as ImageIcon,
  Italic, LayoutTemplate, Lock, Paintbrush, Redo2, Shapes, Smile, Trash2, Type, Undo2, Unlock,
} from "lucide-react";
import { submitBrandAsset } from "@/lib/branding";
import { FONT_GROUPS, STUDIO_FONTS, fontFamily } from "./studioFonts";
import { FORMATS, INDUSTRIES, PH_WEIGHTS, type PhWeight, allTemplates, blank, shapePath, uid, type Design, type El, type Format, type Shape, type StoreInfo } from "./model";

/** Troca o peso do texto pelo mais próximo que a fonte realmente tem. */
function fixWeights(d: Design): Design {
  return { ...d, els: d.els.map((e) => {
    if (e.t !== "text") return e;
    const ws = STUDIO_FONTS.find((f) => f.id === e.font)?.weights ?? [400];
    const w = ws.reduce((a, b) => (Math.abs(b - (e.weight ?? 400)) < Math.abs(a - (e.weight ?? 400)) ? b : a), ws[0]);
    return { ...e, weight: w };
  }) };
}

const MAX_CHARS = 1_900_000; // ~1,4 MB depois de decodificar (limite do servidor: 1,5 MB)
const KEY = (f: Format) => `kiosk-studio-v1-${f}`;
const KIOSK_COLORS = ["#FF5A1F", "#FFC83D", "#00A896", "#FF2E63", "#2D6BFF", "#14213D", "#111111", "#5b6475", "#ffffff", "#f3ead9"];
const ICON_PICKS = [
  "Store", "ShoppingBag", "ShoppingCart", "Tag", "Gift", "Heart", "Star", "Sparkles", "Sun", "Leaf", "Flower2", "TreePine", "Coffee", "Utensils",
  "Pizza", "Cake", "Wine", "Scissors", "Shirt", "Gem", "Crown", "Camera", "Music", "Brush", "Palette", "Hammer", "Wrench", "Drill", "Paintbrush",
  "Car", "Truck", "Bike", "House", "Key", "Dog", "Cat", "PawPrint", "Baby", "Dumbbell", "Smartphone", "Laptop", "Monitor", "Headphones", "Gamepad2",
  "BookOpen", "GraduationCap", "Stethoscope", "Briefcase", "Zap", "Flame", "Droplet", "Waves", "Mountain", "Anchor", "Plane", "MapPin", "Phone", "Mail", "Globe",
].filter((n) => n in icons);
// Coleção Phosphor (MIT): cada ícone existe como "Nome" e "NomeIcon"; usamos o nome curto.
const PH = Ph as unknown as Record<string, PhIcon>;
const PH_NAMES = Object.keys(PH).filter((k) => `${k}Icon` in PH);
const PH_PICKS = [
  "Storefront", "ShoppingBag", "Tag", "Gift", "Heart", "Star", "Sparkle", "Crown", "Diamond", "Coffee", "ForkKnife", "ChefHat", "Cake", "Wine", "Martini",
  "Scissors", "FlowerLotus", "Flower", "Leaf", "Plant", "Tree", "Sun", "Moon", "Lightning", "Drop", "Fire", "Wrench", "Hammer", "HardHat", "Toolbox",
  "PaintBrush", "PaintRoller", "Palette", "Camera", "Aperture", "MusicNotes", "Microphone", "Car", "Truck", "Bicycle", "House", "Buildings", "Key",
  "PawPrint", "Dog", "Cat", "Barbell", "Heartbeat", "Tooth", "FirstAid", "GraduationCap", "BookOpen", "DeviceMobile", "Laptop", "Cpu", "Globe",
  "MapPin", "Phone", "Envelope", "Handshake", "Briefcase", "Medal", "Trophy", "SealCheck", "Infinity", "Feather", "Anchor", "Mountains", "Waves",
].filter((n) => n in PH);
const WEIGHT_LABEL: Record<PhWeight, string> = { duotone: "Duotone", fill: "Filled", light: "Light", thin: "Thin", regular: "Regular", bold: "Bold" };

const SHAPES: { id: Shape; label: string }[] = [
  { id: "rect", label: "Square" }, { id: "ellipse", label: "Circle" }, { id: "triangle", label: "Triangle" }, { id: "star", label: "Star" },
  { id: "hexagon", label: "Hexagon" }, { id: "arch", label: "Arch" }, { id: "blob", label: "Blob" }, { id: "line", label: "Line" },
  { id: "blob2", label: "Blob 2" }, { id: "blob3", label: "Blob 3" }, { id: "wave", label: "Wave" }, { id: "wave2", label: "Ripple" },
  { id: "cloud", label: "Cloud" }, { id: "heart", label: "Heart" }, { id: "diamond", label: "Diamond" }, { id: "pentagon", label: "Pentagon" },
  { id: "octagon", label: "Octagon" }, { id: "plus", label: "Plus" }, { id: "arrow", label: "Arrow" }, { id: "chevron", label: "Chevron" },
  { id: "bubble", label: "Speech bubble" }, { id: "seal", label: "Seal" }, { id: "burst", label: "Burst" }, { id: "sparkle", label: "Sparkle" },
  { id: "ribbon", label: "Ribbon" }, { id: "drop", label: "Drop" }, { id: "leaf", label: "Leaf" }, { id: "halfcircle", label: "Half circle" },
  { id: "quarter", label: "Quarter circle" }, { id: "parallelogram", label: "Slant" }, { id: "frame", label: "Frame" }, { id: "donut", label: "Ring" },
];

/* Tabler (7 mil ícones, MIT): carregado só quando precisa, para não pesar a página. */
type TbIcon = React.ComponentType<{ size?: number; stroke?: number; color?: string; style?: React.CSSProperties }>;
let TB: Record<string, TbIcon> | null = null;
let tbLoading: Promise<void> | null = null;
function loadTabler() { return (tbLoading ??= import("@tabler/icons-react").then((m) => { TB = m.icons as unknown as Record<string, TbIcon>; })); }
const TB_PICKS = [
  "IconChefHat", "IconToolsKitchen2", "IconCoffee", "IconPizza", "IconCake", "IconGlassFull", "IconScissors", "IconBrush", "IconHammer", "IconTool",
  "IconBuildingStore", "IconShoppingBag", "IconTag", "IconDiamond", "IconCrown", "IconStar", "IconStarFilled", "IconHeart", "IconHeartFilled", "IconLeaf",
  "IconPlant2", "IconFlower", "IconSun", "IconMoon", "IconBolt", "IconFlame", "IconDroplet", "IconSparkles", "IconCamera", "IconPalette",
  "IconMusic", "IconMicrophone2", "IconCar", "IconTruck", "IconBike", "IconHome", "IconBuilding", "IconKey", "IconPaw", "IconDog",
  "IconCat", "IconBarbell", "IconHeartbeat", "IconDental", "IconStethoscope", "IconSchool", "IconBook", "IconDeviceMobile", "IconDeviceLaptop", "IconCpu",
  "IconWorld", "IconMapPin", "IconPhone", "IconMail", "IconBrandWhatsapp", "IconBrandInstagram", "IconBrandFacebook", "IconBrandTiktok", "IconBrandLinkedin", "IconWorldWww",
  "IconQrcode", "IconAward", "IconTrophy", "IconRosette", "IconShieldCheck", "IconCertificate", "IconRocket", "IconAnchor", "IconMountain", "IconWaveSine",
];

type Tab = "templates" | "text" | "shapes" | "icons" | "images" | "background";
type Drag =
  | { mode: "move"; sx: number; sy: number; orig: El; start: Design }
  | { mode: "resize"; sx: number; sy: number; hx: number; hy: number; orig: El; start: Design }
  | { mode: "rotate"; cx: number; cy: number; orig: El; start: Design };

/* ---------- Desenho na tela (DOM) ---------- */

function ElView({ el }: { el: El }) {
  if (el.t === "text") {
    return (
      <div data-txt={el.id} className="st-text" style={{
        fontFamily: fontFamily(el.font ?? "poppins"), fontSize: el.size, fontWeight: el.weight, fontStyle: el.italic ? "italic" : "normal",
        textAlign: el.align, letterSpacing: el.spacing, lineHeight: el.lineH, color: el.color, textTransform: el.upper ? "uppercase" : "none",
      }}>{el.text || " "}</div>
    );
  }
  if (el.t === "image") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={el.src} alt="" draggable={false} style={{ width: "100%", height: "100%", objectFit: el.fit ?? "cover", borderRadius: `${el.round ?? 0}%` }} />;
  }
  if (el.t === "icon" && el.lib === "ph") {
    const P = PH[el.icon ?? "Star"] ?? PH.Star;
    return <P size={el.w} color={el.color} weight={el.iconStyle ?? "duotone"} style={{ display: "block", width: el.w, height: el.h }} />;
  }
  if (el.t === "icon" && el.lib === "tb") {
    const T = TB?.[el.icon ?? "IconStar"];
    if (!T) return <div style={{ width: el.w, height: el.h }} />;
    return <T size={el.w} color={el.color} stroke={el.iconW ?? 2} style={{ display: "block", width: el.w, height: el.h }} />;
  }
  if (el.t === "icon") {
    const Icon = (icons as Record<string, LucideIcon>)[el.icon ?? "Star"] ?? icons.Star;
    return <Icon width={el.w} height={el.h} color={el.color} strokeWidth={el.iconW ?? 2} style={{ display: "block" }} />;
  }
  const { w, h } = el, sw = el.strokeW ?? 0, stroke = sw > 0 ? el.stroke : "none";
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} xmlns="http://www.w3.org/2000/svg" style={{ display: "block", overflow: "visible" }}>
      {el.shape === "rect" || el.shape === "line" ? (
        <rect x={sw / 2} y={sw / 2} width={Math.max(0, w - sw)} height={Math.max(0, h - sw)} rx={Math.min(el.radius ?? 0, w / 2, h / 2)} fill={el.color} stroke={stroke} strokeWidth={sw} />
      ) : el.shape === "ellipse" ? (
        <ellipse cx={w / 2} cy={h / 2} rx={Math.max(0, w / 2 - sw / 2)} ry={Math.max(0, h / 2 - sw / 2)} fill={el.color} stroke={stroke} strokeWidth={sw} />
      ) : (
        <path d={shapePath(el.shape ?? "rect", w, h)} fillRule="evenodd" fill={el.color} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      )}
    </svg>
  );
}

function bgCss(d: Design): React.CSSProperties {
  if (d.bg.type === "solid") return { background: d.bg.c1 };
  if (d.bg.type === "gradient") return { background: `linear-gradient(${d.bg.angle}deg, ${d.bg.c1}, ${d.bg.c2})` };
  return {};
}

function Page({ d, onDown, stageRef }: { d: Design; onDown?: (e: React.PointerEvent, el: El) => void; stageRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div ref={stageRef} className={`st-page ${d.bg.type === "none" ? "is-clear" : ""}`} style={{ width: d.w, height: d.h, ...bgCss(d) }}>
      {d.els.map((el) => (
        <div key={el.id} data-el={el.id} className={`st-el ${el.locked ? "is-locked" : ""}`}
          style={{ left: el.x, top: el.y, width: el.t === "text" ? undefined : el.w, height: el.t === "text" ? undefined : el.h, transform: `rotate(${el.rot}deg)`, opacity: el.op }}
          onPointerDown={onDown ? (e) => onDown(e, el) : undefined}>
          <ElView el={el} />
        </div>
      ))}
    </div>
  );
}

function Thumb({ d, label, onPick }: { d: Design; label: string; onPick: () => void }) {
  const box = 100, s = Math.min(box / d.w, box / d.h);
  return (
    <button type="button" className="st-thumb" onClick={onPick} title={label}>
      <div style={{ width: d.w * s, height: d.h * s, overflow: "hidden" }}>
        <div style={{ transform: `scale(${s})`, transformOrigin: "0 0", pointerEvents: "none" }}><Page d={d} /></div>
      </div>
      <span>{label}</span>
    </button>
  );
}

/* ---------- Exportar para imagem (canvas) ---------- */

function loadImg(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

async function renderCanvas(d: Design, stage: HTMLElement, scale: number) {
  const c = document.createElement("canvas");
  c.width = Math.round(d.w * scale); c.height = Math.round(d.h * scale);
  const ctx = c.getContext("2d")!;
  ctx.scale(scale, scale);
  if (d.bg.type === "solid") { ctx.fillStyle = d.bg.c1; ctx.fillRect(0, 0, d.w, d.h); }
  if (d.bg.type === "gradient") {
    const a = (d.bg.angle * Math.PI) / 180, dx = Math.sin(a), dy = -Math.cos(a);
    const half = (Math.abs(d.w * dx) + Math.abs(d.h * dy)) / 2;
    const g = ctx.createLinearGradient(d.w / 2 - dx * half, d.h / 2 - dy * half, d.w / 2 + dx * half, d.h / 2 + dy * half);
    g.addColorStop(0, d.bg.c1); g.addColorStop(1, d.bg.c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, d.w, d.h);
  }
  await Promise.all(d.els.filter((e) => e.t === "text").map((e) => document.fonts.load(`${e.italic ? "italic " : ""}${e.weight} ${e.size}px ${fontFamily(e.font ?? "")}`).catch(() => null)));
  for (const el of d.els) {
    ctx.save();
    ctx.globalAlpha = el.op;
    ctx.translate(el.x + el.w / 2, el.y + el.h / 2);
    ctx.rotate((el.rot * Math.PI) / 180);
    if (el.t === "text") {
      ctx.font = `${el.italic ? "italic " : ""}${el.weight} ${el.size}px ${fontFamily(el.font ?? "")}`;
      ctx.fillStyle = el.color ?? "#000";
      ctx.textAlign = el.align ?? "left";
      ctx.textBaseline = "middle";
      if ("letterSpacing" in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = `${el.spacing ?? 0}px`;
      const lines = (el.upper ? (el.text ?? "").toUpperCase() : el.text ?? "").split("\n");
      const lh = (el.size ?? 40) * (el.lineH ?? 1.2);
      const ax = el.align === "center" ? 0 : el.align === "right" ? el.w / 2 - (el.spacing ?? 0) : -el.w / 2;
      lines.forEach((line, i) => ctx.fillText(line, ax + (el.align === "center" ? -(el.spacing ?? 0) / 2 : 0), -el.h / 2 + (i + 0.5) * lh));
    } else if (el.t === "image" && el.src) {
      const img = await loadImg(el.src);
      const r = ((el.round ?? 0) / 100) * Math.min(el.w, el.h);
      ctx.beginPath(); ctx.roundRect(-el.w / 2, -el.h / 2, el.w, el.h, r); ctx.clip();
      const k = el.fit === "contain" ? Math.min(el.w / img.width, el.h / img.height) : Math.max(el.w / img.width, el.h / img.height);
      ctx.drawImage(img, -img.width * k / 2, -img.height * k / 2, img.width * k, img.height * k);
    } else {
      const svg = stage.querySelector(`[data-el="${el.id}"] svg`);
      if (svg) {
        const clone = svg.cloneNode(true) as SVGElement;
        clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        clone.setAttribute("width", String(el.w)); clone.setAttribute("height", String(el.h));
        clone.setAttribute("style", `color:${el.color}`);
        const img = await loadImg(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(clone.outerHTML)}`);
        ctx.drawImage(img, -el.w / 2, -el.h / 2, el.w, el.h);
      }
    }
    ctx.restore();
  }
  return c;
}

async function shrinkFile(file: File, max = 1200): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImg(url);
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return file.type === "image/png" ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.9);
  } finally { URL.revokeObjectURL(url); }
}

/* ---------- Controles ---------- */

function Colors({ value, onChange, extra }: { value?: string; onChange: (c: string) => void; extra: string[] }) {
  const list = [...new Set([...extra, ...KIOSK_COLORS])].slice(0, 18);
  return (
    <div className="st-colors">
      {list.map((c) => <button key={c} type="button" aria-label={`Colour ${c}`} className={value?.toLowerCase() === c.toLowerCase() ? "on" : ""} style={{ background: c }} onClick={() => onChange(c)} />)}
      <label className="st-picker" title="Any colour"><input type="color" value={/^#[0-9a-f]{6}$/i.test(value ?? "") ? value : "#000000"} onChange={(e) => onChange(e.target.value)} /></label>
    </div>
  );
}

function Range({ label, value, min, max, step = 1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="st-range"><span>{label}<b>{Math.round(value * 100) / 100}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

/* ---------- Editor ---------- */

export function DesignStudio({ store, initialFormat, logoUrl }: { store: StoreInfo; initialFormat: Format; logoUrl: string | null }) {
  const [format, setFormat] = useState<Format>(initialFormat);
  const [design, setDesign] = useState<Design>(() => blank(initialFormat));
  const [sel, setSel] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("templates");
  const [iconQuery, setIconQuery] = useState("");
  const [iconLib, setIconLib] = useState<"ph" | "tb" | "lucide">("ph");
  const [tbReady, setTbReady] = useState(!!TB);
  const [iconWeight, setIconWeight] = useState<PhWeight>("duotone");
  const [guides, setGuides] = useState<{ v: boolean; h: boolean }>({ v: false, h: false });
  const [scale, setScale] = useState(0.5);
  const [busy, setBusy] = useState(false);
  const [, histTick] = useState(0);
  const designRef = useRef(design); designRef.current = design;
  const hist = useRef<{ past: Design[]; future: Design[]; key: string; at: number }>({ past: [], future: [], key: "", at: 0 });
  const drag = useRef<Drag | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const [state, dispatch, saving] = useActionState(submitBrandAsset, undefined);

  const [tplGroup, setTplGroup] = useState("all");
  const [tplShown, setTplShown] = useState(24);
  const logos = useMemo(() => allTemplates("LOGO", store).map((t) => ({ ...t, d: fixWeights(t.d) })), [store]);
  const cards = useMemo(() => allTemplates("CARD", store).map((t) => ({ ...t, d: fixWeights(t.d) })), [store]);
  const templates = (format === "LOGO" ? logos : cards).filter((t) => tplGroup === "all" || t.group === tplGroup);

  // Carrega o rascunho salvo neste navegador (ou o primeiro modelo).
  useEffect(() => {
    let d: Design | null = null;
    try { d = JSON.parse(localStorage.getItem(KEY(format)) ?? "null"); } catch { /* rascunho inválido */ }
    setDesign(d?.els ? d : (format === "LOGO" ? logos : cards)[0].d);
    setSel(null);
    hist.current = { past: [], future: [], key: "", at: 0 };
  }, [format, logos, cards]);
  useEffect(() => {
    const t = setTimeout(() => { try { localStorage.setItem(KEY(design.format), JSON.stringify(design)); } catch { /* cheio */ } }, 400);
    return () => clearTimeout(t);
  }, [design]);

  // Ajusta o zoom para caber na área do editor.
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const fit = () => setScale(Math.min((el.clientWidth - 32) / design.w, (el.clientHeight - 32) / design.h));
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, [design.w, design.h]);

  // Mede os textos na tela e guarda largura/altura (mantendo o alinhamento no lugar).
  const measure = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let changed = false;
    const els = designRef.current.els.map((el) => {
      if (el.t !== "text") return el;
      const n = stage.querySelector<HTMLElement>(`[data-txt="${el.id}"]`);
      if (!n) return el;
      const w = n.offsetWidth, h = n.offsetHeight;
      if (Math.abs(w - el.w) < 0.5 && Math.abs(h - el.h) < 0.5) return el;
      changed = true;
      const dx = el.align === "center" ? (el.w - w) / 2 : el.align === "right" ? el.w - w : 0;
      return { ...el, x: el.x + dx, w, h };
    });
    if (changed) setDesign((d) => ({ ...d, els }));
  }, []);
  useLayoutEffect(measure, [design, measure]);
  useEffect(() => { document.fonts.ready.then(measure); }, [measure]);

  const commit = useCallback((next: Design, key = "") => {
    const h = hist.current, now = Date.now();
    if (!(key && key === h.key && now - h.at < 700)) { h.past.push(designRef.current); if (h.past.length > 80) h.past.shift(); }
    h.future = []; h.key = key; h.at = now;
    setDesign(next); histTick((x) => x + 1);
  }, []);
  const undo = useCallback(() => {
    const h = hist.current, prev = h.past.pop();
    if (!prev) return;
    h.future.push(designRef.current); h.key = "";
    setDesign(prev); histTick((x) => x + 1);
  }, []);
  const redo = useCallback(() => {
    const h = hist.current, next = h.future.pop();
    if (!next) return;
    h.past.push(designRef.current); h.key = "";
    setDesign(next); histTick((x) => x + 1);
  }, []);

  const selected = design.els.find((e) => e.id === sel) ?? null;
  const patch = (p: Partial<El>, key?: string) => selected && commit({ ...design, els: design.els.map((e) => (e.id === selected.id ? { ...e, ...p } : e)) }, key ? `${selected.id}:${key}` : "");
  const add = (el: Omit<El, "id" | "x" | "y" | "rot" | "op"> & Partial<El>) => {
    const full: El = { id: uid(), rot: 0, op: 1, x: design.w / 2 - el.w / 2, y: design.h / 2 - el.h / 2, ...el } as El;
    commit({ ...design, els: [...design.els, full] });
    setSel(full.id);
  };
  const remove = useCallback(() => { if (!sel) return; commit({ ...designRef.current, els: designRef.current.els.filter((e) => e.id !== sel) }); setSel(null); }, [sel, commit]);
  const duplicate = useCallback(() => {
    const el = designRef.current.els.find((e) => e.id === sel);
    if (!el) return;
    const copy = { ...el, id: uid(), x: el.x + 24, y: el.y + 24, locked: false };
    commit({ ...designRef.current, els: [...designRef.current.els, copy] }); setSel(copy.id);
  }, [sel, commit]);
  const reorder = (to: "up" | "down" | "front" | "back") => {
    if (!selected) return;
    const els = design.els.filter((e) => e.id !== selected.id), i = design.els.indexOf(selected);
    const at = to === "front" ? els.length : to === "back" ? 0 : to === "up" ? Math.min(els.length, i + 1) : Math.max(0, i - 1);
    els.splice(at, 0, selected);
    commit({ ...design, els });
  };

  // Teclado: apagar, setas, desfazer/refazer, duplicar.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (mod && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
      if (mod && e.key.toLowerCase() === "d") { e.preventDefault(); duplicate(); return; }
      if (!sel) return;
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); remove(); return; }
      if (e.key === "Escape") { setSel(null); return; }
      const step = e.shiftKey ? 10 : 1;
      const mv: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (mv[e.key]) {
        e.preventDefault();
        const d = designRef.current;
        commit({ ...d, els: d.els.map((x) => (x.id === sel && !x.locked ? { ...x, x: x.x + mv[e.key][0], y: x.y + mv[e.key][1] } : x)) }, `${sel}:nudge`);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sel, undo, redo, duplicate, remove, commit]);

  // Arrastar, redimensionar e girar.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const g = drag.current;
      if (!g) return;
      const d = designRef.current, o = g.orig;
      let next: El = o;
      if (g.mode === "move") {
        let x = o.x + (e.clientX - g.sx) / scale, y = o.y + (e.clientY - g.sy) / scale;
        const snapV = Math.abs(x + o.w / 2 - d.w / 2) < 8 / scale, snapH = Math.abs(y + o.h / 2 - d.h / 2) < 8 / scale;
        if (snapV) x = d.w / 2 - o.w / 2;
        if (snapH) y = d.h / 2 - o.h / 2;
        setGuides({ v: snapV, h: snapH });
        next = { ...o, x, y };
      } else if (g.mode === "rotate") {
        let deg = (Math.atan2(e.clientY - g.cy, e.clientX - g.cx) * 180) / Math.PI + 90;
        deg = ((deg % 360) + 360) % 360;
        for (const s of [0, 45, 90, 135, 180, 225, 270, 315, 360]) if (Math.abs(deg - s) < 4) deg = s % 360;
        next = { ...o, rot: Math.round(deg) };
      } else {
        const r = (o.rot * Math.PI) / 180, cos = Math.cos(r), sin = Math.sin(r);
        const wx = (e.clientX - g.sx) / scale, wy = (e.clientY - g.sy) / scale;
        const lx = wx * cos + wy * sin, ly = -wx * sin + wy * cos;
        let w = o.w + g.hx * lx, h = o.h + g.hy * ly;
        const ratio = g.hx !== 0 && g.hy !== 0 && o.t !== "shape";
        if (ratio || o.t === "text") {
          const k = Math.max(0.05, g.hx && g.hy ? Math.max(w / o.w, h / o.h) : g.hx ? w / o.w : h / o.h);
          w = o.w * k; h = o.h * k;
        }
        w = Math.max(8, w); h = Math.max(8, h);
        // Mantém fixo o canto (ou lado) oposto ao que está sendo puxado.
        const ax = (-g.hx * o.w) / 2, ay = (-g.hy * o.h) / 2;
        const awx = o.x + o.w / 2 + ax * cos - ay * sin, awy = o.y + o.h / 2 + ax * sin + ay * cos;
        const nx = (-g.hx * w) / 2, ny = (-g.hy * h) / 2;
        const cxN = awx - (nx * cos - ny * sin), cyN = awy - (nx * sin + ny * cos);
        next = { ...o, w, h, x: cxN - w / 2, y: cyN - h / 2 };
        if (o.t === "text") next.size = Math.max(6, Math.round((o.size ?? 40) * (w / o.w) * 10) / 10);
      }
      setDesign({ ...d, els: d.els.map((x) => (x.id === o.id ? next : x)) });
    };
    const up = () => {
      const g = drag.current;
      if (!g) return;
      drag.current = null;
      setGuides({ v: false, h: false });
      if (designRef.current !== g.start) { hist.current.past.push(g.start); hist.current.future = []; hist.current.key = ""; histTick((x) => x + 1); }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
  }, [scale]);

  const onElDown = (e: React.PointerEvent, el: El) => {
    e.stopPropagation();
    setSel(el.id);
    if (el.locked) return;
    drag.current = { mode: "move", sx: e.clientX, sy: e.clientY, orig: el, start: designRef.current };
  };
  const onHandle = (e: React.PointerEvent, hx: number, hy: number) => {
    e.stopPropagation();
    if (!selected || selected.locked) return;
    drag.current = { mode: "resize", sx: e.clientX, sy: e.clientY, hx, hy, orig: selected, start: designRef.current };
  };
  const onRotate = (e: React.PointerEvent) => {
    e.stopPropagation();
    if (!selected || selected.locked || !stageRef.current) return;
    const b = stageRef.current.getBoundingClientRect();
    drag.current = { mode: "rotate", cx: b.left + (selected.x + selected.w / 2) * scale, cy: b.top + (selected.y + selected.h / 2) * scale, orig: selected, start: designRef.current };
  };

  const used = useMemo(() => [store.color, ...new Set(design.els.map((e) => e.color).filter((c): c is string => !!c && c.length === 7))], [design.els, store.color]);

  async function exportImage(forSave: boolean) {
    if (!stageRef.current) return null;
    setSel(null);
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    const d = designRef.current;
    const c = await renderCanvas(d, stageRef.current, forSave && d.format === "LOGO" ? 0.8 : forSave ? 1 : 2);
    if (!forSave) return c.toDataURL("image/png");
    let out = d.format === "CARD" && d.bg.type !== "none" ? c.toDataURL("image/jpeg", 0.92) : c.toDataURL("image/png");
    if (out.length > MAX_CHARS) { const webp = c.toDataURL("image/webp", 0.9); out = webp.startsWith("data:image/webp") ? webp : c.toDataURL("image/jpeg", 0.85); }
    return out;
  }
  async function download() {
    setBusy(true);
    try {
      const url = await exportImage(false);
      if (!url) return;
      const a = document.createElement("a");
      a.href = url; a.download = `${store.name.replace(/[^\w-]+/g, "-").toLowerCase()}-${format === "LOGO" ? "logo" : "business-card"}.png`; a.click();
    } finally { setBusy(false); }
  }
  async function save() {
    setBusy(true);
    try {
      const image = await exportImage(true);
      if (!image) return;
      const fd = new FormData();
      fd.set("kind", format); fd.set("source", "EDITOR"); fd.set("image", image);
      startTransition(() => dispatch(fd));
    } finally { setBusy(false); }
  }

  const needTabler = iconLib === "tb" || design.els.some((e) => e.lib === "tb");
  useEffect(() => { if (needTabler && !tbReady) loadTabler().then(() => setTbReady(true)).catch(() => null); }, [needTabler, tbReady]);

  const filteredIcons = useMemo(() => {
    const q = iconQuery.trim().toLowerCase().replace(/\s+/g, "");
    if (iconLib === "tb") {
      if (!tbReady || !TB) return [];
      const tb = TB;
      if (!q) return TB_PICKS.filter((n) => n in tb);
      return Object.keys(tb).filter((n) => n.toLowerCase().includes(q)).slice(0, 72);
    }
    if (!q) return iconLib === "ph" ? PH_PICKS : ICON_PICKS;
    return (iconLib === "ph" ? PH_NAMES : Object.keys(icons)).filter((n) => n.toLowerCase().includes(q)).slice(0, 72);
  }, [iconQuery, iconLib, tbReady]);

  const TABS: { id: Tab; label: string; Icon: LucideIcon }[] = [
    { id: "templates", label: "Templates", Icon: LayoutTemplate }, { id: "text", label: "Text", Icon: Type }, { id: "shapes", label: "Shapes", Icon: Shapes },
    { id: "icons", label: "Icons", Icon: Smile }, { id: "images", label: "Images", Icon: ImageIcon }, { id: "background", label: "Background", Icon: Paintbrush },
  ];

  return (
    <div className="studio">
      <div className="st-top">
        <div className="st-formats" role="tablist">
          {(Object.keys(FORMATS) as Format[]).map((f) => (
            <button key={f} role="tab" aria-selected={format === f} className={format === f ? "on" : ""} onClick={() => setFormat(f)}>{FORMATS[f].label}</button>
          ))}
        </div>
        <div className="st-actions">
          <button className="st-ibtn" onClick={undo} disabled={!hist.current.past.length} aria-label="Undo" title="Undo (Ctrl+Z)"><Undo2 size={18} /></button>
          <button className="st-ibtn" onClick={redo} disabled={!hist.current.future.length} aria-label="Redo" title="Redo (Ctrl+Shift+Z)"><Redo2 size={18} /></button>
          <button className="btn-line" onClick={download} disabled={busy}><Download size={16} /> Download PNG</button>
          <button className="btn-accent" onClick={save} disabled={busy || saving}>{saving ? "Saving…" : format === "LOGO" ? "Use as my logo" : "Use as my business card"}</button>
        </div>
      </div>
      {state?.error && <p className="error" role="alert">{state.error}</p>}
      {state?.ok && <p className="ok" role="status">{state.ok}</p>}

      <div className="st-body">
        <aside className="st-side">
          <nav className="st-tabs">
            {TABS.map(({ id, label, Icon }) => (
              <button key={id} className={tab === id ? "on" : ""} onClick={() => setTab(id)}><Icon size={20} /><span>{label}</span></button>
            ))}
          </nav>
          <div className="st-panel">
            {tab === "templates" && (
              <>
                <p className="muted">{(format === "LOGO" ? logos : cards).length} designs made with your store name. Pick one and change anything.</p>
                <select value={tplGroup} onChange={(e) => { setTplGroup(e.target.value); setTplShown(24); }} aria-label="Type of business">
                  <option value="all">All types of business</option>
                  <option value="general">General</option>
                  {INDUSTRIES.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}
                </select>
                <div className="st-grid">
                  {templates.slice(0, tplShown).map((t) => <Thumb key={t.label} d={t.d} label={t.label} onPick={() => { commit(structuredClone(t.d)); setSel(null); }} />)}
                </div>
                {templates.length > tplShown && <button className="btn-line" onClick={() => setTplShown((n) => n + 24)}>Show more designs ({templates.length - tplShown} more)</button>}
                <button className="btn-text" onClick={() => { commit(blank(format)); setSel(null); }}>Start from a blank page</button>
              </>
            )}
            {tab === "text" && (
              <div className="stack">
                <button className="st-add st-add-h1" onClick={() => add({ t: "text", text: "Add a heading", w: 10, h: 10, font: "poppins", size: format === "LOGO" ? 110 : 64, weight: 800, align: "center", lineH: 1.1, spacing: 0, color: "#14213D" })}>Add a heading</button>
                <button className="st-add st-add-h2" onClick={() => add({ t: "text", text: "Add a subheading", w: 10, h: 10, font: "poppins", size: format === "LOGO" ? 60 : 38, weight: 600, align: "center", lineH: 1.15, spacing: 0, color: "#14213D" })}>Add a subheading</button>
                <button className="st-add" onClick={() => add({ t: "text", text: "Add a little bit of body text", w: 10, h: 10, font: "inter", size: format === "LOGO" ? 40 : 28, weight: 400, align: "center", lineH: 1.3, spacing: 0, color: "#333333" })}>Add body text</button>
                <h4>Your details</h4>
                {[store.name, store.tagline, store.phone, store.email, store.website || store.url].filter(Boolean).map((t) => (
                  <button key={t} className="st-chip" onClick={() => add({ t: "text", text: t, w: 10, h: 10, font: "inter", size: 34, weight: 400, align: "center", lineH: 1.2, spacing: 0, color: "#14213D" })}>{t}</button>
                ))}
                <h4>Font combos</h4>
                {[["playfair", "lora", "Elegant"], ["anton", "montserrat", "LOUD"], ["pacifico", "poppins", "Friendly"], ["bebas", "inter", "MODERN"]].map(([a, b, label]) => (
                  <button key={label} className="st-combo" onClick={() => {
                    const h1: El = { id: uid(), t: "text", text: store.name, x: 0, y: design.h / 2 - 90, w: 10, h: 10, rot: 0, op: 1, font: a, size: format === "LOGO" ? 110 : 70, weight: STUDIO_FONTS.find((f) => f.id === a)!.weights.at(-1), align: "center", lineH: 1.1, spacing: 0, color: "#14213D" };
                    const h2: El = { id: uid(), t: "text", text: store.tagline || "Find us on Kiosk", x: 0, y: design.h / 2 + 40, w: 10, h: 10, rot: 0, op: 1, font: b, size: format === "LOGO" ? 44 : 30, weight: 400, align: "center", lineH: 1.2, spacing: 2, color: "#5b6475" };
                    // x provisório: o texto é medido na tela e fica centralizado em seguida.
                    commit({ ...design, els: [...design.els, { ...h1, x: design.w / 2 - 5 }, { ...h2, x: design.w / 2 - 5 }] });
                  }}>
                    <b style={{ fontFamily: fontFamily(a) }}>{label}</b><small style={{ fontFamily: fontFamily(b) }}>with a matching subtitle</small>
                  </button>
                ))}
              </div>
            )}
            {tab === "shapes" && (
              <div className="st-grid st-grid-4">
                {SHAPES.map((s) => (
                  <button key={s.id} className="st-tile" title={s.label} onClick={() => add({ t: "shape", shape: s.id, w: s.id === "line" ? 300 : 260, h: s.id === "line" ? 10 : 260, color: store.color, radius: s.id === "line" ? 5 : 0, strokeW: 0, stroke: "#111111" })}>
                    <ElView el={{ id: s.id, t: "shape", shape: s.id, x: 0, y: 0, w: 44, h: s.id === "line" ? 6 : 44, rot: 0, op: 1, color: "#14213D", radius: s.id === "line" ? 3 : 0 }} />
                  </button>
                ))}
              </div>
            )}
            {tab === "icons" && (
              <>
                <div className="st-seg">
                  <button className={iconLib === "ph" ? "on" : ""} onClick={() => setIconLib("ph")}>Premium</button>
                  <button className={iconLib === "tb" ? "on" : ""} onClick={() => setIconLib("tb")}>Extra 7,000</button>
                  <button className={iconLib === "lucide" ? "on" : ""} onClick={() => setIconLib("lucide")}>Line</button>
                </div>
                {iconLib === "ph" && (
                  <div className="st-weights">
                    {PH_WEIGHTS.map((w) => <button key={w} className={iconWeight === w ? "on" : ""} onClick={() => setIconWeight(w)}>{WEIGHT_LABEL[w]}</button>)}
                  </div>
                )}
                <input className="st-search" placeholder={iconLib === "ph" ? "Search 1,500 premium icons in 6 styles" : iconLib === "tb" ? "Search 7,000 icons (outline and filled)" : "Search 2,000+ line icons"} value={iconQuery} onChange={(e) => setIconQuery(e.target.value)} />
                <div className="st-grid st-grid-5">
                  {filteredIcons.map((n) => {
                    if (iconLib === "ph") {
                      const P = PH[n];
                      return <button key={n} className="st-tile" title={n} onClick={() => add({ t: "icon", lib: "ph", iconStyle: iconWeight, icon: n, w: 220, h: 220, color: store.color })}><P size={30} weight={iconWeight} /></button>;
                    }
                    if (iconLib === "tb") {
                      const T = TB?.[n];
                      if (!T) return null;
                      return <button key={n} className="st-tile" title={n.replace(/^Icon/, "")} onClick={() => add({ t: "icon", lib: "tb", icon: n, w: 220, h: 220, color: store.color, iconW: 1.6 })}><T size={28} stroke={1.6} /></button>;
                    }
                    const Icon = (icons as Record<string, LucideIcon>)[n];
                    return <button key={n} className="st-tile" title={n} onClick={() => add({ t: "icon", icon: n, w: 220, h: 220, color: store.color, iconW: 2 })}><Icon size={28} strokeWidth={1.8} /></button>;
                  })}
                </div>
                {iconLib === "tb" && !tbReady && <p className="muted">Loading 7,000 icons…</p>}
                {!filteredIcons.length && (iconLib !== "tb" || tbReady) && <p className="muted">No icons found. Try another word in English.</p>}
              </>
            )}
            {tab === "images" && (
              <div className="stack">
                <label className="st-add st-upload">Upload a photo or image
                  <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={async (e) => {
                    const f = e.target.files?.[0]; e.target.value = "";
                    if (!f) return;
                    const src = await shrinkFile(f);
                    const img = await loadImg(src), k = Math.min(1, (design.w * 0.6) / img.width, (design.h * 0.6) / img.height);
                    add({ t: "image", src, w: img.width * k, h: img.height * k, fit: "cover", round: 0 });
                  }} />
                </label>
                <small className="muted">Only use photos and images that belong to you or your business.</small>
                {store.qr && <button className="st-add" onClick={() => add({ t: "image", src: store.qr, w: 200, h: 200, fit: "contain", round: 0 })}>Add my store QR code</button>}
                {logoUrl && format === "CARD" && <button className="st-add" onClick={() => add({ t: "image", src: logoUrl, w: 200, h: 200, fit: "contain", round: 0 })}>Add my current logo</button>}
              </div>
            )}
            {tab === "background" && (
              <div className="stack">
                <div className="st-seg">
                  {(["solid", "gradient", ...(format === "LOGO" ? ["none"] : [])] as const).map((t) => (
                    <button key={t} className={design.bg.type === t ? "on" : ""} onClick={() => commit({ ...design, bg: { ...design.bg, type: t as Design["bg"]["type"] } })}>{t === "none" ? "Transparent" : t === "solid" ? "Colour" : "Gradient"}</button>
                  ))}
                </div>
                {design.bg.type !== "none" && <><h4>{design.bg.type === "gradient" ? "From" : "Colour"}</h4><Colors value={design.bg.c1} extra={used} onChange={(c) => commit({ ...design, bg: { ...design.bg, c1: c } }, "bg1")} /></>}
                {design.bg.type === "gradient" && (
                  <>
                    <h4>To</h4><Colors value={design.bg.c2} extra={used} onChange={(c) => commit({ ...design, bg: { ...design.bg, c2: c } }, "bg2")} />
                    <Range label="Angle" value={design.bg.angle} min={0} max={360} onChange={(v) => commit({ ...design, bg: { ...design.bg, angle: v } }, "bga")} />
                  </>
                )}
                {design.bg.type === "none" && <p className="muted">A transparent logo looks great on any colour. It&apos;s the best choice for most logos.</p>}
              </div>
            )}
          </div>
        </aside>

        <div className="st-stage-wrap" ref={wrapRef} onPointerDown={() => setSel(null)}>
          <div className="st-stage" style={{ width: design.w * scale, height: design.h * scale }}>
            <div style={{ transform: `scale(${scale})`, transformOrigin: "0 0", width: design.w, height: design.h, position: "relative" }}>
              <Page d={design} onDown={onElDown} stageRef={stageRef} />
              {guides.v && <div className="st-guide st-guide-v" style={{ left: design.w / 2 }} />}
              {guides.h && <div className="st-guide st-guide-h" style={{ top: design.h / 2 }} />}
            </div>
            {selected && (
              <div className={`st-sel ${selected.locked ? "is-locked" : ""}`} style={{ left: selected.x * scale, top: selected.y * scale, width: selected.w * scale, height: selected.h * scale, transform: `rotate(${selected.rot}deg)` }}
                onPointerDown={(e) => onElDown(e, selected)} onDoubleClick={() => { if (selected.t === "text") textRef.current?.focus(); }}>
                {!selected.locked && (
                  <>
                    {[[-1, -1], [1, -1], [-1, 1], [1, 1], ...(selected.t === "text" ? [] : [[0, -1], [0, 1], [-1, 0], [1, 0]])].map(([hx, hy]) => (
                      <span key={`${hx}${hy}`} className={`st-h ${hx && hy ? "st-h-c" : hx ? "st-h-x" : "st-h-y"}`} style={{ left: `${(hx + 1) * 50}%`, top: `${(hy + 1) * 50}%` }} onPointerDown={(e) => onHandle(e, hx, hy)} />
                    ))}
                    <span className="st-rot" onPointerDown={onRotate} title="Rotate">⟳</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <aside className="st-props">
          {selected ? (
            <div className="stack">
              <div className="st-row">
                <button className="st-ibtn" onClick={() => reorder("front")} title="Bring to front" aria-label="Bring to front"><ChevronsUp size={18} /></button>
                <button className="st-ibtn" onClick={() => reorder("up")} title="Forward" aria-label="Forward"><ArrowUp size={18} /></button>
                <button className="st-ibtn" onClick={() => reorder("down")} title="Backward" aria-label="Backward"><ArrowDown size={18} /></button>
                <button className="st-ibtn" onClick={() => reorder("back")} title="Send to back" aria-label="Send to back"><ChevronsDown size={18} /></button>
                <button className="st-ibtn" onClick={() => patch({ locked: !selected.locked })} title={selected.locked ? "Unlock" : "Lock"} aria-label={selected.locked ? "Unlock" : "Lock"}>{selected.locked ? <Lock size={18} /> : <Unlock size={18} />}</button>
                <button className="st-ibtn" onClick={duplicate} title="Duplicate (Ctrl+D)" aria-label="Duplicate"><Copy size={18} /></button>
                <button className="st-ibtn danger" onClick={remove} title="Delete" aria-label="Delete"><Trash2 size={18} /></button>
              </div>
              {selected.t === "text" && (
                <>
                  <textarea ref={textRef} rows={2} value={selected.text} onChange={(e) => patch({ text: e.target.value }, "text")} />
                  <select value={selected.font} onChange={(e) => { const f = STUDIO_FONTS.find((x) => x.id === e.target.value)!; patch({ font: f.id, weight: f.weights.includes(selected.weight ?? 0) ? selected.weight : f.weights.at(-1) }); }}>
                    {FONT_GROUPS.map((g) => (
                      <optgroup key={g} label={g}>
                        {STUDIO_FONTS.filter((f) => f.group === g).map((f) => <option key={f.id} value={f.id} style={{ fontFamily: f.family }}>{f.label}</option>)}
                      </optgroup>
                    ))}
                  </select>
                  <div className="st-row">
                    <select value={selected.weight} onChange={(e) => patch({ weight: Number(e.target.value) })} aria-label="Weight">
                      {STUDIO_FONTS.find((f) => f.id === selected.font)?.weights.map((w) => <option key={w} value={w}>{w >= 800 ? "Extra bold" : w >= 600 ? "Bold" : "Regular"}</option>)}
                    </select>
                    <button className={`st-ibtn ${selected.italic ? "on" : ""}`} onClick={() => patch({ italic: !selected.italic })} aria-label="Italic"><Italic size={18} /></button>
                    <button className={`st-ibtn ${selected.upper ? "on" : ""}`} onClick={() => patch({ upper: !selected.upper })} aria-label="Uppercase" title="UPPERCASE"><CaseUpper size={18} /></button>
                    {(["left", "center", "right"] as const).map((a) => {
                      const I = a === "left" ? AlignLeft : a === "center" ? AlignCenter : AlignRight;
                      return <button key={a} className={`st-ibtn ${selected.align === a ? "on" : ""}`} onClick={() => patch({ align: a })} aria-label={`Align ${a}`}><I size={18} /></button>;
                    })}
                  </div>
                  <Range label="Size" value={selected.size ?? 40} min={8} max={400} onChange={(v) => patch({ size: v }, "size")} />
                  <Range label="Letter spacing" value={selected.spacing ?? 0} min={-10} max={40} onChange={(v) => patch({ spacing: v }, "sp")} />
                  <Range label="Line height" value={selected.lineH ?? 1.2} min={0.8} max={2.5} step={0.05} onChange={(v) => patch({ lineH: v }, "lh")} />
                </>
              )}
              {selected.t === "image" && (
                <>
                  <div className="st-seg">
                    {(["cover", "contain"] as const).map((f) => <button key={f} className={selected.fit === f ? "on" : ""} onClick={() => patch({ fit: f })}>{f === "cover" ? "Fill" : "Fit"}</button>)}
                  </div>
                  <Range label="Round corners" value={selected.round ?? 0} min={0} max={50} onChange={(v) => patch({ round: v }, "round")} />
                </>
              )}
              {selected.t !== "image" && <><h4>Colour</h4><Colors value={selected.color} extra={used} onChange={(c) => patch({ color: c }, "color")} /></>}
              {selected.t === "shape" && (
                <>
                  {(selected.shape === "rect" || selected.shape === "line") && <Range label="Round corners" value={selected.radius ?? 0} min={0} max={300} onChange={(v) => patch({ radius: v }, "rad")} />}
                  <Range label="Border" value={selected.strokeW ?? 0} min={0} max={40} onChange={(v) => patch({ strokeW: v }, "sw")} />
                  {(selected.strokeW ?? 0) > 0 && <Colors value={selected.stroke} extra={used} onChange={(c) => patch({ stroke: c }, "stroke")} />}
                  <button className="btn-text" onClick={() => patch({ color: "#00000000", strokeW: Math.max(4, selected.strokeW ?? 0) })}>Outline only</button>
                </>
              )}
              {selected.t === "icon" && selected.lib === "ph" && (
                <div className="st-weights">
                  {PH_WEIGHTS.map((w) => <button key={w} className={(selected.iconStyle ?? "duotone") === w ? "on" : ""} onClick={() => patch({ iconStyle: w })}>{WEIGHT_LABEL[w]}</button>)}
                </div>
              )}
              {selected.t === "icon" && selected.lib !== "ph" && <Range label="Line thickness" value={selected.iconW ?? 2} min={0.5} max={4} step={0.1} onChange={(v) => patch({ iconW: v }, "iw")} />}
              <Range label="Transparency" value={Math.round((1 - selected.op) * 100)} min={0} max={90} onChange={(v) => patch({ op: 1 - v / 100 }, "op")} />
              <Range label="Rotation" value={selected.rot} min={0} max={359} onChange={(v) => patch({ rot: v }, "rot")} />
              <div className="st-row">
                <button className="btn-line" onClick={() => patch({ x: design.w / 2 - selected.w / 2 })}>Centre across</button>
                <button className="btn-line" onClick={() => patch({ y: design.h / 2 - selected.h / 2 })}>Centre down</button>
              </div>
            </div>
          ) : (
            <div className="stack">
              <h3>Layers</h3>
              <ol className="st-layers">
                {[...design.els].reverse().map((el) => (
                  <li key={el.id}><button onClick={() => setSel(el.id)}>
                    <span className="st-layer-kind">{el.t === "text" ? <Type size={14} /> : el.t === "icon" ? <Smile size={14} /> : el.t === "image" ? <ImageIcon size={14} /> : <Shapes size={14} />}</span>
                    <span>{el.t === "text" ? el.text : el.t === "icon" ? el.icon : el.t === "image" ? "Image" : el.shape}</span>
                    {el.locked && <Lock size={12} />}
                  </button></li>
                ))}
              </ol>
              {!design.els.length && <p className="muted">Empty page. Add text, shapes or icons from the left.</p>}
              <p className="muted st-tips">Tips: click to select, drag to move, pull the corners to resize and the ⟳ handle to rotate. Double-click a text to edit it. Ctrl+Z undoes, Ctrl+D duplicates, Delete removes. Your design is kept on this device until you save it.</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
