// Empresa de limpeza de alto padrão para casas e empresas (tema "atrium"): serviços, agenda das visitas e regiões atendidas.
// Só dados do site da empresa. Nenhum preço aqui: a empresa passa o valor no orçamento.

export type CarePhoto = { img: string; alt: string; w: number; h: number; pos?: string };
/** days: "one" = um dia da semana; "many" = vários. every: a cada quantas semanas (0 = uma vez só). start: dias já marcados (0 = segunda). */
export type Rhythm = { id: string; name: string; days: "one" | "many"; every: 0 | 1 | 2 | 4; start: number[] };
export type CareService = {
  id: string; name: string; short: string; text: string;
  ad: string;            // título do anúncio deste serviço na loja
  items: string[]; places?: string[];
  cover: CarePhoto;      // cena de ponta a ponta na capa
  photo: CarePhoto;      // foto da seção de serviços
  rhythms: Rhythm[];
};
export type CareTeam = {
  title: string;         // frase da capa, da própria empresa
  promise: { title: string; text: string; photo: CarePhoto; points: { title: string; text: string }[] };
  end: { title: string; photo: CarePhoto };
  services: CareService[];
  areas: { name: string; suburbs: string[] }[];
  areasPhoto: CarePhoto;
  portal: { title: string; text: string; href: string; cta: string; photo: CarePhoto };
  offer?: string;
};

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const WEEK = DAYS;

/** "Every second Tuesday", "Monday to Friday, every week"... */
export function rhythmText(r: Rhythm, days: number[]): string {
  if (days.length === 0) return "days to be agreed";
  const names = days.map((d) => DAYS[d]);
  if (r.every === 0) return `one visit, on a ${names[0]}`;
  if (r.every === 2) return `every second ${names[0]}`;
  if (r.every === 4) return `one ${names[0]} a month`;
  if (days.length === 7) return "every day";
  if (days.length > 2 && days.at(-1)! - days[0] === days.length - 1) return `${names[0]} to ${names.at(-1)}, every week`;
  return `every ${names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]}`;
}

/** As semanas (0 a 3) em que há visita. */
export const rhythmWeeks = (r: Rhythm) => (r.every === 1 ? [0, 1, 2, 3] : r.every === 2 ? [0, 2] : [0]);

const u = (id: string, w: number, h: number, alt: string, pos?: string): CarePhoto => ({ img: `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=78&fm=webp`, alt, w, h, pos });

