import { Bebas_Neue, Bricolage_Grotesque, Inter, Pacifico, Playfair_Display, Space_Mono } from "next/font/google";

// Fontes do criador de logo. Carregadas só nesta página.
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["800"] });
const inter = Inter({ subsets: ["latin"], weight: ["700"] });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["700"] });
const bebas = Bebas_Neue({ subsets: ["latin"], weight: ["400"] });
const pacifico = Pacifico({ subsets: ["latin"], weight: ["400"] });
const mono = Space_Mono({ subsets: ["latin"], weight: ["700"] });

export const LOGO_FONTS = [
  { id: "bold", label: "Bold & friendly", family: bricolage.style.fontFamily, weight: 800, className: bricolage.className },
  { id: "clean", label: "Clean", family: inter.style.fontFamily, weight: 700, className: inter.className },
  { id: "classic", label: "Classic", family: playfair.style.fontFamily, weight: 700, className: playfair.className },
  { id: "tall", label: "Tall poster", family: bebas.style.fontFamily, weight: 400, className: bebas.className },
  { id: "script", label: "Handwritten", family: pacifico.style.fontFamily, weight: 400, className: pacifico.className },
  { id: "mono", label: "Typewriter", family: mono.style.fontFamily, weight: 700, className: mono.className },
];
