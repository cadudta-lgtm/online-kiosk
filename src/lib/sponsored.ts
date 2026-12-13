/**
 * Espaço de anúncio patrocinado da página inicial.
 * Para vender o espaço, troque estes dados (ou leia de um banco/CMS no futuro).
 * Enquanto não houver patrocinador, mostra um anúncio da própria Kiosk.
 */
export const SPONSORED = {
  sponsor: null as string | null, // ex.: "Bunnings" — quando preenchido, aparece "Sponsored by …"
  eyebrow: "Ad space",
  title: "Put your brand in front of buyers across New Zealand.",
  text: "This banner is seen by every visitor on the Kiosk home page. Local businesses, events and launches welcome.",
  cta: "Advertise on Kiosk",
  href: "/advertise",
  image: null as string | null,
};
