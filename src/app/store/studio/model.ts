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
  lib?: "ph"; iconStyle?: PhWeight; // "ph" = coleção Phosphor (6 estilos); sem lib = Lucide (traço)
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
