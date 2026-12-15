import {
  Abril_Fatface, Alfa_Slab_One, Amatic_SC, Anton, Archivo, Archivo_Black, Audiowide, Baloo_2, Bangers, Barlow, Barlow_Condensed, Bebas_Neue, Black_Ops_One, Bodoni_Moda, Bricolage_Grotesque, Caveat, Chakra_Petch, Cinzel, Comfortaa, Cormorant_Garamond, Courier_Prime, DM_Sans, DM_Serif_Display, Dancing_Script, EB_Garamond, Fjalla_One, Fredoka, Gloock, Great_Vibes, IBM_Plex_Mono, Indie_Flower, Inter, Josefin_Sans, Kanit, Kaushan_Script, Lato, Lexend, Libre_Baskerville, Lobster, Lora, Luckiest_Guy, Manrope, Merriweather, Monoton, Montserrat, Nunito, Open_Sans, Orbitron, Oswald, Outfit, Pacifico, Permanent_Marker, Philosopher, Playfair_Display, Playfair_Display_SC, Plus_Jakarta_Sans, Poppins, Prata, Press_Start_2P, Quicksand, Raleway, Righteous, Roboto, Roboto_Slab, Rubik, Russo_One, Sacramento, Satisfy, Shadows_Into_Light, Sora, Space_Grotesk, Space_Mono, Syne, Teko, Unbounded, Urbanist, Work_Sans, Yeseva_One, Zilla_Slab,
} from "next/font/google";

