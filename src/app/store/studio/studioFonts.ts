import {
  Abril_Fatface, Anton, Bebas_Neue, Bricolage_Grotesque, Caveat, Dancing_Script, Inter, Lobster, Lora,
  Montserrat, Oswald, Pacifico, Playfair_Display, Poppins, Righteous, Space_Mono,
} from "next/font/google";

// Fontes do Design Studio (só carregam nesta página). weights = pesos disponíveis no seletor.
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "800"] });
const montserrat = Montserrat({ subsets: ["latin"], weight: ["400", "700", "900"] });
const inter = Inter({ subsets: ["latin"], weight: ["400", "700", "900"] });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "800"] });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "700", "900"] });
const lora = Lora({ subsets: ["latin"], weight: ["400", "700"] });
const abril = Abril_Fatface({ subsets: ["latin"], weight: ["400"] });
const bebas = Bebas_Neue({ subsets: ["latin"], weight: ["400"] });
const anton = Anton({ subsets: ["latin"], weight: ["400"] });
const oswald = Oswald({ subsets: ["latin"], weight: ["400", "700"] });
const righteous = Righteous({ subsets: ["latin"], weight: ["400"] });
const pacifico = Pacifico({ subsets: ["latin"], weight: ["400"] });
const dancing = Dancing_Script({ subsets: ["latin"], weight: ["400", "700"] });
const lobster = Lobster({ subsets: ["latin"], weight: ["400"] });
const caveat = Caveat({ subsets: ["latin"], weight: ["400", "700"] });
const mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"] });
const f = { poppins, montserrat, inter, bricolage, playfair, lora, abril, bebas, anton, oswald, righteous, pacifico, dancing, lobster, caveat, mono };

export const STUDIO_FONTS = [
  { id: "poppins", label: "Poppins", weights: [400, 600, 800] },
  { id: "montserrat", label: "Montserrat", weights: [400, 700, 900] },
  { id: "inter", label: "Inter", weights: [400, 700, 900] },
  { id: "bricolage", label: "Bricolage", weights: [400, 800] },
  { id: "playfair", label: "Playfair", weights: [400, 700, 900] },
  { id: "lora", label: "Lora", weights: [400, 700] },
  { id: "abril", label: "Abril Fatface", weights: [400] },
  { id: "bebas", label: "Bebas Neue", weights: [400] },
  { id: "anton", label: "Anton", weights: [400] },
  { id: "oswald", label: "Oswald", weights: [400, 700] },
  { id: "righteous", label: "Righteous", weights: [400] },
  { id: "pacifico", label: "Pacifico", weights: [400] },
  { id: "dancing", label: "Dancing Script", weights: [400, 700] },
  { id: "lobster", label: "Lobster", weights: [400] },
  { id: "caveat", label: "Caveat", weights: [400, 700] },
  { id: "mono", label: "Space Mono", weights: [400, 700] },
].map((x) => ({ ...x, family: f[x.id as keyof typeof f].style.fontFamily }));

export type FontId = (typeof STUDIO_FONTS)[number]["id"];
export const fontFamily = (id: string) => (STUDIO_FONTS.find((x) => x.id === id) ?? STUDIO_FONTS[0]).family;
