// Ilustrações de carros (SVG) desenhadas pelo próprio Kiosk: usadas nos atalhos de carroceria
// e como "fotos" dos carros de EXEMPLO. Não são fotos de carros reais.

export type Body = "hatch" | "sedan" | "suv" | "ute" | "van" | "wagon" | "coupe";

type P = [number, number];
type Shape = {
  outline: P[]; // contorno da lataria, da frente (esquerda) para trás
  glass: P[][]; // janelas
  wheels: [number, number]; // centros x
  r: number; // raio da roda
  belt: number; // linha de cintura (para o friso)
  light: P[]; // farol
  tail: P[]; // lanterna
  doors: number[]; // linhas de porta (x)
};

const G = 640; // chão

const SHAPES: Record<Body, Shape> = {
  sedan: {
    outline: [[160, 575], [150, 500], [170, 462], [395, 432], [520, 330], [575, 320], [770, 322], [905, 425], [1035, 440], [1052, 500], [1042, 575]],
    glass: [[[420, 428], [528, 342], [640, 336], [640, 428]], [[656, 428], [656, 336], [762, 336], [866, 428]]],
    wheels: [335, 875], r: 64, belt: 470,
    light: [[160, 470], [215, 462], [205, 484], [162, 490]], tail: [[1030, 446], [1048, 450], [1050, 478], [1026, 476]],
    doors: [420, 648, 870],
  },
  hatch: {
    outline: [[170, 575], [160, 505], [180, 466], [380, 440], [500, 335], [560, 322], [790, 322], [900, 400], [935, 470], [940, 575]],
    glass: [[[402, 436], [510, 345], [620, 338], [620, 436]], [[636, 436], [636, 338], [770, 338], [880, 432]]],
    wheels: [330, 790], r: 62, belt: 478,
    light: [[170, 476], [222, 466], [214, 488], [172, 494]], tail: [[915, 420], [934, 466], [936, 492], [918, 480]],
    doors: [404, 628, 880],
  },
  suv: {
    outline: [[160, 560], [150, 470], [172, 420], [365, 395], [480, 292], [540, 280], [920, 282], [1012, 330], [1040, 420], [1048, 560]],
    glass: [[[392, 392], [492, 300], [610, 294], [610, 392]], [[626, 392], [626, 294], [800, 294], [800, 392]], [[816, 392], [816, 294], [915, 296], [990, 392]]],
    wheels: [335, 870], r: 72, belt: 440,
    light: [[158, 432], [222, 420], [214, 446], [160, 452]], tail: [[1020, 360], [1040, 368], [1044, 420], [1022, 414]],
    doors: [392, 618, 808],
  },
  wagon: {
    outline: [[160, 575], [150, 500], [170, 462], [395, 432], [520, 330], [575, 320], [935, 324], [1010, 360], [1040, 440], [1048, 575]],
    glass: [[[420, 428], [528, 342], [640, 336], [640, 428]], [[656, 428], [656, 336], [800, 336], [800, 428]], [[816, 428], [816, 338], [925, 340], [985, 428]]],
    wheels: [335, 880], r: 64, belt: 470,
    light: [[160, 470], [215, 462], [205, 484], [162, 490]], tail: [[1020, 390], [1038, 398], [1044, 450], [1024, 444]],
    doors: [420, 648, 808],
  },
  coupe: {
    outline: [[160, 580], [150, 510], [172, 470], [430, 440], [560, 350], [640, 338], [760, 345], [930, 430], [1040, 448], [1052, 505], [1042, 580]],
    glass: [[[455, 436], [568, 360], [700, 352], [700, 436]], [[716, 436], [716, 354], [760, 358], [880, 436]]],
    wheels: [340, 880], r: 64, belt: 478,
    light: [[160, 480], [222, 470], [212, 492], [162, 498]], tail: [[1030, 454], [1048, 458], [1050, 486], [1026, 484]],
    doors: [455, 740],
  },
  ute: {
    outline: [[160, 560], [150, 470], [172, 418], [360, 396], [470, 300], [530, 288], [690, 290], [700, 420], [1045, 420], [1050, 560]],
    glass: [[[386, 392], [482, 306], [580, 300], [580, 392]], [[596, 392], [596, 300], [680, 300], [684, 392]]],
    wheels: [335, 875], r: 72, belt: 440,
    light: [[158, 430], [222, 418], [214, 444], [160, 450]], tail: [[1032, 430], [1048, 432], [1048, 470], [1032, 468]],
    doors: [386, 588, 700],
  },
  van: {
    outline: [[150, 565], [145, 470], [165, 410], [250, 370], [330, 250], [380, 236], [1020, 236], [1045, 270], [1050, 565]],
    glass: [[[268, 366], [342, 258], [440, 254], [440, 366]], [[460, 366], [460, 256], [640, 256], [640, 366]]],
    wheels: [300, 890], r: 66, belt: 420,
    light: [[150, 430], [205, 418], [198, 444], [152, 450]], tail: [[1034, 300], [1048, 302], [1048, 380], [1034, 378]],
    doors: [268, 450, 650],
  },
};

