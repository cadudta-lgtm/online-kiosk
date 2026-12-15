// Modelo de dados do Design Studio (logo e business card). Tudo em pixels do desenho final.
export type Shape = "rect" | "ellipse" | "triangle" | "star" | "hexagon" | "line" | "arch" | "blob"
  | "wave" | "wave2" | "blob2" | "blob3" | "cloud" | "heart" | "diamond" | "pentagon" | "octagon" | "plus" | "arrow" | "chevron"
  | "bubble" | "seal" | "burst" | "sparkle" | "ribbon" | "drop" | "leaf" | "halfcircle" | "quarter" | "parallelogram" | "frame" | "donut";

export type El = {
  id: string;
  t: "text" | "shape" | "icon" | "image";
  x: number; y: number; w: number; h: number;
  rot: number;      // graus
  op: number;       // 0..1
  locked?: boolean;
  // texto
  text?: string; font?: string; size?: number; weight?: number; italic?: boolean;
  align?: "left" | "center" | "right"; spacing?: number; lineH?: number; upper?: boolean;
  // cor (texto, ícone, preenchimento da forma)
  color?: string;
  // forma
  shape?: Shape; radius?: number; stroke?: string; strokeW?: number;
  // ícone
  icon?: string; iconW?: number;
  lib?: "ph" | "tb"; iconStyle?: PhWeight; // "ph" = Phosphor (6 estilos); "tb" = Tabler (7 mil, MIT); sem lib = Lucide (traço)
  // imagem (data URL)
  src?: string; fit?: "cover" | "contain"; round?: number;
};

export type PhWeight = "thin" | "light" | "regular" | "bold" | "fill" | "duotone";
export const PH_WEIGHTS: PhWeight[] = ["duotone", "fill", "light", "thin", "regular", "bold"];

export type Bg = { type: "solid" | "gradient" | "none"; c1: string; c2: string; angle: number };
export type Design = { format: Format; w: number; h: number; bg: Bg; els: El[] };
export type Format = "LOGO" | "CARD";

export const FORMATS: Record<Format, { label: string; w: number; h: number }> = {
  LOGO: { label: "Logo", w: 1000, h: 1000 },
  CARD: { label: "Business card", w: 1050, h: 600 },
};

export const uid = () => Math.random().toString(36).slice(2, 10);

export type StoreInfo = { name: string; color: string; tagline: string; phone: string; email: string; website: string; url: string; qr: string };

const T = (p: Partial<El> & { text: string }): El => ({
  id: uid(), t: "text", x: 0, y: 0, w: 10, h: 10, rot: 0, op: 1, font: "poppins", size: 60, weight: 700, align: "center", spacing: 0, lineH: 1.15, color: "#111111", ...p,
});
const S = (p: Partial<El> & { shape: Shape }): El => ({ id: uid(), t: "shape", x: 0, y: 0, w: 100, h: 100, rot: 0, op: 1, color: "#111111", radius: 0, strokeW: 0, stroke: "#111111", ...p });
const I = (p: Partial<El> & { icon: string }): El => ({ id: uid(), t: "icon", x: 0, y: 0, w: 200, h: 200, rot: 0, op: 1, color: "#111111", iconW: 2, ...p });

const short = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "K";
const lighten = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * k));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

/** Centraliza um texto na horizontal (a largura real é medida depois, na tela). */
const cx = (el: El, W: number) => ({ ...el, x: W / 2 - el.w / 2 });