// Fontes do Design Studio (Google Fonts, hospedadas pelo próprio site via next/font; só carregam nesta página).
// Gerado por script: cada fonte precisa de uma const própria no topo do módulo.
const f_poppins = Poppins({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_montserrat = Montserrat({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_inter = Inter({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_bricolage = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "700", "800"], display: "swap" });
const f_roboto = Roboto({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_opensans = Open_Sans({ subsets: ["latin"], weight: ["400", "700", "800"], display: "swap" });
const f_lato = Lato({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_raleway = Raleway({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_nunito = Nunito({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_rubik = Rubik({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_worksans = Work_Sans({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_dmsans = DM_Sans({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_manrope = Manrope({ subsets: ["latin"], weight: ["400", "700", "800"], display: "swap" });
const f_outfit = Outfit({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_sora = Sora({ subsets: ["latin"], weight: ["400", "700", "800"], display: "swap" });
const f_urbanist = Urbanist({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_plusjakartasans = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "700", "800"], display: "swap" });
const f_archivo = Archivo({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_barlow = Barlow({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_kanit = Kanit({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_josefinsans = Josefin_Sans({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_quicksand = Quicksand({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_comfortaa = Comfortaa({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_fredoka = Fredoka({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_baloo2 = Baloo_2({ subsets: ["latin"], weight: ["400", "700", "800"], display: "swap" });
const f_lexend = Lexend({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_spacegrotesk = Space_Grotesk({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_syne = Syne({ subsets: ["latin"], weight: ["400", "700", "800"], display: "swap" });
const f_philosopher = Philosopher({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_lora = Lora({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_merriweather = Merriweather({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_librebaskerville = Libre_Baskerville({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_cormorantgaramond = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_ebgaramond = EB_Garamond({ subsets: ["latin"], weight: ["400", "700", "800"], display: "swap" });
const f_dmserifdisplay = DM_Serif_Display({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_prata = Prata({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_bodonimoda = Bodoni_Moda({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_robotoslab = Roboto_Slab({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_zillaslab = Zilla_Slab({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_yesevaone = Yeseva_One({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_gloock = Gloock({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_playfairdisplaysc = Playfair_Display_SC({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_abril = Abril_Fatface({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_bebas = Bebas_Neue({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_anton = Anton({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_oswald = Oswald({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_righteous = Righteous({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_archivoblack = Archivo_Black({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_barlowcondensed = Barlow_Condensed({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_fjallaone = Fjalla_One({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_alfaslabone = Alfa_Slab_One({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_bangers = Bangers({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_luckiestguy = Luckiest_Guy({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_blackopsone = Black_Ops_One({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_monoton = Monoton({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_orbitron = Orbitron({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_audiowide = Audiowide({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_russoone = Russo_One({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_teko = Teko({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_unbounded = Unbounded({ subsets: ["latin"], weight: ["400", "700", "900"], display: "swap" });
const f_pressstart2p = Press_Start_2P({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_chakrapetch = Chakra_Petch({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_pacifico = Pacifico({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_dancing = Dancing_Script({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_lobster = Lobster({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_caveat = Caveat({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_greatvibes = Great_Vibes({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_satisfy = Satisfy({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_sacramento = Sacramento({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_kaushanscript = Kaushan_Script({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_permanentmarker = Permanent_Marker({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_shadowsintolight = Shadows_Into_Light({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_amaticsc = Amatic_SC({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_indieflower = Indie_Flower({ subsets: ["latin"], weight: ["400"], display: "swap" });
const f_mono = Space_Mono({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_courierprime = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const f_ibmplexmono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });

export const STUDIO_FONTS: { id: string; label: string; group: string; weights: number[]; family: string }[] = [
  { id: "poppins", label: "Poppins", group: "Sans", weights: [400, 700, 900], family: f_poppins.style.fontFamily },
  { id: "montserrat", label: "Montserrat", group: "Sans", weights: [400, 700, 900], family: f_montserrat.style.fontFamily },
  { id: "inter", label: "Inter", group: "Sans", weights: [400, 700, 900], family: f_inter.style.fontFamily },
  { id: "bricolage", label: "Bricolage Grotesque", group: "Sans", weights: [400, 700, 800], family: f_bricolage.style.fontFamily },
  { id: "roboto", label: "Roboto", group: "Sans", weights: [400, 700, 900], family: f_roboto.style.fontFamily },
  { id: "opensans", label: "Open Sans", group: "Sans", weights: [400, 700, 800], family: f_opensans.style.fontFamily },
  { id: "lato", label: "Lato", group: "Sans", weights: [400, 700, 900], family: f_lato.style.fontFamily },
  { id: "raleway", label: "Raleway", group: "Sans", weights: [400, 700, 900], family: f_raleway.style.fontFamily },
  { id: "nunito", label: "Nunito", group: "Sans", weights: [400, 700, 900], family: f_nunito.style.fontFamily },
  { id: "rubik", label: "Rubik", group: "Sans", weights: [400, 700, 900], family: f_rubik.style.fontFamily },
  { id: "worksans", label: "Work Sans", group: "Sans", weights: [400, 700, 900], family: f_worksans.style.fontFamily },
  { id: "dmsans", label: "DM Sans", group: "Sans", weights: [400, 700, 900], family: f_dmsans.style.fontFamily },
  { id: "manrope", label: "Manrope", group: "Sans", weights: [400, 700, 800], family: f_manrope.style.fontFamily },
  { id: "outfit", label: "Outfit", group: "Sans", weights: [400, 700, 900], family: f_outfit.style.fontFamily },
  { id: "sora", label: "Sora", group: "Sans", weights: [400, 700, 800], family: f_sora.style.fontFamily },
  { id: "urbanist", label: "Urbanist", group: "Sans", weights: [400, 700, 900], family: f_urbanist.style.fontFamily },
  { id: "plusjakartasans", label: "Plus Jakarta Sans", group: "Sans", weights: [400, 700, 800], family: f_plusjakartasans.style.fontFamily },
  { id: "archivo", label: "Archivo", group: "Sans", weights: [400, 700, 900], family: f_archivo.style.fontFamily },
  { id: "barlow", label: "Barlow", group: "Sans", weights: [400, 700, 900], family: f_barlow.style.fontFamily },
  { id: "kanit", label: "Kanit", group: "Sans", weights: [400, 700, 900], family: f_kanit.style.fontFamily },
  { id: "josefinsans", label: "Josefin Sans", group: "Sans", weights: [400, 700], family: f_josefinsans.style.fontFamily },
  { id: "quicksand", label: "Quicksand", group: "Sans", weights: [400, 700], family: f_quicksand.style.fontFamily },
  { id: "comfortaa", label: "Comfortaa", group: "Sans", weights: [400, 700], family: f_comfortaa.style.fontFamily },
  { id: "fredoka", label: "Fredoka", group: "Sans", weights: [400, 700], family: f_fredoka.style.fontFamily },
  { id: "baloo2", label: "Baloo 2", group: "Sans", weights: [400, 700, 800], family: f_baloo2.style.fontFamily },
  { id: "lexend", label: "Lexend", group: "Sans", weights: [400, 700, 900], family: f_lexend.style.fontFamily },
  { id: "spacegrotesk", label: "Space Grotesk", group: "Sans", weights: [400, 700], family: f_spacegrotesk.style.fontFamily },
  { id: "syne", label: "Syne", group: "Sans", weights: [400, 700, 800], family: f_syne.style.fontFamily },
  { id: "philosopher", label: "Philosopher", group: "Sans", weights: [400, 700], family: f_philosopher.style.fontFamily },
  { id: "playfair", label: "Playfair Display", group: "Serif", weights: [400, 700, 900], family: f_playfair.style.fontFamily },
  { id: "lora", label: "Lora", group: "Serif", weights: [400, 700], family: f_lora.style.fontFamily },
  { id: "merriweather", label: "Merriweather", group: "Serif", weights: [400, 700, 900], family: f_merriweather.style.fontFamily },
  { id: "librebaskerville", label: "Libre Baskerville", group: "Serif", weights: [400, 700], family: f_librebaskerville.style.fontFamily },
  { id: "cormorantgaramond", label: "Cormorant Garamond", group: "Serif", weights: [400, 700], family: f_cormorantgaramond.style.fontFamily },
  { id: "ebgaramond", label: "EB Garamond", group: "Serif", weights: [400, 700, 800], family: f_ebgaramond.style.fontFamily },
  { id: "dmserifdisplay", label: "DM Serif Display", group: "Serif", weights: [400], family: f_dmserifdisplay.style.fontFamily },
  { id: "cinzel", label: "Cinzel", group: "Serif", weights: [400, 700, 900], family: f_cinzel.style.fontFamily },
  { id: "prata", label: "Prata", group: "Serif", weights: [400], family: f_prata.style.fontFamily },
  { id: "bodonimoda", label: "Bodoni Moda", group: "Serif", weights: [400, 700, 900], family: f_bodonimoda.style.fontFamily },
  { id: "robotoslab", label: "Roboto Slab", group: "Serif", weights: [400, 700, 900], family: f_robotoslab.style.fontFamily },
  { id: "zillaslab", label: "Zilla Slab", group: "Serif", weights: [400, 700], family: f_zillaslab.style.fontFamily },
  { id: "yesevaone", label: "Yeseva One", group: "Serif", weights: [400], family: f_yesevaone.style.fontFamily },
  { id: "gloock", label: "Gloock", group: "Serif", weights: [400], family: f_gloock.style.fontFamily },
  { id: "playfairdisplaysc", label: "Playfair Display SC", group: "Serif", weights: [400, 700, 900], family: f_playfairdisplaysc.style.fontFamily },
  { id: "abril", label: "Abril Fatface", group: "Display", weights: [400], family: f_abril.style.fontFamily },
  { id: "bebas", label: "Bebas Neue", group: "Display", weights: [400], family: f_bebas.style.fontFamily },
  { id: "anton", label: "Anton", group: "Display", weights: [400], family: f_anton.style.fontFamily },
  { id: "oswald", label: "Oswald", group: "Display", weights: [400, 700], family: f_oswald.style.fontFamily },
  { id: "righteous", label: "Righteous", group: "Display", weights: [400], family: f_righteous.style.fontFamily },
  { id: "archivoblack", label: "Archivo Black", group: "Display", weights: [400], family: f_archivoblack.style.fontFamily },
  { id: "barlowcondensed", label: "Barlow Condensed", group: "Display", weights: [400, 700, 900], family: f_barlowcondensed.style.fontFamily },
  { id: "fjallaone", label: "Fjalla One", group: "Display", weights: [400], family: f_fjallaone.style.fontFamily },
  { id: "alfaslabone", label: "Alfa Slab One", group: "Display", weights: [400], family: f_alfaslabone.style.fontFamily },
  { id: "bangers", label: "Bangers", group: "Display", weights: [400], family: f_bangers.style.fontFamily },
  { id: "luckiestguy", label: "Luckiest Guy", group: "Display", weights: [400], family: f_luckiestguy.style.fontFamily },
  { id: "blackopsone", label: "Black Ops One", group: "Display", weights: [400], family: f_blackopsone.style.fontFamily },
  { id: "monoton", label: "Monoton", group: "Display", weights: [400], family: f_monoton.style.fontFamily },
  { id: "orbitron", label: "Orbitron", group: "Display", weights: [400, 700, 900], family: f_orbitron.style.fontFamily },
  { id: "audiowide", label: "Audiowide", group: "Display", weights: [400], family: f_audiowide.style.fontFamily },
  { id: "russoone", label: "Russo One", group: "Display", weights: [400], family: f_russoone.style.fontFamily },
  { id: "teko", label: "Teko", group: "Display", weights: [400, 700], family: f_teko.style.fontFamily },
  { id: "unbounded", label: "Unbounded", group: "Display", weights: [400, 700, 900], family: f_unbounded.style.fontFamily },
  { id: "pressstart2p", label: "Press Start 2P", group: "Display", weights: [400], family: f_pressstart2p.style.fontFamily },
  { id: "chakrapetch", label: "Chakra Petch", group: "Display", weights: [400, 700], family: f_chakrapetch.style.fontFamily },
  { id: "pacifico", label: "Pacifico", group: "Script", weights: [400], family: f_pacifico.style.fontFamily },
  { id: "dancing", label: "Dancing Script", group: "Script", weights: [400, 700], family: f_dancing.style.fontFamily },
  { id: "lobster", label: "Lobster", group: "Script", weights: [400], family: f_lobster.style.fontFamily },
  { id: "caveat", label: "Caveat", group: "Script", weights: [400, 700], family: f_caveat.style.fontFamily },
  { id: "greatvibes", label: "Great Vibes", group: "Script", weights: [400], family: f_greatvibes.style.fontFamily },
  { id: "satisfy", label: "Satisfy", group: "Script", weights: [400], family: f_satisfy.style.fontFamily },
  { id: "sacramento", label: "Sacramento", group: "Script", weights: [400], family: f_sacramento.style.fontFamily },
  { id: "kaushanscript", label: "Kaushan Script", group: "Script", weights: [400], family: f_kaushanscript.style.fontFamily },
  { id: "permanentmarker", label: "Permanent Marker", group: "Script", weights: [400], family: f_permanentmarker.style.fontFamily },
  { id: "shadowsintolight", label: "Shadows Into Light", group: "Script", weights: [400], family: f_shadowsintolight.style.fontFamily },
  { id: "amaticsc", label: "Amatic SC", group: "Script", weights: [400, 700], family: f_amaticsc.style.fontFamily },
  { id: "indieflower", label: "Indie Flower", group: "Script", weights: [400], family: f_indieflower.style.fontFamily },
  { id: "mono", label: "Space Mono", group: "Mono", weights: [400, 700], family: f_mono.style.fontFamily },
  { id: "courierprime", label: "Courier Prime", group: "Mono", weights: [400, 700], family: f_courierprime.style.fontFamily },
  { id: "ibmplexmono", label: "IBM Plex Mono", group: "Mono", weights: [400, 700], family: f_ibmplexmono.style.fontFamily },
];

export const FONT_GROUPS = ["Sans", "Serif", "Display", "Script", "Mono"];
export const fontFamily = (id: string) => (STUDIO_FONTS.find((x) => x.id === id) ?? STUDIO_FONTS[0]).family;
