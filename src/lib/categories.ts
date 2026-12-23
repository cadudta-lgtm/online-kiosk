// Categorias exibidas na barra de ícones. O seed cria as mesmas no banco.
// "d" é o desenho do ícone (SVG 24x24, só contorno).
export const CATEGORIES = [
  { name: "Vehicles", slug: "vehicles", d: "M5 17h14M3 13l2-5h14l2 5v4H3zM7 17v2M17 17v2" },
  { name: "Services", slug: "services", d: "M4 8h16v11H4zM9 8V5h6v3M4 13h16" },
  { name: "Women", slug: "women", d: "M9 3h6l-1 5 4 13H6l4-13z" },
  { name: "Men", slug: "men", d: "M8 3l-5 3 2 4 3-1v12h8V9l3 1 2-4-5-3c-1 2-5 2-8 0z" },
  { name: "Electronics", slug: "electronics", d: "M7 2h10v20H7zM11 18h2" },
  { name: "Toys", slug: "toys", d: "M12 3a3 3 0 1 1 0 6a3 3 0 1 1 0-6M8 21v-8h8v8M5 13h14" },
  { name: "Gaming", slug: "gaming", d: "M6 8h12a4 4 0 0 1 3 7l-1 2a2 2 0 0 1-3 0l-2-2H9l-2 2a2 2 0 0 1-3 0l-1-2a4 4 0 0 1 3-7M8 11v3M6.5 12.5h3" },
  { name: "Bags", slug: "bags", d: "M4 8h16v12H4zM9 8V5h6v3" },
  { name: "Home", slug: "home", d: "M3 11l9-8 9 8M5 10v11h14V10" },
  { name: "Vintage", slug: "vintage", d: "M8 3h8l-2 7h-4zM12 10v9M8 21h8" },
  { name: "Beauty", slug: "beauty", d: "M9 10h6v11H9zM10 10V5l4-2v7" },
  { name: "Kids", slug: "kids", d: "M12 6a5 5 0 1 1 0 10a5 5 0 1 1 0-10M7 6a2 2 0 1 1-1 3M17 6a2 2 0 1 0 1 3M10 20h4" },
  { name: "Sports", slug: "sports", d: "M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M3 12h18M12 3c3 3 3 15 0 18" },
  { name: "Handmade", slug: "handmade", d: "M6 21l10-10M14 3l7 7-4 4-7-7z" },
  { name: "Office", slug: "office", d: "M6 3h9l3 3v15H6zM9 10h6M9 14h6" },
  { name: "Pets", slug: "pets", d: "M5 8l2-4 3 3h4l3-3 2 4v5a7 7 0 0 1-14 0zM10 13h.01M14 13h.01" },
  { name: "Outdoor", slug: "outdoor", d: "M3 20l9-15 9 15zM12 5v15" },
  { name: "Tools", slug: "tools", d: "M14 4l6 6-3 3-6-6zM11 7l-8 8 3 3 8-8" },
  { name: "Books", slug: "books", d: "M4 5h7v15H4zM13 5h7v15h-7" },
  { name: "Food & catering", slug: "food", d: "M6 3v8a3 3 0 0 0 6 0V3M9 3v18M17 3c-2 2-2 7 0 9v9" },
  { name: "Health & wellness", slug: "health", d: "M12 20s-8-5-8-11a4 4 0 0 1 8-1a4 4 0 0 1 8 1c0 6-8 11-8 11zM8 12h2l1-2 2 4 1-2h2" },
  { name: "Events & weddings", slug: "events", d: "M4 20l4-12 8 8zM14 4l1 2M19 9l-2 1M18 4l-2 2" },
  { name: "Trades & building", slug: "trades", d: "M3 18h18M5 18v-3a7 7 0 0 1 14 0v3M10 8V5h4v3" },
  { name: "Cleaning", slug: "cleaning", d: "M8 10h8v11H8zM10 10V6h4l2-3M12 14h.01" },
  { name: "Garden & landscaping", slug: "garden", d: "M12 21v-9M12 12c0-4 3-6 7-6 0 4-3 6-7 6M12 14c0-3-2-5-6-5 0 3 2 5 6 5" },
  { name: "Real estate", slug: "realestate", d: "M4 21V8l8-5 8 5v13M9 21v-6h6v6" },
  { name: "Lessons & tutoring", slug: "education", d: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5" },
  { name: "Travel & tourism", slug: "travel", d: "M2 16l20-6-3-2-6 2-5-5-2 1 3 6-4 1-2-2-1 1z" },
  { name: "Photo & video", slug: "photo", d: "M4 7h4l2-3h4l2 3h4v13H4zM12 10a3 3 0 1 1 0 6a3 3 0 1 1 0-6" },
  { name: "IT & digital", slug: "digital", d: "M3 4h18v12H3zM8 20h8M12 16v4" },
  { name: "Car services", slug: "autoservice", d: "M5 17h14M3 13l2-5h14l2 5v4H3zM12 3v3" },
] as const;

// Tipos de página que não são categoria de anúncio: só aparecem quando a empresa escolhe o que ela é (Store.segment).
// Academia anuncia aulas em "Lessons & tutoring" ou "Sports"; mercado e importadora, em "Food & catering"; loja de cosméticos, em "Health & beauty".
const PAGE_TYPES = [
  { name: "Martial arts & fitness classes", slug: "academy" },
  { name: "Groceries & importers", slug: "market" },
  { name: "Beauty products & cosmetics", slug: "cosmetics" },
] as const;

/** Opções de "Main category" da empresa: as categorias mais os tipos de página acima. */
export const STORE_SEGMENTS: readonly { name: string; slug: string }[] = [...CATEGORIES, ...PAGE_TYPES];

export const VIEW_ALL_ICON = "M5 12h.01M12 12h.01M19 12h.01";

// Categorias em destaque na página inicial (cartões grandes).
export const FEATURED = [
  { slug: "gaming", title: "Gaming", subtitle: "Consoles, games and accessories", bg: "linear-gradient(160deg, #FFE1D2, #FFB59A)" },
  { slug: "home", title: "Home", subtitle: "Furniture, decor and homeware", bg: "linear-gradient(160deg, #FFF1C7, #FFD666)" },
  { slug: "women", title: "Women", subtitle: "Clothing, shoes and accessories", bg: "linear-gradient(160deg, #D5F5EF, #8FE0D4)" },
  { slug: "electronics", title: "Tech", subtitle: "Phones, laptops and gadgets", bg: "linear-gradient(160deg, #E4DCFF, #B9A5FF)" },
];

// Paleta de 30 cores para a página da loja.
export const STORE_PALETTE = [
  "#0F3B47", "#1F6B8F", "#2563A8", "#1E3A8A", "#4338CA", "#6B3FA0", "#8E3B8E", "#B0306A", "#C2185B", "#B3261E",
  "#C0392B", "#D35400", "#E67E22", "#C77B12", "#B8860B", "#8D6E2F", "#6D4C41", "#5D4037", "#2E7D4F", "#1B5E20",
  "#00796B", "#00838F", "#0E7490", "#37474F", "#455A64", "#263238", "#3E2723", "#4A148C", "#880E4F", "#111111",
] as const;

export const MIN_PHOTOS = 5; // regra do Carlos (14/dez): todo anúncio com no mínimo 5 fotos
export const MAX_PHOTOS = 12;
