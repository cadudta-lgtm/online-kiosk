// Estilos do business card. Sem dependências de servidor: usado também no navegador.
export const CARD_THEMES = [
  { id: "classic", label: "Classic" },
  { id: "minimal", label: "Minimal" },
  { id: "bold", label: "Bold colour" },
  { id: "night", label: "Night" },
  { id: "market", label: "Market stall" },
] as const;
export type CardTheme = (typeof CARD_THEMES)[number]["id"];
export const isCardTheme = (v: string): v is CardTheme => CARD_THEMES.some((t) => t.id === v);

export type CardContact = { label: string; value: string; href: string };

