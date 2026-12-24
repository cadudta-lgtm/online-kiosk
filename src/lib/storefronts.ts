// Estrutura da página profissional de cada loja Business, por segmento (Store.segment = slug da categoria).
// Menus e submenus filtram o catálogo da loja por palavras-chave (?q=), sem mudar o banco.

import { DIVAS, DIVAS_FAQ, type Troupe } from "./troupes";
import { BEAUTY_THERAPY, BEAUTY_THERAPY_FAQ, spaPrices, type Spa } from "./spas";

export type SubItem = { label: string; q: string; img?: string };
export type MenuItem = { label: string; items: SubItem[] };
export type Feature = { icon: string; label: string };
/** Turnos de um dia em minutos desde a meia-noite, por dia da semana (0 = domingo). Dia sem turno = fechado. */
export type Shifts = Record<number, [number, number][]>;
export type House = {
  hero: { img: string; pos?: string; mpos?: string };
  shifts: Shifts;
  hours: { days: string; times: string }[]; // os mesmos horários, escritos para ler
  bookUrl?: string;      // reserva on-line que o restaurante já usa
  places: { name: string; address: string; map: string; phone: string; tel: string; note?: string }[]; // a primeira é a casa dos horários e das reservas
  board?: { sizes: { people: number; price: number }[]; pick: number; meats: { name: string; text: string }[]; sauces: string[]; sides: string[]; pickSauces: number; pickSides: number };
  courseNotes?: Record<string, string>;  // frase por parte do cardápio (as partes vêm da linha "Course:" dos pratos)
  cut?: { title: string; say: string; text: string; img: string; pos?: string; q: string };
  story?: { title: string; text: string; img: string; pos?: string };
  menuNote?: string;
  // Só no tema "rodizio":
  rodizio?: Rodizio;
  mixer?: Mixer;
  groups?: { title: string; text: string; rooms: { label: string; people: string }[]; img: string; url: string };
  awards?: { name: string; years: string }[];
  giftUrl?: string;
  visitTitle?: string;
};
/** Rodízio: os cortes que passam na mesa, os acompanhamentos e as formas de pedir. Fotos com ponto de foco em #pos=50,60. */
export type Rodizio = {
  title: string; text: string;
  course: string;        // parte do cardápio (linha "Course:") que é o próprio rodízio e não entra na vitrine de pratos
  wall: string[];
  cuts: { name: string; group: string; text: string; say?: string; img: string }[];
  sides: string[]; sauces: string[];
  lastTable: number;     // último horário de mesa oferecido, em minutos (a cozinha fecha antes da casa)
  plans: { name: string; text: string }[];
};
/** Drinque montado pelo cliente: cada fruta mostra um copo do bar da casa (zoom e pos recortam a foto). */
export type Mixer = { title: string; text: string; bases: { name: string; text: string }[]; fruits: { name: string; color: string; img: string; zoom: number; pos: string }[] };
/** Um grupo de fotos com legenda (ver Photos em TradeSections). */
export type PhotoSet = { title: string; text: string; shots: { img: string; alt: string; title: string; pos?: string }[] };

/** Um bloco da página de preços. price já vem escrito ("$42", "From $80"). */
export type PriceGroup = { title: string; note?: string; items: { name: string; text?: string; price: string; href?: string }[] };

export type Storefront = {
  kicker: string;        // linha pequena acima do título
  headline: string;      // título padrão (o vendedor pode trocar pela descrição)
  sub: string;           // frase de apoio
  noun: string;          // "dishes", "products", "services"...
  cta: string;           // botão principal do topo
  features: Feature[];   // 4 destaques com ícone Phosphor
  menus: MenuItem[];     // 2 menus com submenus
  band: { kicker: string; title: string; button: string; badge: string; img?: string }; // img: foto fixa da faixa (senão, a de um anúncio)
  theme: Theme;          // estilo visual da página (modelos que o Carlos mandou em 16/dez)
  tiles?: boolean;       // vitrine "Shop by category": um cartão com foto por submenu que tem produto
  wideLogo?: boolean;    // o logo já traz o nome da loja: aparece inteiro na barra, sem repetir o nome ao lado
  brandWall?: { title: string; logos: { name: string; img: string; dark?: boolean }[] }; // logos das marcas em destaque; as que têm produto filtram o catálogo
  brands?: string[];     // marcas que filtram o catálogo
  occasions?: { title: string; text: string; q: string; img: string }[]; // ideias (receita, churrasco) que levam aos produtos
  occasionsTitle?: string;
  steps?: { kicker: string; title: string; items: { title: string; text: string }[] }; // passo a passo numerado (ex.: primeira aula)
  channels?: { title: string; items: { icon: string; title: string; text: string; cta: string }[] }; // para quem vende: casa, cafés, lojas
  ownWords?: boolean;    // tipo pensado para o dono montar sozinho: a frase dele (cardTagline) vira o título, a cidade entra na linha pequena e os menus só mostram o que a loja tem
  scenery?: { features?: string; tiles?: string; catalogue?: string }; // paisagens claras ao fundo das seções
  finder?: { title: string; items: { icon: string; label: string; q: string }[] }; // busca guiada: "o que seu cabelo precisa?"
  lookbook?: { title: string; text: string }; // fotos de campanha, cada uma com o produto que divulga
  brandNotes?: Record<string, string>; // uma frase por marca (as marcas vêm da linha "Brand:" dos produtos)
  faq?: { q: string; a: string }[];
  visit?: { address: string; hours: string; phone?: string };
  house?: House;         // restaurante (tema "brasa"): mesa, tábua, casa e horários
  backdrop?: { img: string; sm: string; color: string; credit?: string }; // uma imagem que corre por trás da página inteira (repete na vertical); sm: celular; credit: crédito das fotos, no fim da página
  font?: string;         // fonte própria da loja (da lista do Design Studio), no lugar da fonte do tema
  bowlCost?: { title: string; text: string; serves: string; tubs: { label: string; kg: number; price: number; units: number; note: string }[] }; // calculadora de custo por porção
  compare?: { title: string; text: string; items: { name: string; q: string; img: string; wide: string; big: string; unit: string; tags: string[]; specs: [string, string][] }[] }; // modelos lado a lado
  recipes?: { title: string; text: string; img: string; alt: string; items: { name: string; with: string }[] }; // ideias de cardápio
  origin?: PhotoSet;     // de onde vem: fotos da própria empresa, em mosaico
  gallery?: PhotoSet;    // o produto servido: fotos da própria empresa, em mosaico
  stockists?: { title: string; text: string; groups: { area: string; places: { name: string; address: string }[] }[] }; // onde provar
  // Tema "world": loja que vende produtos de vários países. O país vem da linha "From:" de cada produto.
  countries?: { name: string; flag: string; stage?: { color: string; img: string; sm: string; line: string } }[]; // stage: aparece no topo da página; sm: paisagem em pé, para o celular
  logoColors?: { main: string; second?: string; sun?: string }; // cores exatas do logo do cliente, usadas nos detalhes (temas glow, market, world e orchid)
  logoFrame?: { src: string; size: number; x: number; y: number; w: number; h: number }; // arquivo quadrado do logo com margem branca: moldura (em px do arquivo) que mostra a arte inteira, sem cortar nem mudar nada
  pattern?: string;      // estampa da marca, bem clara ao fundo
  dishes?: { name: string; country: string; text: string; img: string; pos?: string; needs: string[] }[]; // needs: começo do nome de cada produto da receita
  delivery?: { title: string; img: string; alt: string; items: { title: string; text: string }[] };
  places?: { title: string; text: string; map: string; cities: { name: string; x: number; y: number; shops: { name: string; address: string }[] }[] }; // x, y: ponto no mapa, em %
  box?: { freeOver: number }; // caixa de pedido no navegador do cliente; freeOver: valor (NZ$) da entrega grátis
  troupe?: Troupe;       // tema "parade": fotos do desfile, shows, elenco e vídeos
  spa?: Spa;             // tema "orchid": carrossel, áreas de serviço, produtos e regras da visita
  priceNote?: string;    // frase no alto da página de preços (ex.: "Prices before GST"), no lugar da padrão
  priceGroups?: PriceGroup[]; // preços que não são anúncios (menu de serviços, caixas de festa): entram só na página de preços
  heroSlides?: { img: string; label?: string; href?: string; q?: string; pos?: string; sm?: string; bg?: string; wide?: boolean }[]; // wide: campanha horizontal que aparece inteira, com espaço livre à esquerda para o texto; q: busca aberta pela legenda; pos: enquadramento; sm: foto do celular (5:4); bg: foto quadrada à direita, sobre esta cor; fotos extras do banner carrossel (antes das fotos dos anúncios)
};

/** classic = claro padrão; luxe = restaurante de luxo (escuro/dourado); salon = salão elegante (claro, serifa); motor = marketplace de carros (escuro/vermelho);
 *  market = mercearia e importadora (claro, verde e amarelo); academy = academia e aulas (preto, título cortado, mosaico na cor da própria academia e grade de horários);
 *  brasa = churrascaria e restaurante (carvão com uma foto fixa atrás da página inteira, `backdrop`, e capa de fotos que deslizam; pedido de mesa e tábua montada numa comanda);
 *  rodizio = churrascaria de rodízio (paisagem fixa atrás da página, ficha verde e vermelha que passa os cortes, caipirinha montada e pedido de mesa);
 *  glow = cosméticos (claro, fotos grandes das modelos, cantos em folha, inspirado nas lojas de beleza brasileiras);
 *  world = importadora de vários países (claro, paisagem de cada país no topo, receitas, caixa de pedido e mapa de onde comprar);
 *  parade = grupo de dança para eventos (palco com desfile de fotos, montador de show e fantasias por cor);
 *  orchid = spa e estética (orquídeas ao fundo da página inteira, carrossel, uma página por área de serviço, produtos e visita montada pelo cliente). */
export type Theme = "classic" | "luxe" | "salon" | "motor" | "market" | "academy" | "glow" | "world" | "brasa" | "rodizio" | "orchid" | "parade";
const THEME_BY_SEGMENT: Record<string, Theme> = { food: "luxe", beauty: "salon", health: "salon", autoservice: "motor", vehicles: "motor", market: "market", academy: "academy", cosmetics: "glow" };

const s = (label: string, q?: string): SubItem => ({ label, q: q ?? label.toLowerCase() });

const unsplash = (id: string, w = 1800) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&fit=crop&auto=format`;

/** Imagem no site do cliente (Wix), no tamanho de um logo. */
const wix = (id: string, crop?: string) => `https://static.wixstatic.com/media/${id}/v1/${crop ? `crop/${crop}/` : ""}fit/w_360,h_220,q_90/logo.${id.split(".").pop()}`;

/** Foto de máquina no site da Branz: só a vista da direita, que mostra a frente e a lateral. */
const machine = (id: string) => `https://static.wixstatic.com/media/e3103e_${id}~mv2.png/v1/crop/x_575,y_0,w_575,h_885/fill/w_520,h_800,q_90/machine.jpg`;

/** Fotos do site da Savor Amazon, marca da Branz. */
const savor = (name: string) => `https://savoramazon.co.nz/assets/acai/${name}-web.webp`;

/** As duas vistas da máquina na mesma foto (telas menores). */
const machineWide = (id: string) => `https://static.wixstatic.com/media/e3103e_${id}~mv2.png/v1/fit/w_900,h_700,q_90/machine.jpg`;

/** Bandeira redonda do site da Latino Foods. */
const flag = (id: string) => `https://static.wixstatic.com/media/b0568f_${id}~mv2.png/v1/fit/w_140,h_140,q_90/flag.png`;

const DEFAULT: Storefront = {
  kicker: "Local business · Verified on Kiosk",
  headline: "Quality you can count on",
  sub: "Browse what we offer and chat with us straight here on Kiosk.",
  noun: "listings",
  cta: "Chat with us",
  features: [
    { icon: "SealCheck", label: "Verified seller" },
    { icon: "ChatsCircle", label: "Fast replies" },
    { icon: "MapPin", label: "Local to you" },
    { icon: "Handshake", label: "Fair deals" },
  ],
  menus: [
    { label: "Shop", items: [s("New in", "new"), s("Best sellers", "best"), s("On sale", "sale")] },
    { label: "Services", items: [s("Book a service", "service"), s("Quotes", "quote")] },
  ],
  band: { kicker: "Make it easy", title: "Great service\nfor great people", button: "Start a chat", badge: "Verified\non Kiosk" },
  theme: "classic",
};

