// Categorias exibidas na barra de ícones. O seed cria as mesmas no banco.
// "d" é o desenho do ícone (SVG 24x24, só contorno).
export const CATEGORIES = [
  { name: "Serviços", slug: "servicos", d: "M4 8h16v11H4zM9 8V5h6v3M4 13h16" },
  { name: "Feminino", slug: "feminino", d: "M9 3h6l-1 5 4 13H6l4-13z" },
  { name: "Masculino", slug: "masculino", d: "M8 3l-5 3 2 4 3-1v12h8V9l3 1 2-4-5-3c-1 2-5 2-8 0z" },
  { name: "Eletrônicos", slug: "eletronicos", d: "M7 2h10v20H7zM11 18h2" },
  { name: "Brinquedos", slug: "brinquedos", d: "M12 3a3 3 0 1 1 0 6a3 3 0 1 1 0-6M8 21v-8h8v8M5 13h14" },
  { name: "Games", slug: "games", d: "M6 8h12a4 4 0 0 1 3 7l-1 2a2 2 0 0 1-3 0l-2-2H9l-2 2a2 2 0 0 1-3 0l-1-2a4 4 0 0 1 3-7M8 11v3M6.5 12.5h3" },
  { name: "Bolsas", slug: "bolsas", d: "M4 8h16v12H4zM9 8V5h6v3" },
  { name: "Casa", slug: "casa", d: "M3 11l9-8 9 8M5 10v11h14V10" },
  { name: "Vintage", slug: "vintage", d: "M8 3h8l-2 7h-4zM12 10v9M8 21h8" },
  { name: "Beleza", slug: "beleza", d: "M9 10h6v11H9zM10 10V5l4-2v7" },
  { name: "Infantil", slug: "infantil", d: "M12 6a5 5 0 1 1 0 10a5 5 0 1 1 0-10M7 6a2 2 0 1 1-1 3M17 6a2 2 0 1 0 1 3M10 20h4" },
  { name: "Esportes", slug: "esportes", d: "M12 3a9 9 0 1 1 0 18a9 9 0 1 1 0-18M3 12h18M12 3c3 3 3 15 0 18" },
  { name: "Artesanato", slug: "artesanato", d: "M6 21l10-10M14 3l7 7-4 4-7-7z" },
  { name: "Escritório", slug: "escritorio", d: "M6 3h9l3 3v15H6zM9 10h6M9 14h6" },
  { name: "Pets", slug: "pets", d: "M5 8l2-4 3 3h4l3-3 2 4v5a7 7 0 0 1-14 0zM10 13h.01M14 13h.01" },
  { name: "Ar livre", slug: "ar-livre", d: "M3 20l9-15 9 15zM12 5v15" },
  { name: "Ferramentas", slug: "ferramentas", d: "M14 4l6 6-3 3-6-6zM11 7l-8 8 3 3 8-8" },
  { name: "Livros", slug: "livros", d: "M4 5h7v15H4zM13 5h7v15h-7" },
] as const;

export const VIEW_ALL_ICON = "M5 12h.01M12 12h.01M19 12h.01";

// Categorias em destaque na página inicial (cartões grandes).
export const FEATURED = [
  { slug: "games", title: "Games", subtitle: "Consoles, jogos e acessórios", bg: "#dce8ea" },
  { slug: "casa", title: "Casa", subtitle: "Móveis, decoração e utilidades", bg: "#e9e2d3" },
  { slug: "feminino", title: "Feminino", subtitle: "Roupas, calçados e acessórios", bg: "#efe0da" },
];

// Paleta de 30 cores para a página da loja.
export const STORE_PALETTE = [
  "#0F3B47", "#1F6B8F", "#2563A8", "#1E3A8A", "#4338CA", "#6B3FA0", "#8E3B8E", "#B0306A", "#C2185B", "#B3261E",
  "#C0392B", "#D35400", "#E67E22", "#C77B12", "#B8860B", "#8D6E2F", "#6D4C41", "#5D4037", "#2E7D4F", "#1B5E20",
  "#00796B", "#00838F", "#0E7490", "#37474F", "#455A64", "#263238", "#3E2723", "#4A148C", "#880E4F", "#111111",
] as const;

export const MIN_PHOTOS = 6;
export const MAX_PHOTOS = 12;
