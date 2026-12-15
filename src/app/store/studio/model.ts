// Modelo de dados do Design Studio (logo e business card). Tudo em pixels do desenho final.
export type Shape = "rect" | "ellipse" | "triangle" | "star" | "hexagon" | "line" | "arch" | "blob";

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
  // imagem (data URL)
  src?: string; fit?: "cover" | "contain"; round?: number;
};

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
    default: return "";
  }
}