export const STOREFRONTS: Record<string, Partial<Storefront>> = {
  services: {
    kicker: "Professional services · Fully insured",
    headline: "Expert help, made simple",
    sub: "Reliable local professionals for your home and business.",
    noun: "services",
    cta: "Get a quote",
    features: [
      { icon: "Certificate", label: "Qualified team" },
      { icon: "CalendarCheck", label: "Easy booking" },
      { icon: "ShieldCheck", label: "Insured work" },
      { icon: "Clock", label: "On-time service" },
    ],
    menus: [
      { label: "Services", items: [s("Home services", "home"), s("Business services", "business"), s("Repairs", "repair"), s("Installation", "install"), s("Maintenance", "maint")] },
      { label: "Plans & pricing", items: [s("Free quote", "quote"), s("Packages", "package"), s("Emergency call-out", "emergency")] },
    ],
    band: { kicker: "Book with confidence", title: "Quality work\nyou can trust", button: "Request a quote", badge: "Fast\nfree quotes" },
  },
  women: {
    kicker: "New season · Curated fashion",
    headline: "Style that feels like you",
    sub: "Clothing, shoes and accessories picked with care.",
    noun: "styles",
    cta: "Shop now",
    features: [
      { icon: "Sparkle", label: "New arrivals" },
      { icon: "TShirt", label: "Curated pieces" },
      { icon: "Ruler", label: "Size help" },
      { icon: "Package", label: "Pickup or delivery" },
    ],
    menus: [
      { label: "Clothing", items: [s("Dresses", "dress"), s("Tops", "top"), s("Jeans & pants", "jean"), s("Jackets & coats", "jacket"), s("Activewear", "active")] },
      { label: "Shoes & accessories", items: [s("Shoes", "shoe"), s("Bags", "bag"), s("Jewellery", "jewel"), s("Sunglasses", "sunglass")] },
    ],
    band: { kicker: "Make it yours", title: "Fresh looks\nfor every moment", button: "Ask about sizes", badge: "New\nthis week" },
  },
  men: {
    kicker: "Menswear · Quality basics",
    headline: "Look sharp, every day",
    sub: "Clothing, shoes and accessories for every occasion.",
    noun: "styles",
    cta: "Shop now",
    features: [
      { icon: "TShirt", label: "Quality fabrics" },
      { icon: "Ruler", label: "Fit advice" },
      { icon: "Tag", label: "Fair prices" },
      { icon: "Package", label: "Pickup or delivery" },
    ],
    menus: [
      { label: "Clothing", items: [s("Shirts", "shirt"), s("T-shirts", "t-shirt"), s("Pants & jeans", "pant"), s("Jackets", "jacket"), s("Suits", "suit")] },
      { label: "Shoes & accessories", items: [s("Shoes", "shoe"), s("Watches", "watch"), s("Belts & wallets", "wallet"), s("Hats", "hat")] },
    ],
    band: { kicker: "Dress to impress", title: "Great style\nfor greater moments", button: "Ask about sizes", badge: "Quality\nguaranteed" },
  },
  electronics: {
    kicker: "Tech · Tested & ready",
    headline: "Tech you can rely on",
    sub: "Phones, laptops and gadgets, checked and ready to go.",
    noun: "devices",
    cta: "Ask a question",
    features: [
      { icon: "SealCheck", label: "Tested devices" },
      { icon: "Wrench", label: "Repairs" },
      { icon: "ShieldCheck", label: "Warranty info" },
      { icon: "Lightning", label: "Fast replies" },
    ],
    menus: [
      { label: "Devices", items: [s("Phones", "phone"), s("Laptops", "laptop"), s("Tablets", "tablet"), s("Audio", "audio"), s("Smart home", "smart")] },
      { label: "Repairs & parts", items: [s("Screen repair", "screen"), s("Batteries", "battery"), s("Chargers & cables", "charg"), s("Accessories", "accessor")] },
    ],
    band: { kicker: "Smart choice", title: "Better tech\nfor better days", button: "Ask about a device", badge: "Checked\n& tested" },
  },
  toys: {
    kicker: "Toys · Fun for all ages",
    headline: "Play starts here",
    sub: "Toys and games that spark imagination.",
    noun: "toys",
    cta: "Shop toys",
    features: [
      { icon: "Smiley", label: "Kid approved" },
      { icon: "ShieldCheck", label: "Safety checked" },
      { icon: "Gift", label: "Gift ideas" },
      { icon: "Package", label: "Pickup or delivery" },
    ],
    menus: [
      { label: "By age", items: [s("Baby & toddler", "baby"), s("3–5 years", "preschool"), s("6–9 years", "kids"), s("10+ years", "teen")] },
      { label: "By type", items: [s("LEGO & building", "lego"), s("Dolls", "doll"), s("Puzzles & games", "puzzle"), s("Outdoor play", "outdoor")] },
    ],
    band: { kicker: "Make it special", title: "Happy kids,\nhappy families", button: "Find a gift", badge: "Gift\nready" },
  },
  gaming: {
    kicker: "Gaming · Level up",
    headline: "Your next level starts here",
    sub: "Consoles, games and accessories for every player.",
    noun: "games",
    cta: "Shop gaming",
    features: [
      { icon: "GameController", label: "Tested consoles" },
      { icon: "Trophy", label: "Top titles" },
      { icon: "Swap", label: "Trade-ins" },
      { icon: "Lightning", label: "Fast replies" },
    ],
    menus: [
      { label: "Consoles", items: [s("PlayStation", "playstation"), s("Xbox", "xbox"), s("Nintendo", "nintendo"), s("PC gaming", "pc")] },
      { label: "Games & gear", items: [s("Games", "game"), s("Controllers", "controller"), s("Headsets", "headset"), s("Retro", "retro")] },
    ],
    band: { kicker: "Game on", title: "More games\nmore fun", button: "Ask about stock", badge: "Tested\n& ready" },
  },
  bags: {
    kicker: "Bags · Carry in style",
    headline: "Bags for every journey",
    sub: "Handbags, backpacks and travel gear that last.",
    noun: "bags",
    cta: "Shop bags",
    features: [
      { icon: "Handbag", label: "Quality materials" },
      { icon: "SealCheck", label: "Authentic brands" },
      { icon: "Airplane", label: "Travel ready" },
      { icon: "Package", label: "Pickup or delivery" },
    ],
    menus: [
      { label: "Bags", items: [s("Handbags", "handbag"), s("Backpacks", "backpack"), s("Totes", "tote"), s("Clutches", "clutch")] },
      { label: "Travel", items: [s("Suitcases", "suitcase"), s("Duffels", "duffel"), s("Wallets", "wallet")] },
    ],
    band: { kicker: "Carry it well", title: "Great bags\nfor greater trips", button: "Ask a question", badge: "Quality\nguaranteed" },
  },
  home: {
    kicker: "Home · Furniture & decor",
    headline: "Make your house a home",
    sub: "Furniture, decor and homeware with character.",
    noun: "pieces",
    cta: "Shop home",
    features: [
      { icon: "Couch", label: "Quality furniture" },
      { icon: "Palette", label: "Styling tips" },
      { icon: "Truck", label: "Delivery options" },
      { icon: "Leaf", label: "Pre-loved & new" },
    ],
    menus: [
      { label: "Rooms", items: [s("Living room", "living"), s("Bedroom", "bed"), s("Kitchen & dining", "kitchen"), s("Outdoor", "outdoor"), s("Office", "office")] },
      { label: "Decor", items: [s("Lighting", "lamp"), s("Rugs", "rug"), s("Art & mirrors", "art"), s("Plants & pots", "plant")] },
    ],
    band: { kicker: "Make it special", title: "Beautiful homes\nfor happy living", button: "Ask about delivery", badge: "Styled\nwith love" },
  },
  vintage: {
    kicker: "Vintage · One of a kind",
    headline: "Timeless finds, told well",
    sub: "Hand-picked vintage and collectables with a story.",
    noun: "finds",
    cta: "Browse finds",
    features: [
      { icon: "Hourglass", label: "Authentic vintage" },
      { icon: "MagnifyingGlass", label: "Hand-picked" },
      { icon: "Diamond", label: "Rare pieces" },
      { icon: "Package", label: "Careful packing" },
    ],
    menus: [
      { label: "Collections", items: [s("Clothing", "cloth"), s("Furniture", "furniture"), s("Vinyl & music", "vinyl"), s("Collectables", "collect")] },
      { label: "Eras", items: [s("60s & 70s", "70"), s("80s", "80"), s("90s", "90"), s("Antiques", "antique")] },
    ],
    band: { kicker: "One of a kind", title: "Old treasures\nfor new stories", button: "Ask about a piece", badge: "Hand\npicked" },
  },
  beauty: {
    kicker: "Beauty · Treat yourself",
    headline: "Feel beautiful, inside and out",
    sub: "Beauty treatments and products you will love.",
    noun: "treatments",
    cta: "Book now",
    features: [
      { icon: "Sparkle", label: "Expert care" },
      { icon: "FlowerLotus", label: "Relaxing space" },
      { icon: "Leaf", label: "Quality products" },
      { icon: "CalendarCheck", label: "Easy booking" },
    ],
    menus: [
      { label: "Treatments", items: [s("Hair", "hair"), s("Nails", "nail"), s("Brows & lashes", "lash"), s("Skin & facials", "facial"), s("Massage", "massage")] },
      { label: "Products", items: [s("Skincare", "skin"), s("Makeup", "makeup"), s("Fragrance", "perfume"), s("Gift sets", "gift")] },
    ],
    band: { kicker: "Treat yourself", title: "Beauty care\nfor every moment", button: "Book an appointment", badge: "Glow\nguaranteed" },
  },
  kids: {
    kicker: "Kids · Little ones, big smiles",
    headline: "Everything for little ones",
    sub: "Clothing, gear and toys for babies and kids.",
    noun: "items",
    cta: "Shop kids",
    features: [
      { icon: "Baby", label: "Baby essentials" },
      { icon: "ShieldCheck", label: "Safety checked" },
      { icon: "TShirt", label: "Kids clothing" },
      { icon: "Gift", label: "Gift ideas" },
    ],
    menus: [
      { label: "Baby", items: [s("Clothing 0–2", "baby"), s("Prams & car seats", "pram"), s("Nursery", "cot"), s("Feeding", "feed")] },
      { label: "Kids", items: [s("Clothing", "cloth"), s("Shoes", "shoe"), s("School", "school"), s("Toys", "toy")] },
    ],
    band: { kicker: "Growing up", title: "Happy kids\nfor happy days", button: "Ask a question", badge: "Safety\nchecked" },
  },
  sports: {
    kicker: "Sports · Train & play",
    headline: "Gear up and get moving",
    sub: "Sports equipment and fitness gear for every level.",
    noun: "gear",
    cta: "Shop gear",
    features: [
      { icon: "Barbell", label: "Fitness gear" },
      { icon: "Trophy", label: "Top brands" },
      { icon: "Bicycle", label: "Bikes & parts" },
      { icon: "Lightning", label: "Fast replies" },
    ],
    menus: [
      { label: "Sports", items: [s("Rugby & football", "rugby"), s("Cricket", "cricket"), s("Tennis", "tennis"), s("Water sports", "surf")] },
      { label: "Fitness & bikes", items: [s("Gym equipment", "gym"), s("Bikes", "bike"), s("Running", "run"), s("Apparel", "apparel")] },
    ],
    band: { kicker: "Game day", title: "Great gear\nfor greater goals", button: "Ask about sizes", badge: "Game\nready" },
  },
  handmade: {
    kicker: "Handmade · Made with love",
    headline: "Crafted by hand, made to last",
    sub: "Unique handmade pieces from a local maker.",
    noun: "creations",
    cta: "Shop handmade",
    features: [
      { icon: "HandHeart", label: "Made by hand" },
      { icon: "Leaf", label: "Natural materials" },
      { icon: "PaintBrush", label: "Custom orders" },
      { icon: "Gift", label: "Gift wrapping" },
    ],
    menus: [
      { label: "Shop", items: [s("Jewellery", "jewel"), s("Ceramics", "ceramic"), s("Candles & soap", "candle"), s("Textiles", "knit"), s("Art & prints", "print")] },
      { label: "Custom", items: [s("Custom orders", "custom"), s("Gifts", "gift"), s("Workshops", "workshop")] },
    ],
    band: { kicker: "Made for you", title: "Handmade gifts\nfor special people", button: "Ask for a custom order", badge: "Made\nby hand" },
  },
  office: {
    kicker: "Office · Work better",
    headline: "Everything for a better workspace",
    sub: "Furniture, tech and supplies for home and office.",
    noun: "products",
    cta: "Shop office",
    features: [
      { icon: "Desk", label: "Office furniture" },
      { icon: "Printer", label: "Tech & printers" },
      { icon: "Briefcase", label: "Business supply" },
      { icon: "Truck", label: "Delivery options" },
    ],
    menus: [
      { label: "Furniture", items: [s("Desks", "desk"), s("Chairs", "chair"), s("Storage", "storage"), s("Meeting rooms", "meeting")] },
      { label: "Supplies", items: [s("Stationery", "station"), s("Printers & ink", "print"), s("Tech", "tech")] },
    ],
    band: { kicker: "Work smarter", title: "Better offices\nfor better work", button: "Ask for a quote", badge: "Business\nready" },
  },
  pets: {
    kicker: "Pets · Happy pets, happy homes",
    headline: "Care your pets deserve",
    sub: "Pet supplies, grooming and services with love.",
    noun: "pet goods",
    cta: "Shop pets",
    features: [
      { icon: "PawPrint", label: "Pet lovers" },
      { icon: "Scissors", label: "Grooming" },
      { icon: "Bone", label: "Treats & food" },
      { icon: "House", label: "Beds & homes" },
    ],
    menus: [
      { label: "Dogs & cats", items: [s("Dogs", "dog"), s("Cats", "cat"), s("Food & treats", "food"), s("Toys", "toy"), s("Beds", "bed")] },
      { label: "Services", items: [s("Grooming", "groom"), s("Walking", "walk"), s("Pet sitting", "sit"), s("Other pets", "bird")] },
    ],
    band: { kicker: "Pets first", title: "Happy pets\nfor happy homes", button: "Book a service", badge: "Pet\napproved" },
  },
  outdoor: {
    kicker: "Outdoor · Explore Aotearoa",
    headline: "Get out there",
    sub: "Camping, hiking and garden gear for the great outdoors.",
    noun: "gear",
    cta: "Shop outdoor",
    features: [
      { icon: "Mountains", label: "Adventure ready" },
      { icon: "Tent", label: "Camping gear" },
      { icon: "Plant", label: "Garden & lawn" },
      { icon: "Sun", label: "All seasons" },
    ],
    menus: [
      { label: "Adventure", items: [s("Camping", "camp"), s("Hiking", "hik"), s("Fishing", "fish"), s("Kayaks & boats", "kayak")] },
      { label: "Garden", items: [s("Lawn & mowers", "mow"), s("Garden tools", "garden"), s("BBQ & outdoor living", "bbq")] },
    ],
    band: { kicker: "Adventure awaits", title: "Great gear\nfor great places", button: "Ask a question", badge: "Adventure\nready" },
  },
  tools: {
    kicker: "Tools · Built for the job",
    headline: "The right tool for every job",
    sub: "Power tools, hand tools and trade equipment.",
    noun: "tools",
    cta: "Shop tools",
    features: [
      { icon: "Wrench", label: "Trade quality" },
      { icon: "Hammer", label: "Hand tools" },
      { icon: "Lightning", label: "Power tools" },
      { icon: "Toolbox", label: "Hire & repair" },
    ],
    menus: [
      { label: "Tools", items: [s("Power tools", "drill"), s("Hand tools", "hand"), s("Measuring", "measur"), s("Storage", "box")] },
      { label: "Trade", items: [s("Building", "build"), s("Electrical", "electr"), s("Plumbing", "plumb"), s("Hire", "hire")] },
    ],
    band: { kicker: "Built to last", title: "Strong tools\nfor big jobs", button: "Ask about a tool", badge: "Trade\nquality" },
  },
  books: {
    kicker: "Books · Stories worth sharing",
    headline: "Your next great read",
    sub: "New and pre-loved books for every reader.",
    noun: "books",
    cta: "Browse books",
    features: [
      { icon: "BookOpen", label: "Great reads" },
      { icon: "GraduationCap", label: "Textbooks" },
      { icon: "Baby", label: "Kids books" },
      { icon: "Recycle", label: "Pre-loved" },
    ],
    menus: [
      { label: "Fiction", items: [s("Novels", "novel"), s("Crime & thriller", "crime"), s("Fantasy & sci-fi", "fantasy"), s("Kids & YA", "kid")] },
      { label: "Non-fiction", items: [s("Textbooks", "textbook"), s("Cooking", "cook"), s("NZ & history", "nz"), s("Self-help", "self")] },
    ],
    band: { kicker: "Keep reading", title: "Good books\nfor great minds", button: "Ask about a title", badge: "Stories\nworth sharing" },
  },
  vehicles: {
    kicker: "Vehicles · Checked & ready",
    headline: "Drive away with confidence",
    sub: "Quality cars, utes and vans from a trusted seller.",
    noun: "vehicles",
    cta: "Book a test drive",
    features: [
      { icon: "Car", label: "Quality vehicles" },
      { icon: "ClipboardText", label: "Vehicle checks" },
      { icon: "Wrench", label: "Serviced" },
      { icon: "Handshake", label: "Fair deals" },
    ],
    menus: [
      { label: "Vehicles", items: [s("Cars", "car"), s("Utes", "ute"), s("Vans", "van"), s("SUVs", "suv"), s("EVs & hybrids", "hybrid")] },
      { label: "Services", items: [s("Trade-ins", "trade"), s("Servicing", "service"), s("WOF", "wof")] },
    ],
    band: { kicker: "Ready to roll", title: "Great cars\nfor greater journeys", button: "Book a test drive", badge: "Checked\n& ready" },
  },
  food: {
    kicker: "Catering · Fresh & seasonal",
    headline: "Delicious food for every occasion",
    sub: "From office lunches to weddings, we cook fresh and deliver on time.",
    noun: "dishes",
    cta: "Get a quote",
    features: [
      { icon: "ChefHat", label: "Expert chefs" },
      { icon: "Leaf", label: "Fresh ingredients" },
      { icon: "Truck", label: "On-time delivery" },
      { icon: "Confetti", label: "Events of any size" },
    ],
    menus: [
      { label: "Menu", items: [s("Starters", "starter"), s("Mains", "main"), s("Desserts", "dessert"), s("Platters", "platter"), s("Drinks", "drink"), s("Vegan & gluten-free", "vegan")] },
      { label: "Catering", items: [s("Weddings", "wedding"), s("Corporate", "corporate"), s("Birthdays & parties", "party"), s("Office lunches", "lunch"), s("Private chef", "chef")] },
    ],
    band: { kicker: "Make it special", title: "Great food for\ngreater moments", button: "Plan my menu", badge: "Free\ntasting" },
  },
  health: {
    kicker: "Health & wellness · Qualified practitioners",
    headline: "Feel better, live better",
    sub: "Caring, qualified practitioners focused on you.",
    noun: "treatments",
    cta: "Book a session",
    features: [
      { icon: "Certificate", label: "Registered practitioners" },
      { icon: "CalendarCheck", label: "Easy booking" },
      { icon: "Heartbeat", label: "Personal care" },
      { icon: "Lock", label: "Private & confidential" },
    ],
    menus: [
      { label: "Treatments", items: [s("Massage", "massage"), s("Physio", "physio"), s("Nutrition", "nutrition"), s("Counselling", "counsel"), s("Personal training", "training"), s("Yoga & pilates", "yoga")] },
      { label: "Plans", items: [s("First visit", "first"), s("Packages", "package"), s("Gift vouchers", "voucher")] },
    ],
    band: { kicker: "Your wellbeing first", title: "Care that\nmoves you forward", button: "Book now", badge: "New client\noffer" },
  },
  events: {
    kicker: "Events & weddings · Planned to perfection",
    headline: "Moments people remember",
    sub: "Planning, styling and hire for weddings, parties and corporate events.",
    noun: "services",
    cta: "Check availability",
    features: [
      { icon: "Sparkle", label: "Full styling" },
      { icon: "CalendarCheck", label: "Stress-free planning" },
      { icon: "Users", label: "Any guest count" },
      { icon: "Camera", label: "Photo-ready setups" },
    ],
    menus: [
      { label: "Events", items: [s("Weddings", "wedding"), s("Birthdays", "birthday"), s("Corporate", "corporate"), s("Baby showers", "shower"), s("Engagements", "engage")] },
      { label: "Hire", items: [s("Decor", "decor"), s("Furniture", "furniture"), s("Lighting", "light"), s("Marquees", "marquee"), s("DJ & sound", "dj")] },
    ],
    band: { kicker: "Let's celebrate", title: "Your day,\nbeautifully done", button: "Plan my event", badge: "Free\nconsult" },
  },
  trades: {
    kicker: "Licensed trades · Quality workmanship",
    headline: "Built right, built to last",
    sub: "Licensed builders and tradespeople for homes and businesses.",
    noun: "services",
    cta: "Get a quote",
    features: [
      { icon: "Certificate", label: "Licensed & certified" },
      { icon: "HardHat", label: "Safe sites" },
      { icon: "ShieldCheck", label: "Workmanship guarantee" },
      { icon: "Clock", label: "On schedule" },
    ],
    menus: [
      { label: "Trades", items: [s("Building", "build"), s("Plumbing", "plumb"), s("Electrical", "electric"), s("Painting", "paint"), s("Roofing", "roof"), s("Carpentry", "carpent")] },
      { label: "Projects", items: [s("Renovations", "renovat"), s("Kitchens", "kitchen"), s("Bathrooms", "bathroom"), s("Decks & fences", "deck"), s("Repairs", "repair")] },
    ],
    band: { kicker: "Build with confidence", title: "Quality work\nfrom the ground up", button: "Request a quote", badge: "Free\nsite visit" },
  },
  cleaning: {
    kicker: "Cleaning · Spotless every time",
    headline: "A cleaner space, a clearer mind",
    sub: "Reliable home, office and end-of-tenancy cleaning.",
    noun: "services",
    cta: "Book a clean",
    features: [
      { icon: "Sparkle", label: "Spotless results" },
      { icon: "Leaf", label: "Eco products" },
      { icon: "ShieldCheck", label: "Vetted cleaners" },
      { icon: "CalendarCheck", label: "Flexible times" },
    ],
    menus: [
      { label: "Cleaning", items: [s("Home cleaning", "home"), s("Office cleaning", "office"), s("End of tenancy", "tenancy"), s("Carpets", "carpet"), s("Windows", "window"), s("Deep clean", "deep")] },
      { label: "Plans", items: [s("One-off", "one-off"), s("Weekly", "weekly"), s("Fortnightly", "fortnight"), s("Quotes", "quote")] },
    ],
    band: { kicker: "Come home happy", title: "Clean homes,\nhappy people", button: "Get a price", badge: "Satisfaction\nguaranteed" },
  },
  garden: {
    kicker: "Garden & landscaping · Local experts",
    headline: "Outdoor spaces you'll love",
    sub: "Garden design, landscaping and maintenance all year round.",
    noun: "services",
    cta: "Get a quote",
    features: [
      { icon: "Plant", label: "Garden design" },
      { icon: "Tree", label: "Tree care" },
      { icon: "Drop", label: "Irrigation" },
      { icon: "CalendarCheck", label: "Regular care" },
    ],
    menus: [
      { label: "Services", items: [s("Lawn mowing", "lawn"), s("Landscaping", "landscap"), s("Hedges & trees", "tree"), s("Planting", "plant"), s("Irrigation", "irrigat")] },
      { label: "Shop", items: [s("Plants", "plant"), s("Pots", "pot"), s("Soil & mulch", "soil"), s("Tools", "tool")] },
    ],
    band: { kicker: "Grow with us", title: "Beautiful gardens,\nall year round", button: "Book a visit", badge: "Free\nquote" },
  },
  realestate: {
    kicker: "Real estate · Local market experts",
    headline: "Find your place",
    sub: "Homes to buy and rent, plus honest advice on selling.",
    noun: "properties",
    cta: "Talk to an agent",
    features: [
      { icon: "House", label: "Local listings" },
      { icon: "Key", label: "Rentals" },
      { icon: "ChartLineUp", label: "Free appraisals" },
      { icon: "Handshake", label: "Honest advice" },
    ],
    menus: [
      { label: "Properties", items: [s("For sale", "sale"), s("For rent", "rent"), s("Apartments", "apartment"), s("Houses", "house"), s("Sections", "section"), s("Commercial", "commercial")] },
      { label: "Services", items: [s("Free appraisal", "apprais"), s("Property management", "manage"), s("Selling advice", "sell")] },
    ],
    band: { kicker: "Your next move", title: "The right home\nis closer than you think", button: "Book a viewing", badge: "Free\nappraisal" },
  },
  education: {
    kicker: "Lessons & tutoring · Learn with experts",
    headline: "Learn something great",
    sub: "Friendly tutors and teachers for every age and level.",
    noun: "lessons",
    cta: "Book a lesson",
    features: [
      { icon: "GraduationCap", label: "Qualified tutors" },
      { icon: "UserFocus", label: "One-on-one" },
      { icon: "Laptop", label: "Online or in person" },
      { icon: "Trophy", label: "Real results" },
    ],
    menus: [
      { label: "Subjects", items: [s("Maths", "math"), s("English", "english"), s("Science", "science"), s("Languages", "language"), s("NCEA prep", "ncea")] },
      { label: "Lessons", items: [s("Music", "music"), s("Art", "art"), s("Driving", "driving"), s("Swimming", "swim"), s("Coding", "coding")] },
    ],
    band: { kicker: "Start today", title: "Every lesson\nbuilds confidence", button: "Book a trial", badge: "First lesson\ndiscount" },
  },
  travel: {
    kicker: "Travel & tourism · Explore Aotearoa",
    headline: "Adventures worth sharing",
    sub: "Tours, stays and experiences run by locals who know the way.",
    noun: "experiences",
    cta: "Check dates",
    features: [
      { icon: "MapTrifold", label: "Local guides" },
      { icon: "Mountains", label: "Unique places" },
      { icon: "Users", label: "Small groups" },
      { icon: "CalendarCheck", label: "Easy booking" },
    ],
    menus: [
      { label: "Experiences", items: [s("Tours", "tour"), s("Adventure", "adventure"), s("Food & wine", "wine"), s("Nature", "nature"), s("Water activities", "water")] },
      { label: "Stay", items: [s("Accommodation", "accommod"), s("Packages", "package"), s("Transfers", "transfer"), s("Gift vouchers", "voucher")] },
    ],
    band: { kicker: "See more", title: "Unforgettable trips\nstart here", button: "Plan my trip", badge: "Local\nexperts" },
  },
  photo: {
    kicker: "Photo & video · Creative studio",
    headline: "Stories told in pictures",
    sub: "Photography and video for weddings, families and brands.",
    noun: "packages",
    cta: "Check availability",
    features: [
      { icon: "Camera", label: "Pro equipment" },
      { icon: "FilmSlate", label: "Video & drone" },
      { icon: "Image", label: "Edited images" },
      { icon: "Clock", label: "Fast delivery" },
    ],
    menus: [
      { label: "Photography", items: [s("Weddings", "wedding"), s("Family & portraits", "portrait"), s("Events", "event"), s("Products", "product"), s("Real estate", "real estate")] },
      { label: "Video", items: [s("Wedding films", "film"), s("Brand videos", "brand"), s("Drone", "drone"), s("Social media", "social")] },
    ],
    band: { kicker: "Capture it", title: "Memories that\nlast forever", button: "Book a shoot", badge: "Free\nconsult" },
  },
  digital: {
    kicker: "IT & digital · Tech made easy",
    headline: "Technology that works for you",
    sub: "Websites, IT support and digital marketing for small businesses.",
    noun: "services",
    cta: "Get a quote",
    features: [
      { icon: "Code", label: "Web & apps" },
      { icon: "Headset", label: "Friendly support" },
      { icon: "ShieldCheck", label: "Secure setup" },
      { icon: "ChartLineUp", label: "Growth focused" },
    ],
    menus: [
      { label: "Services", items: [s("Websites", "website"), s("IT support", "support"), s("Computer repairs", "repair"), s("Networks & wifi", "network"), s("Cloud & email", "cloud")] },
      { label: "Marketing", items: [s("SEO", "seo"), s("Social media", "social"), s("Google ads", "ads"), s("Branding", "brand")] },
    ],
    band: { kicker: "Go digital", title: "Smart tech,\nsimple support", button: "Talk to us", badge: "Free\ntech check" },
  },
  autoservice: {
    kicker: "Car services · Trusted mechanics",
    headline: "Keep your car running right",
    sub: "Servicing, WOF, repairs and detailing by trusted local mechanics.",
    noun: "services",
    cta: "Book a service",
    features: [
      { icon: "Wrench", label: "Qualified mechanics" },
      { icon: "Gauge", label: "Diagnostics" },
      { icon: "ShieldCheck", label: "Warranty on work" },
      { icon: "Clock", label: "Same-day service" },
    ],
    menus: [
      { label: "Services", items: [s("WOF", "wof"), s("Servicing", "servic"), s("Brakes", "brake"), s("Tyres", "tyre"), s("Diagnostics", "diagnos"), s("Air con", "air con")] },
      { label: "Care", items: [s("Detailing", "detail"), s("Panel & paint", "panel"), s("Windscreens", "windscreen"), s("Towing", "tow")] },
    ],
    band: { kicker: "Drive with confidence", title: "Expert care\nfor every car", button: "Book now", badge: "WOF\nwhile you wait" },
  },
};

