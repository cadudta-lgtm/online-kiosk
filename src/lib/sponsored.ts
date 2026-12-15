/**
 * Anúncios patrocinados da página inicial.
 * Para vender o espaço, troque estes dados (ou leia de um banco/CMS no futuro).
 * DEMO_ADS = true mostra anunciantes FICTÍCIOS só para visualizar o layout.
 * Antes de abrir o site ao público, mude para false (volta o anúncio "Advertise on Kiosk").
 */
export const DEMO_ADS = true;

export type SponsoredAd = {
  sponsor: string | null; // quando preenchido, aparece "Sponsored by …"
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  href: string;
  image: string | null;
  theme: "teal" | "orange" | "purple" | "navy";
  mark?: string; // texto grande decorativo quando não há imagem
};

const HOUSE_AD: SponsoredAd = {
  sponsor: null,
  eyebrow: "Ad space",
  title: "Put your brand in front of buyers across New Zealand.",
  text: "This banner is seen by every visitor on the Kiosk home page. Local businesses, events and launches welcome.",
  cta: "Advertise on Kiosk",
  href: "/advertise",
  image: null,
  theme: "teal",
  mark: "Your\nbrand\nhere.",
};

// Marcas inventadas, apenas exemplo de como os anúncios ficam.
const DEMO: SponsoredAd[] = [
  {
    sponsor: "Kōwhai Coffee Co.", eyebrow: "Sponsored", theme: "orange", image: null, mark: "Fresh\nroast\nFriday.",
    title: "Small-batch coffee, roasted in Ōtaki and delivered nationwide.",
    text: "Get 20% off your first bag with code KIOSK20. Free delivery on orders over $50.",
    cta: "Shop the roast", href: "/advertise",
  },
  {
    sponsor: "Harbourline Bikes", eyebrow: "Sponsored", theme: "teal", image: null, mark: "Ride\nmore.",
    title: "E-bike summer sale",
    text: "Up to $600 off selected e-bikes in Auckland and Wellington stores.",
    cta: "See the bikes", href: "/advertise",
  },
  {
    sponsor: "Southern Light Solar", eyebrow: "Sponsored", theme: "purple", image: null, mark: "Sun\npower.",
    title: "Free solar quote for your home",
    text: "Certified NZ installers. Book a 15-minute call this week.",
    cta: "Get a quote", href: "/advertise",
  },
];

/** Primeiro = banner grande; os seguintes = cartões menores. */
export const SPONSORED_ADS: SponsoredAd[] = DEMO_ADS ? DEMO : [HOUSE_AD];
export const SPONSORED = SPONSORED_ADS[0];
