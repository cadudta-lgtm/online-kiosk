/**
 * Dados da empresa usados nas páginas legais (Terms, Privacy, etc.).
 * Enquanto um dado não for preenchido, o site mostra um aviso amarelo [entre colchetes].
 * Preencha aqui OU nas variáveis de ambiente da Vercel (mesmo nome em maiúsculas) e publique de novo.
 */
export const LEGAL = {
  /** Nome jurídico de quem opera o site, ex.: "Kiosk Marketplace Limited" ou o seu nome completo se for pessoa física (sole trader). */
  entity: process.env.LEGAL_ENTITY_NAME || "",
  /** Número da empresa no NZ Companies Office e/ou NZBN. */
  companyNumber: process.env.LEGAL_COMPANY_NUMBER || "",
  /** Endereço para correspondência/notificações legais na NZ. */
  address: process.env.LEGAL_ADDRESS || "",
  /** E-mail geral de contato, suporte e denúncias. */
  email: process.env.CONTACT_EMAIL || "",
  /** Nome (ou cargo) do Privacy Officer exigido pelo Privacy Act 2020. */
  privacyOfficer: process.env.PRIVACY_OFFICER || "",
} as const;

export const LEGAL_UPDATED = "15 December 2026";

export const LEGAL_PAGES = [
  { href: "/terms", title: "Terms of use", group: "Legal" },
  { href: "/privacy", title: "Privacy policy", group: "Legal" },
  { href: "/cookies", title: "Cookie policy", group: "Legal" },
  { href: "/advertising-policy", title: "Advertising, boosts & deals", group: "Legal" },
  { href: "/contact", title: "Contact & disputes", group: "Legal" },
  { href: "/guidelines", title: "Community guidelines", group: "Trust & safety" },
  { href: "/prohibited-items", title: "Prohibited & restricted items", group: "Trust & safety" },
  { href: "/safety", title: "Safety tips", group: "Trust & safety" },
  { href: "/seller-policy", title: "Seller verification policy", group: "Trust & safety" },
  { href: "/report", title: "Report a listing or content", group: "Trust & safety" },
] as const;