// Tipos de página que não são categoria de anúncio (PAGE_TYPES em categories.ts).
// Os textos valem para qualquer empresa do tipo: nada de promessa que só o dono pode fazer (aula grátis, prazo de entrega, certificado).
Object.assign(STOREFRONTS, {
  academy: {
    ownWords: true,
    kicker: "Classes",
    headline: "Your first class starts here",
    sub: "See the week's classes, pick one that suits you and message us to book a trial.",
    noun: "classes",
    cta: "Book a trial class",
    features: [
      { icon: "HandWaving", label: "Beginners welcome" },
      { icon: "CalendarDots", label: "Classes through the week" },
      { icon: "UsersThree", label: "In-person coaching" },
      { icon: "ChatsCircle", label: "Ask the coach on Kiosk" },
    ],
    menus: [
      { label: "Classes", items: [s("Kids", "kids"), s("Teens", "teen"), s("Beginners", "beginner"), s("Adults", "adult"), s("Women", "women"), s("No-gi", "no-gi"), s("Capoeira", "capoeira"), s("Competition", "competition"), s("Open mat", "open mat")] },
      { label: "Join", items: [s("Trial class", "trial"), s("Private lessons", "private"), s("Memberships", "membership"), s("Uniforms & gear", "uniforms")] },
    ],
    steps: {
      kicker: "New here?",
      title: "How your first class works",
      items: [
        { title: "Pick a class", text: "Find a day and time that suits you or your child." },
        { title: "Send us a message", text: "Tell us your experience, even if it's none. We'll confirm your spot and answer your questions." },
        { title: "Come and train", text: "Wear comfortable sports clothes, bring water and arrive a few minutes early to meet the coach." },
      ],
    },
    band: { kicker: "Ready when you are", title: "Step on the mat\nthis week", button: "Book a trial class", badge: "Beginners\nwelcome" },
  },
  market: {
    ownWords: true,
    kicker: "Groceries & imports",
    headline: "Flavours worth the journey",
    sub: "Browse the range and message us to order, for your home or your business.",
    noun: "products",
    cta: "Ask about an order",
    features: [
      { icon: "Package", label: "Browse the full range" },
      { icon: "Truck", label: "Ask about delivery" },
      { icon: "Storefront", label: "Homes and businesses" },
      { icon: "ChatsCircle", label: "Order by chat on Kiosk" },
    ],
    menus: [
      { label: "Pantry", items: [s("Beans & grains", "beans"), s("Flours & mixes", "flour"), s("Sauces & spices", "sauce"), s("Snacks & sweets", "snack"), s("Coffee & drinks", "drink")] },
      { label: "Fridge & freezer", items: [s("Açaí", "açaí"), s("Frozen fruit", "frozen fruit"), s("Cheese", "cheese"), s("Meat", "meat"), s("Toppings", "topping")] },
    ],
    tiles: true,
    channels: {
      title: "How would you like to buy?",
      items: [
        { icon: "House", title: "For your home", text: "Tell us what you'd like and where you are. We'll confirm price and delivery.", cta: "Order for home" },
        { icon: "Coffee", title: "For cafés and restaurants", text: "Ask about case sizes, trade prices and regular orders for your menu.", cta: "Ask for trade prices" },
        { icon: "Storefront", title: "For shops and gyms", text: "Ask about stocking our products and what sells well on the shelf.", cta: "Ask about stocking" },
      ],
    },
    band: { kicker: "Cafés, shops and gyms", title: "Put it on\nyour menu", button: "Ask for trade prices", badge: "Trade orders\nby chat" },
  },
  cosmetics: {
    ownWords: true,
    kicker: "Beauty and personal care",
    headline: "Beauty that feels like you",
    sub: "Hair, skin and fragrance. Browse the range and message us to order.",
    noun: "products",
    cta: "Chat to order",
    features: [
      { icon: "Sparkle", label: "Hair, skin and fragrance" },
      { icon: "Truck", label: "Ask about delivery" },
      { icon: "HandHeart", label: "Help choosing" },
      { icon: "ChatsCircle", label: "Order by chat on Kiosk" },
    ],
    menus: [
      { label: "Hair", items: [s("Shampoo", "shampoo"), s("Masks & treatments", "hair mask"), s("Leave-in", "leave-in"), s("Hair oils", "hair oil")] },
      { label: "Body & fragrance", items: [s("Body lotions", "body lotion"), s("Body oils", "body oil"), s("Bath & shower", "shower"), s("Body splash", "body splash"), s("Perfume", "perfume"), s("Makeup", "makeup")] },
    ],
    finder: {
      title: "What does your hair or skin need today?",
      items: [
        { icon: "Waves", label: "Defined curls", q: "curls" },
        { icon: "Drop", label: "Hair repair", q: "hair mask" },
        { icon: "HandHeart", label: "Softer skin", q: "soft skin" },
        { icon: "Shower", label: "Shower ritual", q: "shower" },
        { icon: "Sun", label: "A golden glow", q: "glow" },
        { icon: "SprayBottle", label: "Light fragrance", q: "body splash" },
        { icon: "Flower", label: "Perfume", q: "perfume" },
      ],
    },
    lookbook: { title: "See it worn", text: "Tap a photo to see the product." },
    band: { kicker: "Not sure where to start?", title: "Tell us about your hair or skin", button: "Ask for a suggestion", badge: "Chat\non Kiosk" },
  },
} satisfies Record<string, Partial<Storefront>>);