export const ABSOLUTO: CareTeam = {
  title: "Pleasantly clean",
  promise: {
    title: "More time and peace of mind for you",
    text: "Absoluto Brazilian Cleaning looks after homes, offices, condominiums and commercial spaces with dedication, discretion and rigorous quality standards.",
    photo: u("1518728767044-1aae4986ed65", 1300, 1700, "Sunlight through a patterned screen onto tall plants and a timber floor"),
    points: [
      { title: "Eco-friendly products", text: "Safe for the people who live and work there." },
      { title: "A trained team", text: "Good equipment and technical guidance behind it." },
      { title: "On time, and discreet", text: "Punctuality is part of the service." },
    ],
  },
  end: { title: "Tell us about the place", photo: u("1688469625388-e6f8d43df357", 2000, 1500, "Long hall with a polished pale floor, timber panels and a wall of glass", "50% 78%") },
  services: [
    {
      id: "home", name: "Homes", short: "Weekly, every two weeks, monthly, or one deep clean.", ad: "Residential cleaning",
      text: "Regular visits that keep the house welcoming and healthy, or a single deep clean when it needs one.",
      items: ["Vacuuming", "Floors", "Bathrooms", "Kitchens", "Furniture", "Windows", "Detail dusting", "General organisation"],
      cover: u("1760067537639-0fb475c87657", 2200, 1467, "Double-height living room with a white sofa, timber chairs and a palm garden behind glass", "46% 60%"),
      photo: u("1713110824336-f78c320dcf8e", 1400, 1700, "Gloved hand dusting a rattan chair in a marble kitchen"),
      rhythms: [
        { id: "weekly", name: "Weekly", days: "one", every: 1, start: [1] },
        { id: "two", name: "Every two weeks", days: "one", every: 2, start: [1] },
        { id: "monthly", name: "Monthly", days: "one", every: 4, start: [1] },
        { id: "once", name: "One deep clean", days: "one", every: 0, start: [1] },
      ],
    },
    {
      id: "work", name: "Workplaces", short: "Daily, weekly or on the days you set.", ad: "Corporate and business cleaning",
      text: "A clean, compliant place to work, looked after around the way your business runs.",
      items: ["Common areas", "Restrooms", "Meeting rooms", "Kitchens", "Floors", "Carpets", "Workstations"],
      places: ["Offices", "Clinics", "Stores", "Commercial spaces", "Business condos", "Institutions"],
      cover: u("1604328698692-f76ea9498e76", 2200, 1467, "Bright office lounge with green chairs, plants and a pale timber floor", "50% 60%"),
      photo: u("1781637590564-01c65dbf2039", 1500, 1700, "Cleaner in yellow gloves vacuuming a carpeted office", "62% 50%"),
      rhythms: [
        { id: "daily", name: "Daily", days: "many", every: 1, start: [0, 1, 2, 3, 4] },
        { id: "weekly", name: "Weekly", days: "one", every: 1, start: [4] },
        { id: "set", name: "Set days", days: "many", every: 1, start: [0, 2, 4] },
      ],
    },
    {
      id: "sanitise", name: "Sanitising", short: "Hospital-grade protocols with certified products.", ad: "Advanced sanitisation and disinfection",
      text: "Hospital-grade protocols with certified products, for viruses, bacteria, fungi and allergens.",
      items: ["High-traffic areas", "After an event", "When health is a concern"],
      cover: u("1631248055158-edec7a3c072b", 2200, 1467, "White reception with a gleaming floor, a palm and green chairs", "55% 60%"),
      photo: u("1669101602108-fa5ba89507ee", 1500, 1700, "Flat mop on the pale floor of a clinic", "70% 60%"),
      rhythms: [
        { id: "once", name: "One time", days: "one", every: 0, start: [2] },
        { id: "set", name: "Set days", days: "many", every: 1, start: [2] },
      ],
    },
  ],
  areas: [
    { name: "City", suburbs: ["City Centre", "CBD"] },
    { name: "North Shore", suburbs: ["Takapuna", "Devonport", "Milford", "Albany", "Browns Bay", "Birkenhead", "Glenfield", "Northcote", "Sunnynook"] },
    { name: "East", suburbs: ["Howick", "Pakuranga", "Botany Downs", "Bucklands Beach", "Highland Park", "Dannemora", "Flat Bush"] },
    { name: "South", suburbs: ["Manukau", "Papatoetoe", "Ōtara", "Māngere", "Manurewa", "Papakura"] },
    { name: "West", suburbs: ["Henderson", "Massey", "Waitākere Ranges", "New Lynn", "Titirangi", "Avondale", "Blockhouse Bay"] },
  ],
  areasPhoto: u("1602847189686-6bb361a3066d", 2000, 1000, "Auckland skyline and Sky Tower across the harbour", "50% 62%"),
  portal: { title: "Already a client?", text: "Absoluto has an online client portal, so you can manage your service in one place, at your own pace. You need the password they gave you.", href: "https://www.absolutobc.com/clientportal", cta: "Open the client portal", photo: u("1797570458248-c5fd6c78ee8b", 1300, 1500, "Large green leaves growing under a timber staircase by a window") },
  offer: "20% off your first service",
};

export const ABSOLUTO_FAQ = [
  { q: "Do I need a regular contract?", a: "No. Absoluto works with recurring contracts, one-time services and cleaning on demand." },
  { q: "How much does it cost?", a: "Absoluto prices each job after hearing about the place. Send your request and they reply with a quote." },
  { q: "My suburb is not on the list. Can you still come?", a: "They also serve the areas around each region. Choose “Somewhere else” in the request and write your suburb." },
  { q: "What do you use for sanitising?", a: "Certified products, applied with hospital-grade protocols." },
];