export function logoTemplates(s: StoreInfo): { label: string; d: Design }[] {
  const W = 1000, H = 1000, c = s.color, name = s.name;
  const base = (bg: Bg, els: El[]): Design => ({ format: "LOGO", w: W, h: H, bg, els });
  const none: Bg = { type: "none", c1: "#ffffff", c2: "#ffffff", angle: 0 };
  return [
    { label: "Badge", d: base(none, [
      S({ shape: "ellipse", x: 100, y: 100, w: 800, h: 800, color: c }),
      S({ shape: "ellipse", x: 140, y: 140, w: 720, h: 720, color: "#00000000", stroke: "#ffffff", strokeW: 6 }),
      I({ icon: "Store", x: 400, y: 230, w: 200, h: 200, color: "#ffffff", iconW: 1.6 }),
      cx(T({ text: name, y: 470, w: 600, size: 92, font: "bricolage", weight: 800, color: "#ffffff" }), W),
      cx(T({ text: s.tagline || "EST. 2026", y: 620, w: 400, size: 34, font: "montserrat", weight: 700, spacing: 6, upper: true, color: lighten(c, 0.6) }), W),
    ]) },
    { label: "Monogram", d: base(none, [
      S({ shape: "rect", x: 200, y: 150, w: 600, h: 600, color: c, radius: 140, rot: 0 }),
      cx(T({ text: short(name), y: 260, w: 400, size: 300, font: "playfair", weight: 900, color: "#ffffff" }), W),
      cx(T({ text: name, y: 800, w: 600, size: 76, font: "playfair", weight: 700, color: c }), W),
    ]) },
    { label: "Modern", d: base(none, [
      I({ icon: "Sparkles", x: 120, y: 390, w: 220, h: 220, color: c, iconW: 2.2 }),
      T({ text: name, x: 370, y: 410, w: 500, size: 110, font: "poppins", weight: 800, align: "left", color: "#14213D" }),
      T({ text: s.tagline || "Quality you can trust", x: 375, y: 545, w: 500, size: 36, font: "poppins", weight: 400, align: "left", color: "#5b6475" }),
    ]) },
    { label: "Script", d: base(none, [
      S({ shape: "blob", x: 150, y: 220, w: 700, h: 560, color: lighten(c, 0.85) }),
      cx(T({ text: name, y: 400, w: 700, size: 130, font: "pacifico", weight: 400, color: c }), W),
      S({ shape: "line", x: 380, y: 610, w: 240, h: 8, color: c, radius: 4 }),
    ]) },
    { label: "Poster", d: base({ type: "solid", c1: "#14213D", c2: "#14213D", angle: 0 }, [
      cx(T({ text: name.toUpperCase(), y: 330, w: 800, size: 170, font: "anton", weight: 400, color: "#FFC83D", spacing: 4 }), W),
      S({ shape: "rect", x: 300, y: 560, w: 400, h: 70, color: "#FF5A1F", radius: 35 }),
      cx(T({ text: s.tagline || "Best deals in town", y: 573, w: 380, size: 34, font: "montserrat", weight: 700, color: "#ffffff" }), W),
    ]) },
    { label: "Leaf", d: base(none, [
      S({ shape: "arch", x: 330, y: 150, w: 340, h: 420, color: lighten(c, 0.8) }),
      I({ icon: "Leaf", x: 400, y: 260, w: 200, h: 200, color: c, iconW: 1.5 }),
      cx(T({ text: name, y: 610, w: 600, size: 96, font: "lora", weight: 700, color: "#1f2a1f" }), W),
      cx(T({ text: s.tagline || "Natural & local", y: 745, w: 500, size: 36, font: "lora", weight: 400, italic: true, color: "#5b6b5b" }), W),
    ]) },
  ];
}

export function cardTemplates(s: StoreInfo): { label: string; d: Design }[] {
  const W = 1050, H = 600, c = s.color;
  const base = (bg: Bg, els: El[]): Design => ({ format: "CARD", w: W, h: H, bg, els });
  const contacts = (x: number, y: number, color: string, align: "left" | "right" = "left") =>
    [s.phone, s.email, s.website || s.url].filter(Boolean).map((line, i) =>
      T({ text: line, x, y: y + i * 52, w: 420, size: 30, font: "inter", weight: 400, align, color }));
  const qr = (x: number, y: number, size: number): El[] => s.qr ? [{ id: uid(), t: "image", x, y, w: size, h: size, rot: 0, op: 1, src: s.qr, fit: "contain" }] : [];
  return [
    { label: "Split", d: base({ type: "solid", c1: "#ffffff", c2: "#ffffff", angle: 0 }, [
      S({ shape: "rect", x: 0, y: 0, w: 420, h: 600, color: c }),
      I({ icon: "Store", x: 130, y: 150, w: 160, h: 160, color: "#ffffff", iconW: 1.6 }),
      T({ text: s.name, x: 40, y: 350, w: 340, size: 48, font: "bricolage", weight: 800, color: "#ffffff" }),
      T({ text: s.name, x: 480, y: 80, w: 500, size: 56, font: "poppins", weight: 800, align: "left", color: "#14213D" }),
      T({ text: s.tagline || "Find us on Kiosk", x: 480, y: 160, w: 500, size: 30, font: "poppins", weight: 400, align: "left", color: c }),
      ...contacts(480, 300, "#333333"),
    ]) },
    { label: "Dark", d: base({ type: "gradient", c1: "#14213D", c2: "#0b1224", angle: 135 }, [
      T({ text: s.name.toUpperCase(), x: 70, y: 80, w: 600, size: 72, font: "bebas", weight: 400, spacing: 4, align: "left", color: "#ffffff" }),
      S({ shape: "line", x: 70, y: 180, w: 120, h: 8, color: "#FFC83D", radius: 4 }),
      T({ text: s.tagline || "Where the best deals meet", x: 70, y: 210, w: 600, size: 30, font: "inter", weight: 400, align: "left", color: "#cfd6e6" }),
      ...contacts(70, 380, "#ffffff"),
      ...qr(790, 330, 190),
    ]) },
    { label: "Minimal", d: base({ type: "solid", c1: "#fbf8f3", c2: "#fbf8f3", angle: 0 }, [
      cx(T({ text: s.name, y: 200, w: 700, size: 80, font: "playfair", weight: 700, color: "#17130e" }), W),
      cx(T({ text: s.tagline || "Find us on Kiosk", y: 310, w: 600, size: 30, font: "lora", weight: 400, italic: true, color: "#776c5f" }), W),
      cx(T({ text: [s.phone, s.email].filter(Boolean).join("   ·   ") || s.url, y: 470, w: 800, size: 26, font: "inter", weight: 400, color: "#17130e" }), W),
    ]) },
    { label: "Bold", d: base({ type: "solid", c1: c, c2: c, angle: 0 }, [
      S({ shape: "ellipse", x: 700, y: -200, w: 600, h: 600, color: "#ffffff", op: 0.12 }),
      S({ shape: "ellipse", x: -150, y: 380, w: 400, h: 400, color: "#ffffff", op: 0.08 }),
      T({ text: s.name, x: 70, y: 90, w: 700, size: 84, font: "montserrat", weight: 900, align: "left", color: "#ffffff" }),
      T({ text: s.tagline || "Find us on Kiosk", x: 70, y: 200, w: 700, size: 32, font: "montserrat", weight: 400, align: "left", color: "#ffffff" }),
      ...contacts(70, 360, "#ffffff"),
    ]) },
    { label: "Sunny", d: base({ type: "gradient", c1: "#FFC83D", c2: "#FF5A1F", angle: 120 }, [
      S({ shape: "rect", x: 50, y: 50, w: 950, h: 500, color: "#ffffff", radius: 36 }),
      I({ icon: "Sun", x: 100, y: 110, w: 120, h: 120, color: "#FF5A1F", iconW: 2 }),
      T({ text: s.name, x: 250, y: 115, w: 600, size: 64, font: "righteous", weight: 400, align: "left", color: "#14213D" }),
      T({ text: s.tagline || "Find us on Kiosk", x: 252, y: 200, w: 600, size: 28, font: "poppins", weight: 400, align: "left", color: "#5b6475" }),
      ...contacts(100, 330, "#14213D"),
      ...qr(810, 340, 150),
    ]) },
    { label: "Craft", d: base({ type: "solid", c1: "#f3ead9", c2: "#f3ead9", angle: 0 }, [
      S({ shape: "rect", x: 30, y: 30, w: 990, h: 540, color: "#00000000", stroke: "#6D4C41", strokeW: 4, radius: 18 }),
      cx(T({ text: s.name, y: 130, w: 800, size: 96, font: "dancing", weight: 700, color: "#5D4037" }), W),
      cx(T({ text: (s.tagline || "Handmade with love").toUpperCase(), y: 260, w: 700, size: 26, font: "montserrat", weight: 700, spacing: 6, color: "#8D6E2F" }), W),
      cx(T({ text: [s.phone, s.email].filter(Boolean).join("  |  ") || s.url, y: 420, w: 800, size: 28, font: "lora", weight: 400, color: "#3E2723" }), W),
    ]) },
  ];
}