// Textos próprios de uma loja específica (por slug), por cima dos do segmento.
// The Cookie Lab é uma empresa real (thecookielab.nz): textos tirados do site dela, sem ofertas inventadas.
const h = (hour: number, min = 0) => hour * 60 + min;
const LUNCH_WEEK: [number, number] = [h(11, 30), h(14, 30)], LUNCH_WEEKEND: [number, number] = [h(11, 30), h(15)], DINNER: [number, number] = [h(17), h(21)];
const FOGO_NIGHT: [number, number] = [h(16, 30), h(22, 30)], FOGO_G = "2022/02/FOGO-Brazilian-Restaurant-Queenstown-";
const fogo = (path: string) => `https://fogo.nz/wp-content/uploads/${path}`;
const STORE_OVERRIDES: Record<string, Partial<Storefront>> = {
  "demo-the-cookie-lab": {
    kicker: "Bakery · Handmade in Wellington",
    headline: "Spread the love, one cookie at a time",
    noun: "cookies",
    cta: "Order cookies",
    features: [
      { icon: "Cookie", label: "Handmade gourmet cookies" },
      { icon: "Sparkle", label: "Premium ingredients" },
      { icon: "Oven", label: "Small-batch, freshly baked" },
      { icon: "Truck", label: "Local delivery or pickup" },
    ],
    menus: [
      { label: "Cookies", items: [s("Brigadeiro", "brigadeiro"), s("Nutella", "nutella"), s("Red Velvet", "red velvet"), s("Caramel", "caramel"), s("Oreo", "oreo"), s("Lemon", "lemon")] },
      { label: "Order", items: [s("Gift packs", "pack"), s("Cafés & wholesale", "wholesale")] },
    ],
    heroSlides: [{ img: "https://raw.githubusercontent.com/cadudta-lgtm/online-kiosk/kiosk-site/public/demo/cookielab/banner-nutella.jpg", label: "Nutella gourmet cookie", href: "/listing/demo_ad_cookielab_1" }],
    band: { kicker: "Freshly baked · Made with love", title: "Big cookies,\ngenerous fillings", button: "Order a box", badge: "120g\ncookies" },
  },
  // Brazil Express é uma empresa real (brasil.co.nz): fatos (desde 2009, prazos, atacado) conferidos no site dela em 22/dez/2026.
  // Fotos do banner: Unsplash (Rodrigo Rodrigues, Mikey Frost, Emerson Vieira, rodolfo allen, Junior Bazzo, Snappr, Chantal Lim, Farhad Ibrahimzade, Lee Milo, David Foodphototasty).
  // Paisagens de fundo: Unsplash (Fernando de Noronha: Rodolfo Barretto e Ze Paulo; Lençóis Maranhenses: Léo Castro).
  // Logos: sempre a arte original, sem cortar nem mexer (regra do Carlos, 23/dez/2026).
  "brazil-express": {
    theme: "market",
    wideLogo: true,
    logoColors: { main: "#0F7A49", second: "#20528B", sun: "#FBD215" }, // medidas no arquivo do logo
    kicker: "Brazilian groceries · Importing since 2009",
    headline: "The taste of Brazil, delivered across New Zealand",
    noun: "products",
    cta: "Ask about an order",
    features: [
      { icon: "Package", label: "Importing from Brazil since 2009" },
      { icon: "Truck", label: "North Island in 2\u2060–\u20603 working days" },
      { icon: "MapTrifold", label: "South Island in 3\u2060–\u20605 working days" },
      { icon: "Storefront", label: "Retail and wholesale" },
    ],
    menus: [
      { label: "Pantry", items: [s("Beans & grains", "beans"), s("Flours & mixes", "flour"), s("Spices & sauces", "seasoning"), s("Snacks & sweets", "snack"), s("Drinks", "drink")] },
      { label: "Home & BBQ", items: [s("Churrasco", "churrasco"), s("Hair care", "hair cream"), s("Outdoor", "outdoor")] },
    ],
    heroSlides: [
      // Os três temas do carrossel do site deles. Fotos enviadas ou indicadas pelo Carlos (suco: casamadeira.com.br), tratadas: sem ícones, resolução maior. `sm` = foto do celular (5:4).
      { img: "/demo/brazil-express/suco-uva.jpg", sm: "/demo/brazil-express/suco-uva-sm.jpg", label: "Grape juice", q: "grape juice", pos: "right center" },
      { img: "/demo/brazil-express/chocottone.jpg", sm: "/demo/brazil-express/chocottone-sm.jpg", label: "Panettone", q: "panettone", pos: "right center" },
      // O Guaraná está esgotado no site deles: a legenda abre as bebidas, sem prometer a lata.
      { img: "/demo/brazil-express/guarana.jpg", sm: "/demo/brazil-express/guarana-sm.jpg", label: "Brazilian drinks", q: "drink", pos: "right center" },
      { img: unsplash("1784217066854-f2d84aa49532"), label: "Pão de queijo", q: "pão de queijo" },
      { img: unsplash("1558030154-d3605e91d892"), label: "Churrasco", q: "churrasco" },
    ],
    band: { kicker: "Cafés, restaurants and shops", title: "Stock up on\nBrazilian favourites", button: "Ask about wholesale", badge: "Wholesale\navailable", img: unsplash("1709229851054-a09c8f7bd7e3", 1200) },
    tiles: true,
    brandWall: {
      title: "Imported brands since 2009", // as marcas da página inicial deles
      logos: [
        { name: "Bauducco", img: wix("d6f6f9_9b8d21bc2e234c1ea3a01d902dd94d79~mv2.png") },
        { name: "Guaraná Antarctica", img: wix("d6f6f9_70cca2bcd959457fa4ba4365a595610b~mv2.jpg") },
        { name: "Casa Madeira", img: wix("d6f6f9_ee356b48fc5e41d191f2c91636d834f3~mv2.jpg") },
        { name: "Amafil", img: wix("d6f6f9_8f0f964506a0416694bb3a5ab9738fc3~mv2.png") },
        { name: "Yoki", img: wix("844a04_007e6627a22146b7a5530bd7cc9b6a2b~mv2.jpg") },
        { name: "Maguary", img: wix("d6f6f9_7c7b596c714845bf8cc813bb0090afc6~mv2.png") },
        { name: "Cepêra", img: wix("844a04_1a12ed3c6cd640bdacc713db7370fbf1~mv2.png") },
        { name: "Pampero", img: wix("d6f6f9_4e7eea67a88e42e990397bcb3c14df91~mv2.jpg") },
        { name: "Skala", img: wix("d6f6f9_bb73645dce674bffbb50ff3817786fca~mv2.jpg") },
        { name: "Mor", img: wix("844a04_e991626e73cd42ac9483089da29b1ebb~mv2.png") },
        { name: "Nestlé", img: wix("d6f6f9_554b6da9e58d4d1ba7d29244c3212bf2~mv2.jpg") },
        { name: "Lacta", img: wix("844a04_9fe9e8f0bfd64345bc0538c8800ceb7b~mv2.jpg") },
        { name: "Melitta", img: wix("d6f6f9_a5de9b8421f34df09fa9a879afff1b3b~mv2.png") },
        { name: "Pilão", img: wix("844a04_72ce997779094254a40fa6a189a209f1~mv2.png") },
        { name: "Predilecta", img: wix("844a04_8168713fbe9c4a41840a6c152c98bbb8~mv2.png", "x_0,y_0,w_237,h_119") },
        { name: "Da Terrinha", img: wix("d6f6f9_9b62b492370047a193181d10e099af0d~mv2.webp") },
        { name: "Oderich", img: wix("844a04_3243b89dc96d4d5b87ecd19642627fd9~mv2.png") },
        { name: "Barão", img: wix("844a04_70eab8a95d82496196af8a59e6007d4d~mv2.png") },
        { name: "Natupalm", img: wix("d6f6f9_422617ba6fe24f4488bc7ebf0212fe6f~mv2.jpg") },
        { name: "Aroma D'Minas", img: wix("d6f6f9_146e1892b8e44ea998dcd2bbb07419ab~mv2.jpg") },
      ],
    },
    scenery: {
      features: unsplash("1583078576664-667ef9c59be4", 1600),
      tiles: unsplash("1672271688662-3a03bbb75ec9", 1600),
      catalogue: unsplash("1614723141070-2eec18977122", 1600),
    },
    brands: ["Amafil", "Bauducco", "Casa Madeira", "Cepêra", "Maguary", "Mor", "Pampero", "Skala", "Yoki"],
    occasions: [
      { title: "Pão de queijo morning", text: "Warm cheese bread and coffee, from a mix or from scratch.", q: "pão de queijo", img: unsplash("1559141680-d0bd7bc5af84", 900) },
      { title: "Feijoada at home", text: "Black beans, farofa and a little heat on the side.", q: "feijoada", img: unsplash("1734771771447-d943e2b5f4d5", 900) },
      { title: "Sunday churrasco", text: "Good charcoal and cassava flour for the farofa.", q: "churrasco", img: unsplash("1586058584825-c1e87ed735b4", 900) },
    ],
  },
  // Pure Brazil é uma empresa real (purebrazil.co.nz): entregas, horário, endereço e frases conferidos no site dela em 23/dez/2026.
  // A foto do topo é a do site dela, recortada para ficar sem o texto. As fotos de campanha das marcas ficam só no rascunho, não aqui.
  "pure-brazil": {
    logoColors: { main: "#1e71b7", second: "#3aab35", sun: "#fcd22e" },
    priceNote: "All prices are in New Zealand dollars. Delivery is free in New Zealand on orders over $199.",
    kicker: "Brazilian beauty store",
    features: [
      { icon: "SealCheck", label: "100% original Brazilian brands" },
      { icon: "Leaf", label: "Vegan and natural options" },
      { icon: "Truck", label: "Free NZ delivery on larger orders" },
      { icon: "Storefront", label: "Free pick-up in Mount Albert" },
    ],
    heroSlides: [
      // Campanha da Natura com os produtos ao redor da modelo: aparece inteira, sem cortar as embalagens.
      { img: "https://production.na01.natura.com/dw/image/v2/BFKR_PRD/on/demandware.static/-/Sites-NatBrazil-Library/default/dw8b7013b1/Categorias%20-%202026/Ciclo%2019/Movimento%20Verao/76221-movimento-verao-main-desk.jpg", label: "Natura Tododia", q: "tododia", wide: true },
      { img: "https://www.purebrazil.co.nz/cdn/shop/files/foto_3x-100_bb5eecb3-e93e-4f7a-a161-1cc6e89906de.jpg?v=1777698776&crop=region&crop_left=1370&crop_top=1060&crop_width=1870&crop_height=1870&width=1400", bg: "#3f5f1c" },
    ],
    lookbook: { title: "Brazilian beauty, worn well", text: "The faces and hands behind each product. Tap a photo to see it up close." },
    brandNotes: {
      Natura: "Tododia and Ekos body care, and Essencial perfume.",
      "O Boticário": "Nativa SPA body oils and Malbec cologne.",
      Eudora: "Siàge shampoo and masks for damaged hair.",
      "Salon Line": "Leave-ins made for waves, curls and coils.",
      Skala: "Generous 1 kg tubs, mask and leave-in in one.",
      Lola: "Light leave-in spray for soft, shiny hair.",
      Wepink: "Body splash, whipped body wash and golden glow.",
    },
    faq: [
      { q: "How long does delivery take?", a: "Parcels are sent Monday to Friday and take 2 to 5 working days in New Zealand. Aerosols take 5 to 7 working days and can't go to a PO box." },
      { q: "How much is delivery?", a: "Delivery is free in New Zealand on larger orders. The minimum order is on our prices page. For smaller orders, send us your suburb and we'll tell you the cost." },
      { q: "Can I pick up my order?", a: "Yes, pick-up is free at 6A Lloyd Ave, Mount Albert, Auckland. Message us first so your order is ready." },
      { q: "Do you send to Australia?", a: "Yes. The only products we can't send to Australia are perfumes." },
      { q: "Are the products original?", a: "Yes. We sell 100% original products from Brazilian brands." },
    ],
    visit: { address: "6A Lloyd Ave, Mount Albert, Auckland", hours: "Monday to Saturday, 9am to 6pm", phone: "+64 210 870 5674" },
  },
  // Kika's Kitchen é uma empresa real (kikaskitchen.co.nz): cardápio, preços, história e reserva conferidos no site dela em 23/dez/2026; horários, na First Table.
  // Fotos: Unsplash (Emerson Vieira na capa reserva, Felippe Lopes na picanha). A fachada vem do site dela; as outras fotos da casa ficam só no rascunho.
  "kikas-kitchen": {
    theme: "brasa",
    // Carvão em brasa: Adobe Stock 475689820, do acervo gratuito.
    backdrop: { img: "/demo/kikas-kitchen/brasa.webp", sm: "/demo/kikas-kitchen/brasa-sm.webp", color: "#170d08" },
    ownWords: true,
    kicker: "Brazilian churrasco",
    headline: "Brazil, cooked over charcoal",
    sub: "Picanha, sharing boards and Brazilian snacks from a family kitchen on the North Shore.",
    noun: "dishes",
    cta: "Book a table",
    menus: [],
    house: {
      hero: { img: unsplash("1558030006-450675393462", 2000), pos: "50% 60%", mpos: "46% 60%" },
      shifts: { 0: [LUNCH_WEEKEND, [h(17), h(20, 30)]], 2: [LUNCH_WEEK, DINNER], 3: [LUNCH_WEEK, DINNER], 4: [LUNCH_WEEK, DINNER], 5: [LUNCH_WEEK, DINNER], 6: [LUNCH_WEEKEND, DINNER] },
      hours: [
        { days: "Monday", times: "Closed" },
        { days: "Tuesday to Friday", times: "11:30am to 2:30pm, 5pm to 9pm" },
        { days: "Saturday", times: "11:30am to 3pm, 5pm to 9pm" },
        { days: "Sunday", times: "11:30am to 3pm, 5pm to 8:30pm" },
      ],
      bookUrl: "https://booking.resdiary.com/widget/Standard/KikasKitchenRosedale/10372",
      places: [
        { name: "Rosedale", address: "1/32 Constellation Drive, Rosedale, Auckland 0632", map: "https://maps.app.goo.gl/AgPKXyyjmhw3sLou9", phone: "09 558 4532", tel: "+6495584532" },
        { name: "Mission Bay", address: "55 Tamaki Drive, Mission Bay, Auckland 1071", map: "https://www.google.com/maps/search/?api=1&query=Kika%27s+Mission+Bay+55+Tamaki+Drive+Auckland", phone: "09 521 0760", tel: "+6495210760", note: "Call first to check today's hours." },
      ],
      board: {
        sizes: [{ people: 2, price: 80 }, { people: 4, price: 115 }], pick: 4, pickSauces: 2, pickSides: 2,
        meats: [
          { name: "Alcatra", text: "Beef rump, flame-grilled" },
          { name: "Alcatra ao alho", text: "Beef rump with garlic butter" },
          { name: "Frango", text: "Chicken breast, garlic and herbs" },
          { name: "Panceta", text: "Pork belly, cumin and rosemary" },
          { name: "Carneiro", text: "Lamb in red wine, garlic and mint" },
          { name: "Linguiça toscana", text: "Brazilian pork sausage" },
          { name: "Halloumi", text: "Grilled cheese" },
        ],
        sauces: ["Kika's sauce", "Chimichurri", "Garlic sauce", "Blue cheese", "Creamy mushroom"],
        sides: ["Fried cassava", "Fries", "Mashed potato", "Potato salad", "White rice", "Rice with veggies", "Beans", "Green salad"],
      },
      courseNotes: {
        Churrasco: "Each comes with two sides and one sauce. Extra side $7, extra sauce $3.50.",
        "To share": "Four meats, two sauces and two sides of your choice.",
        "To start": "Small plates and Brazilian snacks for the table.",
        Lunch: "Tuesday to Friday.",
      },
      cut: { title: "Picanha", say: "pee-KAHN-ya", text: "The most prized cut of beef in Brazil. The fat stays on while it cooks over charcoal, so the meat keeps its juice and flavour. Kika's serves 100-day grain-fed Wagyu, marble score 3 to 4.", img: unsplash("1702288824191-3003d32484b1", 1600), pos: "50% 80%", q: "picanha" },
      story: { title: "It started with a trailer", text: "In 2020 a Brazilian family began cooking churrasco from a trailer in Auckland. The trailer became a restaurant, and it is still family-run, with the meat still cooked over charcoal the way it is done at home in Brazil.", img: "https://kikaskitchen.co.nz/wp-content/uploads/2024/04/Kikas-Kitchen-Shore.png", pos: "50% 40%" },
      menuNote: "Allergies or special diets? Tell the team when you book.",
    },
  },
  // FOGO é uma empresa real (fogo.nz, Queenstown): cardápio e preços dos PDFs de setembro de 2026, horários, salas e prêmios conferidos no site dela em 24/dez/2026.
  // Fotos do site deles; a paisagem é do Unsplash (grátis): The Remarkables e o lago Wakatipu. O logo é preto e branco, e a página usa esse preto e esse branco.
  "fogo-south-american": {
    theme: "rodizio",
    backdrop: { img: unsplash("1533610067042-1cee3c403282", 2200), sm: `${unsplash("1533610067042-1cee3c403282", 1000)}&h=1900&fit=crop&crop=focalpoint&fp-x=.62&fp-y=.5`, color: "#0b1214" },
    ownWords: true,
    kicker: "Brazilian BBQ in Queenstown",
    headline: "Fogo means fire",
    sub: "All-you-can-eat Brazilian barbecue, grilled over charcoal and carved at your table in the middle of Queenstown.",
    noun: "dishes",
    cta: "Book a table",
    menus: [],
    priceNote: "In New Zealand dollars, from FOGO's September 2026 menu. v: vegetarian. df: dairy free. dfo: dairy free option. gfo: gluten free option.",
    priceGroups: [
      { title: "BBQ platters for one", note: "Served with fries and garden salad.", items: [{ name: "BBQ ribs, full rack", price: "$59" }, { name: "BBQ ribs, half rack", price: "$35" }, { name: "Spiedo chicken, whole", price: "$59" }, { name: "Spiedo chicken, half", price: "$35" }, { name: "Half and half", price: "$59" }] },
      { title: "Sides and extras", items: [{ name: "Cheesy garlic bread (v)", price: "$18" }, { name: "Extra side", text: "Steamed vegetables, black beans, rice, roast potatoes, polenta, fries, garden salad, fried banana or BBQ pineapple", price: "$14" }, { name: "Surf and turf upgrade", text: "On any cut from the grill", price: "$14" }, { name: "Extra sauce", text: "Farofa, chimichurri, tomato salsa or malagueta chilli", price: "$3.50" }] },
      { title: "At the bar", note: "Ask the team for the price of a caipirinha.", items: [{ name: "House cocktails", text: "Margarita, Brazil 66, Pineapple Pinga, Guavapolitan, Fogo Colada and more", price: "$24" }, { name: "Fogo Sangria", text: "Glass, or $35 for a jug", price: "$16" }, { name: "Fogo Chopp, on tap", price: "$15" }, { name: "Brazilian lemonade", text: "Lime, sugar and condensed milk", price: "$7" }] },
    ],
    house: {
      hero: { img: fogo("2020/08/IMG_6507-scaled.jpg"), pos: "50% 46%", mpos: "72% 50%" },
      shifts: { 0: [[h(12), h(16)], FOGO_NIGHT], 1: [FOGO_NIGHT], 2: [FOGO_NIGHT], 3: [FOGO_NIGHT], 4: [FOGO_NIGHT], 5: [[h(12), h(16)], FOGO_NIGHT], 6: [[h(12), h(16)], FOGO_NIGHT] },
      hours: [{ days: "Monday to Thursday", times: "4:30pm to 10:30pm" }, { days: "Friday to Sunday", times: "12pm to 4pm, 4:30pm to 10:30pm" }],
      bookUrl: "https://fogo.nz/reservations/",
      giftUrl: "https://fogo.nz/gift-voucher/",
      places: [{ name: "Queenstown", address: "32 Ballarat Street, Queenstown 9300", map: "https://www.google.com/maps/dir/?api=1&destination=FOGO+South+American+BBQ+Experience%2C+32+Ballarat+Street%2C+Queenstown", phone: "021 0809 3730", tel: "+642108093730", note: "The kitchen closes at 9:30pm. Holiday hours can be different." }],
      courseNotes: {
        "All-you-can-eat BBQ": "Every cut, with bottomless sides and sauces, and BBQ cinnamon pineapple to finish.",
        "Platters for two": "",
        "From the grill": "With mushroom sauce or chimichurri, and fries, polenta, garden salad or steamed vegetables.",
        "To start": "",
        Mains: "",
        Lunch: "Friday to Sunday, 12pm to 4pm.",
      },
      menuNote: "Platters, asado cuts, seafood and a vegetarian churrasco. Allergies? Tell your server.",
      rodizio: {
        title: "Green means keep it coming",
        text: "Your table has its own token. Leave it on green and the passadores keep arriving with skewers. Turn it to red when you need a break.",
        course: "All-you-can-eat BBQ",
        wall: [fogo("2020/08/IMG_5546-1024x683.jpg") + "#pos=60,50", fogo(FOGO_G + "45-1024x683.jpg"), fogo("2020/08/IMG_4716-1024x682.jpg") + "#pos=50,30", fogo(FOGO_G + "25-1024x683.jpg") + "#pos=40,50", fogo("2020/09/IMG_9545-683x1024.jpg") + "#pos=50,30"],
        cuts: [
          { name: "Picanha", group: "Beef", say: "pee-KAHN-ya", text: "Rump cap steak, the cut Brazilians wait for.", img: fogo(FOGO_G + "64-1536x1024.jpg") },
          { name: "Picanha com alho", group: "Beef", say: "pee-KAHN-ya kong AL-yo", text: "The same rump cap, with garlic.", img: fogo(FOGO_G + "7-1024x683.jpg") + "#pos=60,40" },
          { name: "Fraldinha", group: "Beef", say: "frow-JEEN-ya", text: "Flank steak covered in herbs.", img: fogo(FOGO_G + "46-1024x1024.jpg") + "#pos=50,40" },
          { name: "Costela de boi", group: "Beef", say: "kos-TEH-la jee BOY", text: "Beef short rib.", img: fogo("2019/08/fogo-8-1024x400.jpg") + "#pos=60,50" },
          { name: "Linguiça", group: "Pork", say: "leen-GWEE-sa", text: "Brazilian pork sausage.", img: fogo(FOGO_G + "26-1024x683.jpg") + "#pos=55,50" },
          { name: "Chorizo", group: "Pork", say: "cho-REE-so", text: "Smoky sausage.", img: fogo(FOGO_G + "27-1024x683.jpg") + "#pos=75,50" },
          { name: "Costela de porco", group: "Pork", say: "kos-TEH-la jee POR-ko", text: "Baby back ribs.", img: fogo("2020/08/IMG_5546-1024x683.jpg") + "#pos=66,50" },
          { name: "Barriga de porco", group: "Pork", say: "ba-HEE-ga jee POR-ko", text: "Pork belly.", img: fogo("2019/08/fogo-8-1024x400.jpg") + "#pos=30,50" },
          { name: "Cerdo mustard", group: "Pork", say: "SEHR-do", text: "Pork loin marinated in mustard.", img: fogo(FOGO_G + "3-1020x1024.jpg") + "#pos=50,70" },
          { name: "Porquitos", group: "Pork", say: "por-KEE-tos", text: "Pork wrapped in bacon.", img: fogo(FOGO_G + "29-683x1024.jpg") + "#pos=50,45" },
          { name: "Frango com bacon", group: "Chicken", say: "FRAN-go kong BAY-kon", text: "Chicken thigh wrapped in bacon.", img: fogo(FOGO_G + "53-683x1024.jpg") + "#pos=50,60" },
          { name: "Coração de frango", group: "Chicken", say: "ko-ra-SOWN jee FRAN-go", text: "Chicken hearts, a barbecue classic in Brazil.", img: fogo(FOGO_G + "51-1024x694.jpg") + "#pos=66,50" },
          { name: "Tulipa", group: "Chicken", say: "too-LEE-pa", text: "Marinated chicken wings.", img: fogo(FOGO_G + "45-1024x683.jpg") + "#pos=22,30" },
          { name: "Frango frito", group: "Chicken", say: "FRAN-go FREE-to", text: "Brazilian fried chicken.", img: fogo("2020/08/IMG_4472-1024x683.jpg") },
          { name: "Cordeiro", group: "Lamb", say: "kor-DAY-ro", text: "New Zealand lamb rump.", img: fogo("2020/09/IMG_9545-683x1024.jpg") + "#pos=50,75" },
          { name: "Croquetas", group: "Lamb", say: "kro-KEH-tas", text: "Lamb croquettes.", img: fogo("2020/08/IMG_4614-1024x683.jpg") },
          { name: "Abacaxi com canela", group: "To finish", say: "a-ba-ka-SHEE kong ka-NEH-la", text: "Pineapple with cinnamon, straight off the barbecue.", img: fogo(FOGO_G + "65-1024x1024.jpg") + "#pos=60,60" },
        ],
        sides: ["Black beans", "Brazilian rice", "Tomato salsa", "Roast potatoes", "Garden salad", "Farofa", "Garlic bread", "Fried banana"],
        sauces: ["BBQ", "Chimichurri", "Malagueta chilli", "Aioli"],
        lastTable: h(20, 30),
        plans: [
          { name: "Standard BBQ experience", text: "Every cut, sides and sauces" },
          { name: "BBQ and Brazilian cocktail", text: "With a cocktail from the bar" },
          { name: "BBQ and wine flight", text: "With a flight of wines" },
          { name: "From the grill or à la carte", text: "Platters, asado, salmon, veggie" },
        ],
      },
      mixer: {
        title: "Mix your caipirinha",
        text: "Pick a spirit, pick a fruit. That is how the bar at FOGO does Brazil's favourite cocktail.",
        bases: [{ name: "Cachaça", text: "Cachaça is the original, a Brazilian spirit made from sugar cane." }, { name: "Vodka", text: "With vodka, Brazilians call it a caipiroska." }, { name: "Gin", text: "With gin, the drink turns dry and floral." }],
        fruits: [
          { name: "Classic lime", color: "#b8d86a", img: fogo(FOGO_G + "13-1536x1024.jpg"), zoom: 420, pos: "80% 62%" },
          { name: "Strawberry and basil", color: "#e8364a", img: fogo("2020/08/IMG_4510-1536x1024.jpg"), zoom: 440, pos: "83% 52%" },
          { name: "Raspberry", color: "#8f1d44", img: fogo(FOGO_G + "13-1536x1024.jpg"), zoom: 420, pos: "37% 62%" },
          { name: "Passionfruit", color: "#e9b91f", img: fogo(FOGO_G + "13-1536x1024.jpg"), zoom: 420, pos: "59% 62%" },
          { name: "Mango and chilli", color: "#ff9a1f", img: fogo(FOGO_G + "13-1536x1024.jpg"), zoom: 420, pos: "15% 62%" },
        ],
      },
      groups: {
        title: "Bring everyone",
        text: "From a big birthday to a conference dinner, the barbecue is made for long tables, and functions can run until 1am, subject to booking.",
        rooms: [{ label: "Seated in the restaurant", people: "About 125" }, { label: "Whole venue to yourselves", people: "Up to 160" }, { label: "Private dining room", people: "40 to 50" }],
        img: fogo(FOGO_G + "6-1536x1024.jpg"), url: "https://fogo.nz/functions/",
      },
      story: { title: "Skewers, charcoal and mountains", text: "FOGO has been cooking over charcoal in Queenstown since 2019. The name is Portuguese for fire, and the menu speaks both of South America's barbecue languages: Brazilian churrasco and Argentinian asado.", img: "" },
      awards: [{ name: "Tripadvisor Best of the Best", years: "2022, 2023, 2025" }, { name: "Tripadvisor Travellers' Choice", years: "2021" }, { name: "Restaurant Guru, best BBQ in Queenstown", years: "2022" }],
      visitTitle: "Find the fire",
    },
  },
  // Branz Market Group é uma empresa real (branzmarketgroup.com e savoramazon.co.nz, mesmo endereço): preços, medidas das máquinas,
  // endereços e pedidos conferidos nos sites dela em 23/dez/2026.
  "branz-market-group": {
    priceNote: "All prices are in New Zealand dollars. The açaí tubs are before GST and freight.",
    theme: "market",
    kicker: "Açaí, soft-serve machines and Brazilian food",
    noun: "products",
    cta: "Ask for a quote",
    font: "Urbanist",
    // Açaí no pé: Kawê Rodrigues (Unsplash). Folhas: só açaizeiro, com a espécie confirmada no iNaturalist. A licença CC BY pede o crédito na página.
    backdrop: { img: "/demo/branz/natureza.webp", sm: "/demo/branz/natureza-sm.webp", color: "#0b1f15", credit: "Background photos of the açaí palm: Kawê Rodrigues, Guillaume Delaitre and Jackson Frost (CC BY 4.0, edited), Pedro Beja" },
    features: [
      { icon: "Leaf", label: "Organic açaí, certified by Ecocert" },
      { icon: "Boat", label: "Imported directly from Brazil" },
      { icon: "IceCream", label: "One tub to scoop or soft-serve" },
      { icon: "Storefront", label: "Served in 50+ stores in New Zealand" },
    ],
    heroSlides: [
      { img: "https://static.wixstatic.com/media/e3103e_68005e097da344bcbdd49985a95692aa~mv2.png/v1/fit/w_1100,h_1100,q_90/acai.png", label: "Açaí sorbet", q: "açaí sorbet", bg: "transparent" },
      { img: "https://static.wixstatic.com/media/e3103e_19ba52ca43f046779f5d4bbd0971b56b~mv2.png/v1/fit/w_1100,h_1100,q_90/machine.png", label: "Soft-serve machines", q: "soft-serve machine", bg: "transparent" },
    ],
    menus: [
      { label: "Frozen", items: [s("Açaí", "açaí sorbet"), s("Cupuaçu", "cupuaçu"), s("Pitaya", "pitaya")] },
      { label: "Pantry", items: [s("Beans", "beans")] },
      { label: "For your business", items: [{ ...s("Machines", "soft-serve machine"), img: "https://static.wixstatic.com/media/e3103e_4514b28aad4c4d3a9aba2b31512bef57~mv2.png/v1/crop/x_250,y_0,w_1980,h_1418/fit/w_500,h_360,q_90/machines.png" }, s("Wholesale packs", "wholesale")] },
    ],
    bowlCost: {
      title: "What does a bowl cost you?",
      text: "Pick a tub, set your bowl size and see the açaí cost before you order.",
      serves: "açaí sorbet",
      tubs: [
        { label: "10 kg tub", kg: 10, price: 150, units: 1, note: "$150 + GST, minimum 2 tubs" },
        { label: "6 × 3 kg tubs", kg: 18, price: 350, units: 6, note: "$350 + GST per pack of 6" },
      ],
    },
    compare: {
      title: "Find the machine for your counter",
      text: "Four Savor Soft models, all with France Tecumseh compressors and single-phase power. Team training and technical support come with every one.",
      items: [
        { name: "Macaw", q: "macaw", img: machine("af09e4966db84daebb0b93ed44b72420"), wide: machineWide("af09e4966db84daebb0b93ed44b72420"), big: "300", unit: "serves an hour", tags: ["Countertop", "Single flavour"], specs: [["Hopper", "8 L"], ["Cylinder", "2.1 L"], ["Size", "795 × 440 × 885 mm"], ["Power", "1,800 W"]] },
        { name: "Tucan", q: "soft tucan", img: machine("5cf2c114928f4e40b2f0ff8e17cb5ede"), wide: machineWide("5cf2c114928f4e40b2f0ff8e17cb5ede"), big: "400", unit: "serves an hour", tags: ["Countertop", "Twin twist"], specs: [["Hoppers", "2 × 8 L"], ["Cylinders", "2 × 1.8 L"], ["Size", "760 × 540 × 920 mm"], ["Power", "2,600 W"]] },
        { name: "Tucan Altu", q: "tucan altu", img: machine("673a66498a104cdb908b8ed31c3f4c14"), wide: machineWide("673a66498a104cdb908b8ed31c3f4c14"), big: "500", unit: "serves an hour", tags: ["Floor standing", "Twin twist"], specs: [["Hoppers", "2 × 10 L"], ["Cylinders", "2 × 2.1 L"], ["Size", "770 × 540 × 1,435 mm"], ["Power", "2,600 W"]] },
        { name: "Curassow", q: "curassow", img: machine("dd6c3ca8d9b74f488535fbd69afa7a12"), wide: machineWide("dd6c3ca8d9b74f488535fbd69afa7a12"), big: "650", unit: "serves an hour", tags: ["Floor standing", "Twin twist"], specs: [["Hoppers", "2 × 10 L"], ["Cylinders", "2 × 2.1 L"], ["Size", "800 × 620 × 1,460 mm"], ["Power", "2 × 2,600 W"]] },
      ],
    },
    origin: {
      title: "From the Amazon to your freezer",
      text: "Savor Amazon açaí grows in Pará, in the north of Brazil. We bring it to New Zealand ourselves.",
      shots: [
        { img: savor("harvest-1"), alt: "Men unloading baskets full of açaí berries from boats at sunset", title: "Baskets arriving at the port, Pará", pos: "50% 60%" },
        { img: savor("harvest-3"), alt: "Harvester holding a freshly cut bunch of açaí", title: "Picked by hand", pos: "50% 30%" },
        { img: savor("harvest-2"), alt: "Harvester in the forest with a tall bunch of açaí", title: "Straight from the forest", pos: "50% 25%" },
        { img: "https://static.wixstatic.com/media/e3103e_04a463b8d0ec48c6a0812ba71554a9fb~mv2.png/v1/crop/x_30,y_24,w_735,h_700/fit/w_1050,h_1000,q_90/plantation.jpg", alt: "Rows of açaí palms seen from above", title: "Palms as far as you can see" },
        { img: "https://static.wixstatic.com/media/e3103e_30c06d190d2e46f29337e381a7e6164a~mv2.png/v1/fit/w_1200,h_800,q_88/container.jpg", alt: "Green Branz Market Group container lifted by a crane at the port", title: "Our container at the port", pos: "30% 50%" },
      ],
    },
    gallery: {
      title: "What lands on the counter",
      text: "Savor Amazon bowls, the way customers get them.",
      shots: [
        { img: savor("proof-store"), alt: "Hand holding a Savor Amazon açaí bowl in front of a soft-serve machine", title: "Swirled in store" },
        { img: savor("proof-matcha"), alt: "Açaí bowl with matcha drizzle, kiwifruit and banana", title: "With matcha and kiwifruit" },
        { img: savor("proof-macro"), alt: "Close-up of a golden spoon in creamy açaí with a blueberry", title: "Thick and creamy" },
        { img: savor("proof-hands"), alt: "Customer spooning granola onto an açaí bowl outdoors", title: "Finished with granola" },
      ],
    },
    recipes: {
      alt: "Savor Amazon açaí bowl with banana, strawberries, kiwifruit and blueberries",
      title: "Five bowls for your menu",
      text: "Start with two or three toppings, then let regulars choose their own.",
      img: savor("proof-fruit"),
      items: [
        { name: "The classic", with: "Granola, banana, strawberries" },
        { name: "The Brazilian", with: "Granola, banana, condensed milk, powdered milk" },
        { name: "The Kiwi", with: "Gold kiwifruit, blueberries, toasted coconut, honey" },
        { name: "The nutty one", with: "Banana, peanut butter, crushed paçoca" },
        { name: "The twist", with: "Vanilla soft-serve with açaí, berries, granola" },
      ],
    },
    steps: {
      kicker: "Ordering",
      title: "From message to freezer",
      items: [
        { title: "Tell us what you need", text: "Send the products, quantities and your delivery address." },
        { title: "Get your invoice", text: "Freight depends on where you are, so we add it to the invoice. No payment before that." },
        { title: "We send it out", text: "Your order leaves once the invoice is paid. Keep açaí below \u221218 °C." },
      ],
    },
    stockists: {
      title: "Taste it first",
      text: "These places serve Savor Amazon açaí. Hours change, so check with the store before you go.",
      groups: [
        { area: "Auckland", places: [
          { name: "Duck, Duck, Goose", address: "6/56 Apollo Drive, Rosedale" },
          { name: "Casa Açaí", address: "17a Clyde Road, Browns Bay" },
          { name: "Reflekt Wellness", address: "1 Te Oranui Way, Westgate" },
          { name: "Flip Henderson", address: "2/151 Lincoln Road, Henderson" },
          { name: "Flip CBD", address: "11/350 Queen Street, Auckland CBD" },
          { name: "Atmosphere", address: "21 Remuera Road, Newmarket" },
          { name: "Solacia", address: "501 New North Road, Auckland" },
          { name: "Jungle Cave", address: "157a Onehunga Mall, Onehunga" },
        ] },
        { area: "Beyond Auckland", places: [
          { name: "Olah Açaí", address: "Coastlands Shoppingtown, Paraparaumu" },
          { name: "Savor kiosk at Bin Inn", address: "688 Main Street, Palmerston North" },
        ] },
      ],
    },
    brandWall: {
      title: "Our brands and distributors",
      logos: [
        { name: "Savor Amazon", img: wix("e3103e_23fcf3b231d144468f751d11796f486d~mv2.png"), dark: true },
        { name: "Camil", img: wix("e3103e_ac710e7af6374efaae67d823139db2db~mv2.png") },
        { name: "Bauducco", img: wix("e3103e_8f53f76150a64c689d8794098368225d~mv2.png") },
        { name: "Bidfood", img: wix("e3103e_474a4e2639ac446cb108595ce940e788~mv2.png") },
        { name: "Service Foods", img: wix("e3103e_26f065d9bdb644c88122ccbebe306e94~mv2.png") },
      ],
    },
    faq: [
      { q: "Is the açaí vegan and gluten-free?", a: "Yes. It is plant-based, dairy-free and gluten-free. It contains guarana extract, a natural source of caffeine, so let your team and customers know." },
      { q: "How do I store it?", a: "Keep it frozen below \u221218 °C. Scoop straight from the freezer, or give a firm tub a few minutes in the chiller. Don't refreeze it once thawed." },
      { q: "Can I use the same tub in a soft-serve machine?", a: "Yes. The 10 kg and 3 kg tubs work for scooping and for soft-serve." },
      { q: "Is there a minimum order?", a: "For açaí, two 10 kg tubs or one pack of six 3 kg tubs. Pantry orders are limited to 25 kg each." },
      { q: "Can I order through Bidfood?", a: "Yes. If you already buy from Bidfood, you can add Savor Amazon açaí to your usual order." },
    ],
    band: { kicker: "Cafés, bowl shops, gyms and distributors", title: "Put açaí\non your menu", button: "Ask for a quote", badge: "Machines, açaí\nand training", img: "https://savoramazon.co.nz/assets/journal/soft-serve-vs-scooped-acai-1600-web.webp" },
    visit: { address: "7/63 Arrenway Drive, Rosedale, Auckland 0632", hours: "Message us to book a visit", phone: "+64 22 384 8086" },
  },
  // Latino Foods é uma empresa real (latinofoods.co.nz): entrega, retirada, atacado e lojas parceiras conferidos no site dela em 23/dez/2026.
  // Bandeiras, estampa, mapa e fotos de arepa e de entrega são do site dela. Paisagens e outros pratos: Unsplash (Sebastian Laverde,
  // Lena Polishko, gustavo nacht, stephan de MARANTHI, Samuel Quek, Eddie Kiszka, Cynthia Winward, Felippe Lopes, Frankie Lopez, Alexandre Debiève, Pirata Studio Film).
  "latino-foods": {
    theme: "world",
    ownWords: true,
    kicker: "Latin groceries in New Zealand since 2018",
    noun: "products",
    cta: "Ask about an order",
    menus: [
      { label: "Countries", items: [s("Colombia", "from: colombia"), s("Brazil", "from: brazil"), s("Mexico", "from: mexico"), s("Argentina", "from: argentina"), s("Peru", "from: peru"), s("Venezuela", "from: venezuela")] },
      { label: "Pantry", items: [s("Coffee & mate", "kind: coffee"), s("Flours & tapioca", "kind: flours"), s("Chillies & sauces", "kind: chillies"), s("Sweets", "kind: sweets")] },
    ],
    logoColors: { main: "#009EE2", second: "#78BB60" }, // azul de "Foods" e verde de "Latino", medidos no arquivo do logo
    logoFrame: { src: "https://cdn.prod.website-files.com/5f3cd3f6e12e6cfc56813de3/6550ad810e73ac9da9f978ea_256x256-70CA1FEE8DB6612D3CE3B5727803AF45.png", size: 256, x: 29, y: 69, w: 194, h: 108 },
    pattern: "https://static.wixstatic.com/media/b0568f_03457fdaf09b457ca8b481f576eda737~mv2.png/v1/fit/w_1200,h_1200,q_80/pattern.png",
    countries: [
      { name: "Colombia", flag: flag("ad467329806b453baf152608721f5c40"), stage: { color: "#FFC21A", img: unsplash("1768407683196-521a0764da27", 2000), sm: unsplash("1768407683196-521a0764da27", 1000), line: "Single-origin coffee, drinking chocolate and guava sweets." } },
      { name: "Brazil", flag: flag("e220d4f95bac4fe4b81a3869d24eabe9"), stage: { color: "#8EE06B", img: unsplash("1700677866571-43199bcbc593", 2000), sm: "https://images.unsplash.com/photo-1700677866571-43199bcbc593?w=900&h=1700&q=75&fit=crop&crop=focalpoint&fp-x=.61&fp-y=.5&auto=format", line: "Goiabada, tapioca and corn flour for cuscuz." } },
      { name: "Mexico", flag: flag("a3f61d1e72924275a9a3e1e871e175a8"), stage: { color: "#FF9CCB", img: unsplash("1751938583903-9fd0dba67f35", 2000), sm: unsplash("1745936720392-20a9af92a025", 1000), line: "Chipotles, jalapeños and sauces with real heat." } },
      { name: "Argentina", flag: flag("cc631dc0682745b0b63d3507f29b7658"), stage: { color: "#8FD0FF", img: unsplash("1772171838855-96e0e49438fc", 2000), sm: unsplash("1772171838790-8ebfb988e878", 1000), line: "Yerba mate, the straw to drink it with, and chimichurri." } },
      { name: "Peru", flag: flag("fac6df3cfd704fbb827d7e2f04c4cb9e"), stage: { color: "#FF9A85", img: unsplash("1587595431973-160d0d94add1", 2000), sm: unsplash("1664387518989-bb1d8574f078", 1000), line: "Rocoto, ají mirasol and chicha de jora from the Andes." } },
      { name: "Venezuela", flag: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 140 140'%3E%3Cpath fill='%23FFCC00' d='M0 0h140v47H0z'/%3E%3Cpath fill='%2300247D' d='M0 47h140v46H0z'/%3E%3Cpath fill='%23CF142B' d='M0 93h140v47H0z'/%3E%3Cg fill='%23fff'%3E%3Ccircle cx='100' cy='79' r='3.4'/%3E%3Ccircle cx='95' cy='68' r='3.4'/%3E%3Ccircle cx='87' cy='59' r='3.4'/%3E%3Ccircle cx='76' cy='55' r='3.4'/%3E%3Ccircle cx='64' cy='55' r='3.4'/%3E%3Ccircle cx='53' cy='59' r='3.4'/%3E%3Ccircle cx='45' cy='68' r='3.4'/%3E%3C/g%3E%3C/svg%3E" },
    ],
    dishes: [
      { name: "Arepas", country: "Venezuela and Colombia", text: "Mix the corn flour with warm water and salt, shape, grill and fill.", img: "https://static.wixstatic.com/media/1ab691_edbf6a471b244fdbacc99159b89f0e47~mv2.png/v1/fit/w_1200,h_900,q_85/arepas.png", pos: "38% 50%", needs: ["Harina PAN", "Valentina"] },
      { name: "Tacos with chipotle", country: "Mexico", text: "Stir chipotle in adobo through slow-cooked beef or mushrooms.", img: unsplash("1648437595587-e6a8b0cdf1f9", 1000), pos: "62% 50%", needs: ["La Costeña Chipotle", "La Costeña Pickled", "El Yucateco"] },
      { name: "A round of mate", country: "Argentina", text: "Fill the gourd, pour hot water, never boiling, and pass it on.", img: unsplash("1585744259332-111384f5def9", 900), pos: "50% 55%", needs: ["Cruz de Malta", "Bombilla"] },
      { name: "Ceviche", country: "Peru", text: "Fresh fish, lime, red onion and a spoonful of rocoto.", img: unsplash("1535399831218-d5bd36d1a6b3", 1000), pos: "42% 50%", needs: ["Belmont Rocoto Paste", "Goya Ají"] },
      { name: "Tapioca pudding", country: "Brazil", text: "Coarse tapioca set with milk and coconut under dark caramel.", img: unsplash("1702728109878-c61a98d80491", 1000), pos: "72% 50%", needs: ["Amafil Coarse"] },
    ],
    delivery: {
      title: "From our warehouse to your kitchen",
      img: "https://images.unsplash.com/photo-1696229487537-db1a10542298?w=1000&h=1150&q=78&fit=crop&auto=format", // sem marcas: a foto gerada por IA do site deles deforma os rótulos
      alt: "Pineapple, oranges and lemons spilling out of a shopping bag in the sun",
      items: [
        { title: "Free on larger orders", text: "The minimum order for free delivery is on our prices page. Below that, we'll tell you the cost for your address." },
        { title: "Anywhere in New Zealand", text: "Sent with NZ Post, Monday to Friday, rural addresses included." },
        { title: "Frozen goes early in the week", text: "Orders with frozen food leave Monday to Wednesday." },
        { title: "Or collect it", text: "Order first, then pick up from our warehouse at 3 Porters Avenue, Eden Terrace, Auckland." },
      ],
    },
    places: {
      title: "Find us in a shop near you",
      text: "Twelve shops stock our products, from Glenfield to Invercargill. Each one chooses its own range, so check with them first.",
      map: "https://static.wixstatic.com/media/b0568f_762c46ea655a45ddace4986e6fc1bb0c~mv2.png/v1/fit/w_900,h_1000,q_90/nz.png",
      cities: [
        { name: "Auckland", x: 60, y: 21.9, shops: [
          { name: "La Pachamama", address: "179a Archers Road, Glenfield" },
          { name: "Pure Convenience Store", address: "208 Hobson Street, Auckland CBD" },
          { name: "Tinto", address: "32 Huia Road, Ōtāhuhu" },
          { name: "Bulk Food Savings", address: "217 Dominion Road, Mount Eden" },
        ] },
        { name: "Hamilton", x: 65, y: 27.7, shops: [
          { name: "La Paisita", address: "133a Clarkin Road, Fairfield" },
          { name: "Bin Inn Dinsdale", address: "34/47 Whatawhata Road, Dinsdale" },
        ] },
        { name: "Tauranga", x: 71.5, y: 27.9, shops: [{ name: "Mi Despensa", address: "281 Maunganui Road, Mount Maunganui" }] },
        { name: "Hastings", x: 80.1, y: 41.6, shops: [{ name: "Bin Inn Hastings", address: "905 Heretaunga Street West, St Leonards" }] },
        { name: "Wellington", x: 66.2, y: 53.8, shops: [{ name: "US2U Johnsonville", address: "8 Broderick Road, Johnsonville" }] },
        { name: "Nelson", x: 53.3, y: 53.6, shops: [{ name: "Bin Inn Nelson", address: "Montgomery Square, 16 Bridge Street" }] },
        { name: "Christchurch", x: 51.9, y: 68.4, shops: [{ name: "Sunwin Food Mart", address: "205/c Hills Road, Edgeware" }] },
        { name: "Invercargill", x: 24.4, y: 90.1, shops: [{ name: "Kanki's", address: "156 Tay Street" }] },
      ],
    },
    tiles: false,
    channels: undefined,
    box: { freeOver: 100 },
    priceNote: "All prices are in New Zealand dollars. Delivery is free on orders of $100 or more.",
    band: { kicker: "", title: "Run a restaurant, a bar or a shop?", button: "Ask about wholesale", badge: "" },
    faq: [
      { q: "Do you have a shop I can visit?", a: "Not a retail shop. You can order and collect from the warehouse at 3 Porters Avenue, Eden Terrace, or buy from one of the shops on the map." },
      { q: "Will frozen food arrive frozen?", a: "Couriers don't use chilled vans, so frozen items may arrive slightly defrosted. We send them Monday to Wednesday to keep the trip short." },
      { q: "Can I return something?", a: "Yes, within 14 days of buying it, unused and in its original packaging. If it arrived faulty or isn't what you ordered, we'll exchange or refund it." },
      { q: "Do you have gift vouchers?", a: "Yes. You choose the amount and write the message, and they don't expire." },
      { q: "I miss something from home. Can you bring it in?", a: "Tell us what it is. We like hearing what people want to see on the shelf." },
    ],
  },
  // Brazilian Divas (samba e dança para eventos, Auckland)
  "brazilian-divas": {
    wideLogo: true,
    theme: "parade",
    ownWords: true,
    kicker: "Samba and dance for events",
    headline: "The spectacle of Carnaval at your event",
    sub: "Samba dancers, drummers and capoeira from Auckland, performing at events across New Zealand.",
    noun: "shows",
    cta: "Get a free quote",
    menus: [],
    troupe: DIVAS,
    faq: DIVAS_FAQ,
  },
  // Brazilian Beauty Therapy (spa e estética, Mount Eden)
  "brazilian-beauty-therapy": {
    theme: "orchid",
    ownWords: true,
    wideLogo: true,
    kicker: "Beauty therapy",
    headline: "You'll fall in love with the treatments",
    sub: "Brazilian facials, massage and waxing in Mount Eden.",
    noun: "treatments",
    cta: "Plan your visit",
    logoColors: { main: "#EB12A4" }, // medida no arquivo do logo
    menus: [],
    spa: BEAUTY_THERAPY,
    faq: BEAUTY_THERAPY_FAQ,
    priceGroups: spaPrices(BEAUTY_THERAPY),
    priceNote: "All prices are in New Zealand dollars, from the salon's own site. The salon confirms the total when you book.",
  },
};

export function storefrontFor(segment: string | null | undefined, slug?: string): Storefront {
  return {
    ...DEFAULT,
    ...(segment ? STOREFRONTS[segment] : {}),
    ...(slug ? STORE_OVERRIDES[slug] : {}),
    theme: (slug && STORE_OVERRIDES[slug]?.theme) || (segment && THEME_BY_SEGMENT[segment]) || "classic",
  };
}

/** Fonte do Google de cada tema (para a loja e as outras páginas dela). */
export const THEME_FONT_URL: Partial<Record<Theme, string>> = {
  luxe: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap",
  salon: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&display=swap",
  motor: "https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800&display=swap",
  academy: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800;900&family=Barlow:wght@400;500;600;700&display=swap",
  rodizio: "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Zilla+Slab:wght@400;500;600;700&display=swap",
  parade: "https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Urbanist:wght@500;600;700&display=swap",
  brasa: "https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Work+Sans:wght@400;500;600;700&display=swap",
  world: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Unbounded:wght@500;600;700&display=swap",
  orchid: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Philosopher:wght@400;700&display=swap",
  glow: "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap",
  market: "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap",
};

/** Fonte da loja: a dela, se tiver, ou a do tema. */
export const fontUrl = (sf: Storefront) =>
  sf.font ? `https://fonts.googleapis.com/css2?family=${sf.font.replace(/ /g, "+")}:wght@400;500;600;700;800&display=swap` : THEME_FONT_URL[sf.theme];