const SCENES = [
  // 0 estúdio claro
  (id: string) => `<defs><linearGradient id="b${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6fb"/><stop offset=".78" stop-color="#e3e8f2"/><stop offset=".78" stop-color="#d7dde9"/><stop offset="1" stop-color="#eef1f7"/></linearGradient></defs><rect width="1200" height="800" fill="url(#b${id})"/>`,
  // 1 rua da cidade
  (id: string) => `<defs><linearGradient id="b${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0ff"/><stop offset="1" stop-color="#eef6ff"/></linearGradient></defs><rect width="1200" height="800" fill="url(#b${id})"/>
    <g fill="#9fb3cc"><rect x="20" y="240" width="140" height="360"/><rect x="180" y="160" width="110" height="440"/><rect x="310" y="290" width="170" height="310"/><rect x="760" y="200" width="130" height="400"/><rect x="910" y="120" width="120" height="480"/><rect x="1050" y="260" width="150" height="340"/></g>
    <g fill="#c9d6e6">${Array.from({ length: 30 }, (_, i) => `<rect x="${40 + (i % 10) * 110}" y="${200 + Math.floor(i / 10) * 70}" width="18" height="26"/>`).join("")}</g>
    <rect y="600" width="1200" height="200" fill="#5d6676"/><rect y="600" width="1200" height="14" fill="#c4cad4"/>
    ${Array.from({ length: 6 }, (_, i) => `<rect x="${40 + i * 210}" y="720" width="110" height="10" rx="4" fill="#f3f4f6"/>`).join("")}`,
  // 2 litoral NZ (mar e morros)
  (id: string) => `<defs><linearGradient id="b${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#e6f7ff"/></linearGradient></defs><rect width="1200" height="800" fill="url(#b${id})"/>
    <path d="M0 470 C200 360 330 420 470 380 S800 300 1000 380 S1150 420 1200 400 V600 H0Z" fill="#5fae7d"/>
    <path d="M0 520 C260 470 480 520 700 490 S1050 470 1200 500 V600 H0Z" fill="#3f8f63"/>
    <rect y="560" width="1200" height="50" fill="#2a9fd6"/><rect y="600" width="1200" height="200" fill="#6b7280"/><rect y="600" width="1200" height="10" fill="#e5e7eb"/>`,
  // 3 pôr do sol
  (id: string) => `<defs><linearGradient id="b${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb36b"/><stop offset=".55" stop-color="#ff7a59"/><stop offset="1" stop-color="#7b3f8c"/></linearGradient></defs><rect width="1200" height="800" fill="url(#b${id})"/>
    <circle cx="900" cy="420" r="120" fill="#ffd27a" opacity=".85"/><path d="M0 560 C300 500 600 540 900 510 S1150 520 1200 530 V610 H0Z" fill="#4b2a5e"/>
    <rect y="600" width="1200" height="200" fill="#3a2747"/>`,
  // 4 showroom escuro
  (id: string) => `<defs><radialGradient id="b${id}" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#3a4870"/><stop offset="1" stop-color="#121a2e"/></radialGradient></defs><rect width="1200" height="800" fill="url(#b${id})"/>
    <ellipse cx="600" cy="660" rx="560" ry="90" fill="#25304d"/>`,
];