export const blank = (format: Format): Design => ({
  format, w: FORMATS[format].w, h: FORMATS[format].h,
  bg: format === "LOGO" ? { type: "none", c1: "#ffffff", c2: "#ffffff", angle: 0 } : { type: "solid", c1: "#ffffff", c2: "#ffffff", angle: 0 },
  els: [],
});

const f = (n: number) => n.toFixed(1);
/** Polígono regular ou estrela (inner < 1) com n pontas. */
function poly(n: number, w: number, h: number, inner = 1, start = -Math.PI / 2) {
  const k = inner < 1 ? 2 : 1, pts: string[] = [];
  for (let i = 0; i < n * k; i++) {
    const r = k === 2 && i % 2 ? inner : 1, a = start + (i * 2 * Math.PI) / (n * k);
    pts.push(`${f(w / 2 + (Math.cos(a) * r * w) / 2)} ${f(h / 2 + (Math.sin(a) * r * h) / 2)}`);
  }
  return `M${pts.join(" L")} Z`;
}
/** Curva fechada suave (Catmull-Rom) por raios em volta do centro: blobs orgânicos. */
function smooth(radii: number[], w: number, h: number) {
  const n = radii.length;
  const P = radii.map((r, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [w / 2 + (Math.cos(a) * r * w) / 2, h / 2 + (Math.sin(a) * r * h) / 2]; });
  let d = `M${f(P[0][0])} ${f(P[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + " Z";
}
/** Selo com borda ondulada. */
function seal(w: number, h: number, n = 18) {
  const R = 0.9, pts = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [w / 2 + (Math.cos(a) * R * w) / 2, h / 2 + (Math.sin(a) * R * h) / 2]; });
  const rx = (Math.sin(Math.PI / n) * R * w) / 2 * 1.15, ry = (Math.sin(Math.PI / n) * R * h) / 2 * 1.15;
  return `M${f(pts[0][0])} ${f(pts[0][1])}` + pts.map((_, i) => { const q = pts[(i + 1) % n]; return ` A${f(rx)} ${f(ry)} 0 0 1 ${f(q[0])} ${f(q[1])}`; }).join("") + " Z";
}

/** Caminho SVG de cada forma, no tamanho w x h. */
export function shapePath(shape: Shape, w: number, h: number): string {
  switch (shape) {
    case "triangle": return `M${w / 2} 0 L${w} ${h} L0 ${h} Z`;
    case "hexagon": return `M${w * 0.25} 0 H${w * 0.75} L${w} ${h / 2} L${w * 0.75} ${h} H${w * 0.25} L0 ${h / 2} Z`;
    case "arch": return `M0 ${h} V${w / 2} A${w / 2} ${w / 2} 0 0 1 ${w} ${w / 2} V${h} Z`;
    case "blob": return `M${w * 0.5} 0 C${w * 0.85} 0 ${w} ${h * 0.25} ${w} ${h * 0.5} C${w} ${h * 0.8} ${w * 0.75} ${h} ${w * 0.45} ${h} C${w * 0.15} ${h} 0 ${h * 0.78} 0 ${h * 0.5} C0 ${h * 0.2} ${w * 0.2} 0 ${w * 0.5} 0 Z`;
    case "star": {
      const pts: string[] = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 0.4 : 1, a = -Math.PI / 2 + (i * Math.PI) / 5;
        pts.push(`${(w / 2 + (Math.cos(a) * r * w) / 2).toFixed(1)} ${(h / 2 + (Math.sin(a) * r * h) / 2).toFixed(1)}`);
      }
      return `M${pts.join(" L")} Z`;
    }
    case "wave": return `M0 ${h * 0.45} C${w * 0.2} ${h * 0.05} ${w * 0.35} ${h * 0.05} ${w * 0.5} ${h * 0.4} S${w * 0.8} ${h * 0.75} ${w} ${h * 0.3} V${h} H0 Z`;
    case "wave2": return `M0 ${h * 0.5} Q${w * 0.125} ${h * 0.15} ${w * 0.25} ${h * 0.5} T${w * 0.5} ${h * 0.5} T${w * 0.75} ${h * 0.5} T${w} ${h * 0.5} V${h} H0 Z`;
    case "blob2": return smooth([1, 0.78, 0.95, 0.7, 1, 0.82, 0.9, 0.74], w, h);
    case "blob3": return smooth([0.9, 1, 0.62, 0.95, 0.8, 1, 0.66, 0.9, 0.86, 0.72], w, h);
    case "cloud": return `M${w * 0.22} ${h} A${w * 0.22} ${h * 0.28} 0 0 1 ${w * 0.18} ${h * 0.46} A${w * 0.22} ${h * 0.3} 0 0 1 ${w * 0.5} ${h * 0.18} A${w * 0.24} ${h * 0.32} 0 0 1 ${w * 0.86} ${h * 0.46} A${w * 0.2} ${h * 0.27} 0 0 1 ${w * 0.8} ${h} Z`;
    case "heart": return `M${w / 2} ${h * 0.95} C${w * 0.1} ${h * 0.65} 0 ${h * 0.42} 0 ${h * 0.28} C0 ${h * 0.1} ${w * 0.14} 0 ${w * 0.29} 0 C${w * 0.41} 0 ${w / 2} ${h * 0.09} ${w / 2} ${h * 0.2} C${w / 2} ${h * 0.09} ${w * 0.59} 0 ${w * 0.71} 0 C${w * 0.86} 0 ${w} ${h * 0.1} ${w} ${h * 0.28} C${w} ${h * 0.42} ${w * 0.9} ${h * 0.65} ${w / 2} ${h * 0.95} Z`;
    case "diamond": return `M${w / 2} 0 L${w} ${h / 2} L${w / 2} ${h} L0 ${h / 2} Z`;
    case "pentagon": return poly(5, w, h);
    case "octagon": return poly(8, w, h, 1, -Math.PI / 2 + Math.PI / 8);
    case "plus": return `M${w * 0.34} 0 H${w * 0.66} V${h * 0.34} H${w} V${h * 0.66} H${w * 0.66} V${h} H${w * 0.34} V${h * 0.66} H0 V${h * 0.34} H${w * 0.34} Z`;
    case "arrow": return `M0 ${h * 0.3} H${w * 0.6} V0 L${w} ${h / 2} L${w * 0.6} ${h} V${h * 0.7} H0 Z`;
    case "chevron": return `M0 0 H${w * 0.6} L${w} ${h / 2} L${w * 0.6} ${h} H0 L${w * 0.4} ${h / 2} Z`;
    case "bubble": return `M${w * 0.12} 0 H${w * 0.88} Q${w} 0 ${w} ${h * 0.12} V${h * 0.62} Q${w} ${h * 0.74} ${w * 0.88} ${h * 0.74} H${w * 0.42} L${w * 0.2} ${h} L${w * 0.25} ${h * 0.74} H${w * 0.12} Q0 ${h * 0.74} 0 ${h * 0.62} V${h * 0.12} Q0 0 ${w * 0.12} 0 Z`;
    case "seal": return seal(w, h);
    case "burst": return poly(16, w, h, 0.76);
    case "sparkle": return `M${w / 2} 0 C${w * 0.55} ${h * 0.35} ${w * 0.65} ${h * 0.45} ${w} ${h / 2} C${w * 0.65} ${h * 0.55} ${w * 0.55} ${h * 0.65} ${w / 2} ${h} C${w * 0.45} ${h * 0.65} ${w * 0.35} ${h * 0.55} 0 ${h / 2} C${w * 0.35} ${h * 0.45} ${w * 0.45} ${h * 0.35} ${w / 2} 0 Z`;
    case "ribbon": return `M0 ${h * 0.15} H${w} L${w * 0.88} ${h / 2} L${w} ${h * 0.85} H0 L${w * 0.12} ${h / 2} Z`;
    case "drop": return `M${w / 2} 0 C${w * 0.78} ${h * 0.3} ${w} ${h * 0.5} ${w} ${h * 0.66} A${w / 2} ${h * 0.34} 0 0 1 0 ${h * 0.66} C0 ${h * 0.5} ${w * 0.22} ${h * 0.3} ${w / 2} 0 Z`;
    case "leaf": return `M0 ${h} C0 ${h * 0.3} ${w * 0.3} 0 ${w} 0 C${w} ${h * 0.7} ${w * 0.7} ${h} 0 ${h} Z`;
    case "halfcircle": return `M0 ${h} A${w / 2} ${h} 0 0 1 ${w} ${h} Z`;
    case "quarter": return `M0 ${h} V0 A${w} ${h} 0 0 1 ${w} ${h} Z`;
    case "parallelogram": return `M${w * 0.25} 0 H${w} L${w * 0.75} ${h} H0 Z`;
    case "frame": return `M0 0 H${w} V${h} H0 Z M${w * 0.12} ${h * 0.12} V${h * 0.88} H${w * 0.88} V${h * 0.12} Z`;
    case "donut": return `M0 ${h / 2} A${w / 2} ${h / 2} 0 1 0 ${w} ${h / 2} A${w / 2} ${h / 2} 0 1 0 0 ${h / 2} Z M${w * 0.25} ${h / 2} A${w * 0.25} ${h * 0.25} 0 1 1 ${w * 0.75} ${h / 2} A${w * 0.25} ${h * 0.25} 0 1 1 ${w * 0.25} ${h / 2} Z`;
    default: return "";
  }
}

/* ---------- Modelos por ramo de negócio ---------- */

type Industry = { id: string; label: string; icon: string; lib?: "ph"; iconStyle?: PhWeight; c1: string; c2: string; ink: string; paper: string; fh: string; fb: string; tag: string; hw?: number };

export const INDUSTRIES: Industry[] = [
  { id: "cafe", label: "Café & bakery", icon: "Coffee", c1: "#6F4E37", c2: "#E9B872", ink: "#2B1D14", paper: "#FBF4EA", fh: "playfair", fb: "lato", tag: "Fresh coffee daily" },
  { id: "food", label: "Restaurant & food", icon: "UtensilsCrossed", c1: "#C0392B", c2: "#F4D03F", ink: "#1E1E1E", paper: "#FFF8F0", fh: "alfaslabone", fb: "opensans", tag: "Made with love" },
  { id: "beauty", label: "Beauty & nails", icon: "Sparkles", c1: "#C2185B", c2: "#F8BBD0", ink: "#3A1C2B", paper: "#FFF5F8", fh: "greatvibes", fb: "raleway", tag: "Beauty studio" },
  { id: "hair", label: "Hair & barber", icon: "Scissors", c1: "#1C1C1C", c2: "#C9A227", ink: "#111111", paper: "#F5F1E8", fh: "bebas", fb: "barlow", tag: "Cuts · Shaves · Style" },
  { id: "auto", label: "Mechanic & auto", icon: "Wrench", c1: "#B71C1C", c2: "#263238", ink: "#111111", paper: "#ECEFF1", fh: "russoone", fb: "roboto", tag: "Servicing & WOF repairs" },
  { id: "build", label: "Builder & construction", icon: "HardHat", c1: "#F9A825", c2: "#212121", ink: "#212121", paper: "#FFFDF5", fh: "archivoblack", fb: "barlow", tag: "Licensed building practitioner" },
  { id: "trades", label: "Plumber & electrician", icon: "Zap", c1: "#1565C0", c2: "#FFB300", ink: "#0D1B2A", paper: "#F3F7FC", fh: "teko", fb: "rubik", tag: "Fast, reliable, local", hw: 400 },
  { id: "clean", label: "Cleaning", icon: "SprayCan", c1: "#00A896", c2: "#B2F7EF", ink: "#05445E", paper: "#F2FFFD", fh: "fredoka", fb: "nunito", tag: "Spotless every time" },
  { id: "garden", label: "Garden & landscaping", icon: "Sprout", c1: "#2E7D32", c2: "#C5E1A5", ink: "#1B3A1D", paper: "#F6FBF0", fh: "dmserifdisplay", fb: "worksans", tag: "Lawns · Hedges · Design" },
  { id: "fitness", label: "Fitness & coaching", icon: "Dumbbell", c1: "#FF5A1F", c2: "#14213D", ink: "#14213D", paper: "#FFF6F1", fh: "anton", fb: "outfit", tag: "Train hard. Live well." },
  { id: "photo", label: "Photo & events", icon: "Camera", c1: "#111111", c2: "#D4AF37", ink: "#111111", paper: "#FAFAFA", fh: "cormorantgaramond", fb: "montserrat", tag: "Weddings · Portraits · Events" },
  { id: "fashion", label: "Fashion & boutique", icon: "Shirt", c1: "#6B3FA0", c2: "#E1BEE7", ink: "#2A1840", paper: "#FBF7FF", fh: "bodonimoda", fb: "josefinsans", tag: "New season in store" },
  { id: "pets", label: "Pets & grooming", icon: "PawPrint", c1: "#FF8F00", c2: "#4E342E", ink: "#3E2723", paper: "#FFF8EC", fh: "luckiestguy", fb: "quicksand", tag: "Happy pets, happy homes", hw: 400 },
  { id: "tech", label: "Tech & phone repair", icon: "Smartphone", c1: "#2D6BFF", c2: "#00E5FF", ink: "#0B1026", paper: "#F2F6FF", fh: "orbitron", fb: "spacegrotesk", tag: "Screens · Batteries · Data" },
  { id: "home", label: "Real estate & rentals", icon: "House", c1: "#0F3B47", c2: "#F2A93B", ink: "#0F3B47", paper: "#F7F4EE", fh: "cinzel", fb: "lato", tag: "Your next home" },
  { id: "kids", label: "Kids & tutoring", icon: "GraduationCap", c1: "#7B1FA2", c2: "#FFD54F", ink: "#2B1040", paper: "#FFFBEA", fh: "baloo2", fb: "nunito", tag: "Learning made fun" },
  { id: "craft", label: "Handmade & crafts", icon: "Palette", c1: "#8D6E63", c2: "#FFCCBC", ink: "#3E2723", paper: "#FBF3EC", fh: "amaticsc", fb: "lora", tag: "Handmade in Aotearoa" },
  { id: "florist", label: "Florist & gifts", icon: "Flower2", c1: "#AD1457", c2: "#A5D6A7", ink: "#3B0D24", paper: "#FFF7FA", fh: "sacramento", fb: "cormorantgaramond", tag: "Flowers for every moment", hw: 400 },
];

// O peso pedido é ajustado para o maior que a fonte tem (fixWeights, no editor).
const weightOf = (_font: string) => 900;

function logoLayout(k: number, s: StoreInfo, n: Industry): Design {
  const W = 1000, name = s.name, tag = s.tagline || n.tag, hw = n.hw ?? weightOf(n.fh);
  const none: Bg = { type: "none", c1: "#ffffff", c2: "#ffffff", angle: 0 };
  const els: El[] = [];
  let bg = none;
  switch (k % 5) {
    case 0: // selo redondo
      els.push(S({ shape: "ellipse", x: 120, y: 120, w: 760, h: 760, color: n.c1 }),
        S({ shape: "ellipse", x: 155, y: 155, w: 690, h: 690, color: "#00000000", stroke: n.c2, strokeW: 8 }),
        I({ icon: n.icon, lib: n.lib, iconStyle: n.iconStyle, x: 410, y: 240, w: 180, h: 180, color: n.c2, iconW: 1.6 }),
        cx(T({ text: name, y: 460, w: 600, size: 88, font: n.fh, weight: hw, color: "#ffffff" }), W),
        cx(T({ text: tag.toUpperCase(), y: 610, w: 500, size: 28, font: n.fb, weight: 700, spacing: 4, color: n.c2 }), W));
      break;
    case 1: // ícone + nome lado a lado
      els.push(S({ shape: "rect", x: 90, y: 380, w: 240, h: 240, color: n.c1, radius: 60 }),
        I({ icon: n.icon, lib: n.lib, iconStyle: n.iconStyle, x: 140, y: 430, w: 140, h: 140, color: "#ffffff", iconW: 2 }),
        T({ text: name, x: 370, y: 395, w: 560, size: 104, font: n.fh, weight: hw, align: "left", color: n.ink }),
        T({ text: tag, x: 374, y: 530, w: 560, size: 34, font: n.fb, weight: 400, align: "left", color: n.c1 }));
      break;
    case 2: // ícone de app
      els.push(S({ shape: "rect", x: 330, y: 140, w: 340, h: 340, color: n.c1, radius: 90 }),
        S({ shape: "ellipse", x: 520, y: 150, w: 140, h: 140, color: n.c2, op: 0.55 }),
        I({ icon: n.icon, lib: n.lib, iconStyle: n.iconStyle, x: 400, y: 210, w: 200, h: 200, color: "#ffffff", iconW: 1.8 }),
        cx(T({ text: name, y: 540, w: 700, size: 96, font: n.fh, weight: hw, color: n.ink }), W),
        cx(T({ text: tag, y: 680, w: 600, size: 34, font: n.fb, weight: 400, color: "#666666" }), W));
      break;
    case 3: // emblema hexagonal
      bg = { type: "solid", c1: n.paper, c2: n.paper, angle: 0 };
      els.push(S({ shape: "hexagon", x: 300, y: 120, w: 400, h: 350, color: "#00000000", stroke: n.c1, strokeW: 14 }),
        I({ icon: n.icon, lib: n.lib, iconStyle: n.iconStyle, x: 410, y: 205, w: 180, h: 180, color: n.c1, iconW: 1.8 }),
        cx(T({ text: name.toUpperCase(), y: 540, w: 800, size: 84, font: n.fh, weight: hw, spacing: 3, color: n.ink }), W),
        S({ shape: "line", x: 200, y: 680, w: 160, h: 6, color: n.c1, radius: 3 }),
        S({ shape: "line", x: 640, y: 680, w: 160, h: 6, color: n.c1, radius: 3 }),
        cx(T({ text: tag, y: 662, w: 260, size: 30, font: n.fb, weight: 400, color: n.ink }), W));
      break;
    default: // marca nominativa
      bg = { type: "solid", c1: n.c1, c2: n.c1, angle: 0 };
      els.push(I({ icon: n.icon, lib: n.lib, iconStyle: n.iconStyle, x: 440, y: 230, w: 120, h: 120, color: n.c2, iconW: 2 }),
        cx(T({ text: name, y: 390, w: 800, size: 130, font: n.fh, weight: hw, color: "#ffffff" }), W),
        S({ shape: "line", x: 400, y: 580, w: 200, h: 10, color: n.c2, radius: 5 }),
        cx(T({ text: tag, y: 620, w: 700, size: 36, font: n.fb, weight: 400, color: "#ffffff", op: 0.9 }), W));
  }
  return { format: "LOGO", w: W, h: 1000, bg, els };
}

function cardLayout(k: number, s: StoreInfo, n: Industry): Design {
  const W = 1050, name = s.name, tag = s.tagline || n.tag, hw = n.hw ?? weightOf(n.fh);
  const lines = [s.phone, s.email, s.website || s.url].filter(Boolean);
  const info = (x: number, y: number, color: string, align: "left" | "center" = "left", size = 28) =>
    lines.map((t, i) => T({ text: t, x, y: y + i * (size + 20), w: 440, size, font: n.fb, weight: 400, align, color }));
  const qr = (x: number, y: number, z: number): El[] => s.qr ? [{ id: uid(), t: "image", x, y, w: z, h: z, rot: 0, op: 1, src: s.qr, fit: "contain" }] : [];
  let bg: Bg = { type: "solid", c1: n.paper, c2: n.paper, angle: 0 };
  const els: El[] = [];
  switch (k % 4) {
    case 0: // faixa lateral
      els.push(S({ shape: "rect", x: 0, y: 0, w: 380, h: 600, color: n.c1 }),
        I({ icon: n.icon, lib: n.lib, iconStyle: n.iconStyle, x: 120, y: 190, w: 140, h: 140, color: n.c2, iconW: 1.8 }),
        T({ text: name, x: 440, y: 90, w: 560, size: 60, font: n.fh, weight: hw, align: "left", color: n.ink }),
        T({ text: tag, x: 442, y: 175, w: 560, size: 28, font: n.fb, weight: 400, align: "left", color: n.c1 }),
        ...info(442, 330, n.ink));
      break;
    case 1: // cor cheia com ícone gigante
      bg = { type: "gradient", c1: n.c1, c2: n.ink, angle: 135 };
      els.push(I({ icon: n.icon, lib: n.lib, iconStyle: n.iconStyle, x: 640, y: 120, w: 460, h: 460, color: "#ffffff", iconW: 1.2, op: 0.12, rot: -12 }),
        T({ text: name, x: 70, y: 90, w: 700, size: 76, font: n.fh, weight: hw, align: "left", color: "#ffffff" }),
        T({ text: tag, x: 72, y: 190, w: 700, size: 30, font: n.fb, weight: 400, align: "left", color: n.c2 }),
        ...info(72, 360, "#ffffff"));
      break;
    case 2: // centralizado com faixa no topo
      els.push(S({ shape: "rect", x: 0, y: 0, w: W, h: 26, color: n.c1 }),
        S({ shape: "ellipse", x: 465, y: 70, w: 120, h: 120, color: n.c1 }),
        I({ icon: n.icon, lib: n.lib, iconStyle: n.iconStyle, x: 495, y: 100, w: 60, h: 60, color: "#ffffff", iconW: 2 }),
        cx(T({ text: name, y: 215, w: 800, size: 66, font: n.fh, weight: hw, color: n.ink }), W),
        cx(T({ text: tag, y: 310, w: 700, size: 28, font: n.fb, weight: 400, color: n.c1 }), W),
        cx(T({ text: lines.slice(0, 2).join("   ·   ") || s.url, y: 450, w: 900, size: 26, font: n.fb, weight: 400, color: n.ink }), W),
        cx(T({ text: lines[2] ?? "", y: 500, w: 700, size: 24, font: n.fb, weight: 400, color: "#777777" }), W));
      break;
    default: // escuro com QR
      bg = { type: "solid", c1: "#121212", c2: "#121212", angle: 0 };
      els.push(S({ shape: "rect", x: 60, y: 60, w: 10, h: 480, color: n.c2 }),
        T({ text: name, x: 110, y: 80, w: 620, size: 64, font: n.fh, weight: hw, align: "left", color: "#ffffff" }),
        I({ icon: n.icon, lib: n.lib, iconStyle: n.iconStyle, x: 110, y: 190, w: 54, h: 54, color: n.c2, iconW: 2 }),
        T({ text: tag, x: 180, y: 198, w: 560, size: 28, font: n.fb, weight: 400, align: "left", color: "#d0d0d0" }),
        ...info(110, 340, "#ffffff"),
        ...qr(790, 320, 190));
  }
  return { format: "CARD", w: W, h: 600, bg, els };
}

export type Template = { label: string; group: string; d: Design };

// Variações de cada ramo: outras fontes de título e outros ícones (combinadas com paletas alternativas).
const ALT: Record<string, { fonts: string[]; icons: string[]; ph?: string[] }> = {
  cafe: { fonts: ["dmserifdisplay", "pacifico", "josefinsans"], icons: ["Croissant", "CupSoda"], ph: ["Coffee", "CoffeeBean", "Cake"] },
  food: { fonts: ["lobster", "bebas", "playfair"], icons: ["ChefHat", "Pizza"], ph: ["ForkKnife", "ChefHat", "Hamburger"] },
  beauty: { fonts: ["cormorantgaramond", "bodonimoda", "sacramento"], icons: ["Flower", "Gem"], ph: ["Sparkle", "FlowerLotus", "Diamond"] },
  hair: { fonts: ["anton", "playfairdisplaysc", "oswald"], icons: ["Crown", "Brush"], ph: ["Scissors", "Crown", "Star"] },
  auto: { fonts: ["blackopsone", "teko", "archivoblack"], icons: ["Car", "Cog"], ph: ["Wrench", "Car", "Gear"] },
  build: { fonts: ["anton", "fjallaone", "russoone"], icons: ["Hammer", "Construction"], ph: ["HardHat", "Hammer", "Buildings"] },
  trades: { fonts: ["archivoblack", "barlowcondensed", "russoone"], icons: ["Droplets", "Plug"], ph: ["Lightning", "Drop", "Plug"] },
  clean: { fonts: ["quicksand", "comfortaa", "baloo2"], icons: ["Sparkles", "House"], ph: ["SprayBottle", "Broom", "Sparkle"] },
  garden: { fonts: ["lora", "amaticsc", "cinzel"], icons: ["Leaf", "TreePine"], ph: ["Plant", "Leaf", "Tree"] },
  fitness: { fonts: ["bebas", "russoone", "unbounded"], icons: ["HeartPulse", "Activity"], ph: ["Barbell", "Heartbeat", "Trophy"] },
  photo: { fonts: ["playfair", "greatvibes", "syne"], icons: ["Aperture", "Focus"], ph: ["Camera", "Aperture", "FilmSlate"] },
  fashion: { fonts: ["cinzel", "dmserifdisplay", "satisfy"], icons: ["ShoppingBag", "Gem"], ph: ["TShirt", "ShoppingBag", "Diamond"] },
  pets: { fonts: ["fredoka", "bangers", "baloo2"], icons: ["Dog", "Cat"], ph: ["PawPrint", "Dog", "Cat"] },
  tech: { fonts: ["audiowide", "chakrapetch", "unbounded"], icons: ["Cpu", "Laptop"], ph: ["DeviceMobile", "Cpu", "Laptop"] },
  home: { fonts: ["playfair", "prata", "montserrat"], icons: ["KeyRound", "Building"], ph: ["House", "Key", "Buildings"] },
  kids: { fonts: ["luckiestguy", "fredoka", "comfortaa"], icons: ["BookOpen", "Pencil"], ph: ["GraduationCap", "BookOpen", "Pencil"] },
  craft: { fonts: ["caveat", "indieflower", "kaushanscript"], icons: ["Scissors", "Heart"], ph: ["Palette", "Needle", "PaintBrush"] },
  florist: { fonts: ["greatvibes", "playfair", "dancing"], icons: ["Flower", "Gift"], ph: ["Flower", "FlowerLotus", "Gift"] },
};
const EXTRA_COLORS = ["#0F3B47", "#6B3FA0", "#B3261E", "#2E7D4F", "#C77B12", "#2D6BFF", "#AD1457", "#00796B"];

/** Variação v de um ramo: paleta, fonte de título e ícone diferentes. */
function variant(n: Industry, i: number, v: number): Industry {
  const alt = ALT[n.id] ?? { fonts: [], icons: [] };
  const fh = [n.fh, ...alt.fonts][Math.floor(v / 5) % (alt.fonts.length + 1)];
  const icon = [n.icon, ...alt.icons][(v + Math.floor(v / 4)) % (alt.icons.length + 1)];
  const pal = [
    {},
    { c1: n.ink, c2: n.c1 },
    { c1: EXTRA_COLORS[i % EXTRA_COLORS.length], c2: n.c2 },
    { c1: n.c1, c2: n.ink, paper: "#ffffff" },
    { c1: EXTRA_COLORS[(i + 3) % EXTRA_COLORS.length], c2: "#FFC83D" },
  ][v % 5];
  return { ...n, ...pal, fh, icon, hw: fh === n.fh ? n.hw : undefined };
}

/** Versão com ícone da coleção Phosphor (preenchido, duotone, fino...). */
function premium(n: Industry, v: number): Industry {
  const ph = ALT[n.id]?.ph;
  if (!ph?.length) return n;
  return { ...n, lib: "ph", icon: ph[v % ph.length], iconStyle: PH_WEIGHTS[v % PH_WEIGHTS.length] };
}

/** Todos os modelos: os gerais + 79 de logo e 79 de cartão por ramo de negócio (pedido do Carlos, 15/dez). */
export const PER_INDUSTRY = 79;
export function allTemplates(format: Format, s: StoreInfo): Template[] {
  const general = (format === "LOGO" ? logoTemplates(s) : cardTemplates(s)).map((t) => ({ ...t, group: "general" }));
  const byIndustry = INDUSTRIES.flatMap((n, i) => {
    const out: Template[] = [];
    const layouts = format === "LOGO" ? 5 : 4;
    for (let v = 0; out.length < PER_INDUSTRY; v++)
      for (let k = 0; k < layouts && out.length < PER_INDUSTRY; k++) {
        const base = variant(n, i, v);
        // Metade dos logos e 2/3 dos cartões usam os ícones Phosphor (mais sofisticados).
        const usePh = format === "LOGO" ? (v + k) % 2 === 1 : (v + k) % 3 !== 0;
        const nv = usePh ? premium(base, v + k) : base;
        out.push({ label: `${n.label} ${out.length + 1}`, group: n.id, d: format === "LOGO" ? logoLayout(k, s, nv) : cardLayout(k, s, nv) });
      }
    return out;
  });
  return [...general, ...byIndustry];
}