const shade = (hex: string, f: number) => {
  const n = parseInt(hex, 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
};
const pts = (p: P[]) => p.map(([x, y]) => `${x},${y}`).join(" ");

/** Desenha o carro. scene = 0..4, ou -1 para fundo transparente. */
export function carSvg(body: Body, colour: string, scene: number, opts: { flip?: boolean; zoom?: boolean } = {}) {
  const s = SHAPES[body];
  const hex = /^[0-9a-f]{6}$/i.test(colour) ? colour : "c0392b";
  const id = `${body}${hex}${scene}`;
  const dark = shade(hex, -0.45);
  const light = shade(hex, 0.35);
  const darkScene = scene === 3 || scene === 4;
  const glass = darkScene ? "#2b3550" : "#20314f";
  const wheel = (cx: number) => `
    <circle cx="${cx}" cy="${G - s.r}" r="${s.r + 13}" fill="#101318"/>
    <circle cx="${cx}" cy="${G - s.r}" r="${s.r}" fill="#1d2027"/>
    <circle cx="${cx}" cy="${G - s.r}" r="${s.r * 0.62}" fill="url(#rim${id})"/>
    ${Array.from({ length: 5 }, (_, i) => {
      const a = (i * 72 * Math.PI) / 180;
      return `<line x1="${cx}" y1="${G - s.r}" x2="${(cx + Math.cos(a) * s.r * 0.55).toFixed(1)}" y2="${(G - s.r + Math.sin(a) * s.r * 0.55).toFixed(1)}" stroke="#6b7280" stroke-width="7" stroke-linecap="round"/>`;
    }).join("")}
    <circle cx="${cx}" cy="${G - s.r}" r="${s.r * 0.14}" fill="#9aa3b2"/>`;
  const car = `
    <ellipse cx="600" cy="${G + 6}" rx="470" ry="26" fill="#000" opacity="${darkScene ? 0.45 : 0.22}"/>
    <polygon points="${pts(s.outline)}" fill="#${hex}" stroke="#${hex}" stroke-width="34" stroke-linejoin="round"/>
    <polygon points="${pts(s.outline)}" fill="url(#shine${id})" stroke="url(#shine${id})" stroke-width="34" stroke-linejoin="round"/>
    ${s.glass.map((g) => `<polygon points="${pts(g)}" fill="${glass}" stroke="${glass}" stroke-width="8" stroke-linejoin="round"/><polygon points="${pts(g)}" fill="url(#glare${id})"/>`).join("")}
    <line x1="${s.outline[2][0] + 20}" y1="${s.belt + 22}" x2="${s.outline[s.outline.length - 2][0] - 10}" y2="${s.belt + 14}" stroke="${light}" stroke-width="4" opacity=".7"/>
    ${s.doors.map((x) => `<line x1="${x}" y1="${s.belt - 40}" x2="${x + 4}" y2="${G - s.r * 1.1}" stroke="${dark}" stroke-width="3" opacity=".55"/>`).join("")}
    ${s.doors.slice(0, -1).map((x, i) => `<rect x="${(x + s.doors[i + 1]) / 2 + 30}" y="${s.belt + 4}" width="38" height="9" rx="4" fill="${dark}" opacity=".7"/>`).join("")}
    <polygon points="${pts(s.light)}" fill="#fff7d6" stroke="#fff7d6" stroke-width="6" stroke-linejoin="round"/>
    <polygon points="${pts(s.tail)}" fill="#e11d48" stroke="#e11d48" stroke-width="6" stroke-linejoin="round"/>
    <rect x="${s.outline[0][0] - 12}" y="${G - s.r * 0.9}" width="70" height="14" rx="7" fill="#1f2430"/>
    <rect x="${s.outline[s.outline.length - 1][0] - 50}" y="${G - s.r * 0.9}" width="66" height="14" rx="7" fill="#1f2430"/>
    ${wheel(s.wheels[0])}${wheel(s.wheels[1])}`;
  const defs = `<defs>
    <linearGradient id="shine${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
    <linearGradient id="glare${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="rim${id}"><stop offset="0" stop-color="#e5e7eb"/><stop offset="1" stop-color="#9ca3af"/></radialGradient></defs>`;
  const bg = scene >= 0 ? SCENES[scene % SCENES.length](id) : "";
  const t = [opts.flip ? "translate(1200 0) scale(-1 1)" : "", opts.zoom ? "translate(-150 -190) scale(1.25)" : ""].filter(Boolean).join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">${defs}${bg}<g${t ? ` transform="${t}"` : ""}>${car}</g></svg>`;
}

export const BODY_ART: Record<string, Body> = {
  HATCHBACK: "hatch", SEDAN: "sedan", SUV: "suv", UTE: "ute", STATION_WAGON: "wagon", VAN: "van",
  PEOPLE_MOVER: "van", COUPE: "coupe", CONVERTIBLE: "coupe", CAB_CHASSIS: "ute",
};

/** Endereço da ilustração: /vehicle-art/suv-1f6feb-2.svg (cena), -f = espelhado, -z = zoom, x = sem fundo. */
export const artUrl = (body: Body, colour: string, scene: number | "x", mod = "") => `/vehicle-art/${body}-${colour.replace("#", "")}-${scene}${mod}.svg`;
