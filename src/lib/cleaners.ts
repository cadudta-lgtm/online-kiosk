// Empresas de limpeza (tema "glass"): fotos, tipos de limpeza, o que entra em cada uma, bairros e preços.
// Tudo vem do material do próprio cliente. As fotos são de banco de imagens até ele mandar as dele.

export type Photo = { img: string; w: number; h: number; alt: string };
export type Room = "whole" | "kitchen" | "bathroom";
export type Clean = {
  id: string; name: string; ad: string; text: string; photo: Photo;
  home?: boolean;            // pergunta quartos e banheiros
  often?: string[];          // frequências oferecidas
  sides?: string[];          // janelas: por dentro, por fora
  price?: string;            // só aparece na página de preços
  note?: string;
};
export type Cleaner = {
  phone: string; tel: string; email: string; reviews?: string;
  colors: { ink: string; pop: string }; // trocar pelas cores exatas do logo quando o arquivo chegar
  window: { wide: Photo & { steam: string }; tall: Photo & { steam: string } }; // steam: a mesma foto embaçada
  cleans: Clean[];
  included: { id: string; name: string; rooms: Record<Room, { t: string; extra?: boolean }[]> }[]; // extra: só nesta limpeza
  rooms: { id: Room; name: string; photo: Photo }[];
  suburbs: string[];
  days: string;
  story: { title: string; text: string[] };
  priceNotes: string[];
};

export const nzToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland" }).format(new Date());
export const longDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-NZ", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const isWeekend = (d: string) => [0, 6].includes(new Date(`${d}T12:00:00Z`).getUTCDay());

const U = (id: string, w: number, h: number, alt: string, px = 1100): Photo => ({ img: `https://images.unsplash.com/photo-${id}?w=${px}&q=78&fm=webp`, w, h, alt });
const steam = (id: string) => `https://images.unsplash.com/photo-${id}?w=500&q=60&fm=webp&blur=60`;

const oven = U("1653427603178-9a5d1bc21086", 600, 815, "White kitchen with an oven, green tiles and a polished wooden floor");
const bed = U("1601276174812-63280a55656e", 600, 900, "White bed linen with stripes of sunlight across it");

const REGULAR = "Regular house cleaning", STANDARD = "Standard move-out clean", DEEP = "Deep move-out clean";

export const JOY: Cleaner = {
  phone: "+64 27 268 1067", tel: "+64272681067", email: "Infocleaningnz@gmail.com",
  reviews: "https://www.google.com/search?q=The+Joy+of+cleaning+services+Reviews",
  colors: { ink: "#0d3a40", pop: "#ffd21f" },
  window: {
    wide: { ...U("1633505899118-4ca6bd143043", 1600, 900, "Bright living room with white sofas, a wooden table and sun coming through the windows", 1800), steam: steam("1633505899118-4ca6bd143043") },
    tall: { ...U("1656122381069-9ec666d95cf1", 900, 1200, "Living room with tall windows and sunlight on a wooden floor", 1000), steam: steam("1656122381069-9ec666d95cf1") },
  },
  cleans: [
    { id: "regular", name: "Regular cleaning", ad: REGULAR, home: true, often: ["Weekly", "Fortnightly", "Not sure yet"], price: "From $140 + GST", text: "The same weekday slot each time, weekly or fortnightly.", photo: U("1758273238415-01ec03d9ef27", 1600, 900, "Cleaner mopping the floor of a bright white room") },
    { id: "standard", name: "Move-out, standard", ad: STANDARD, home: true, price: "From $230 + GST", note: "1 bedroom", text: "For a place that has been looked after and needs handing back clean.", photo: U("1789352050099-add5a055b233", 600, 402, "Empty room with a polished wooden floor and a patch of sun") },
    { id: "deep", name: "Move-out, deep", ad: DEEP, home: true, text: "Oven, windows, walls, blinds and the inside of every cupboard.", photo: oven },
    { id: "windows", name: "Windows", ad: "Window cleaning, inside and out", home: true, sides: ["Inside", "Outside", "Both"], text: "Inside, outside and the high ones that are hard to reach.", photo: U("1496092607007-ca127e0b6a10", 600, 383, "White window with small panes and flowers on the sill") },
    { id: "airbnb", name: "Airbnb turnovers", ad: "Airbnb turnover cleaning", home: true, text: "Fresh sheets, clean rooms, ready for the next guest.", photo: bed },
    { id: "building", name: "After building work", ad: "Post-construction cleaning", text: "Construction dust off every surface, then kitchens, bathrooms and floors.", photo: U("1783125127079-7cbd3bc4c468", 600, 400, "Newly built empty room with large windows and a pale wooden floor") },
    { id: "commercial", name: "Offices and shops", ad: "Commercial cleaning", often: ["Daily", "Weekly", "Monthly"], text: "Floors, windows and restrooms on a daily, weekly or monthly plan.", photo: U("1604328698692-f76ea9498e76", 600, 400, "Modern lounge with green chairs, plants and a wooden floor") },
  ],
  included: [
    { id: "regular", name: "Regular", rooms: {
      whole: [{ t: "Surfaces, window sills and skirting boards dusted" }, { t: "Mirrors spot cleaned" }, { t: "Floors vacuumed and mopped" }, { t: "Rubbish taken out" }],
      kitchen: [{ t: "Stove" }, { t: "Microwave" }, { t: "Toaster and coffee machine" }],
      bathroom: [{ t: "Toilet" }, { t: "Shower and drain" }, { t: "Sink" }],
    } },
    { id: "standard", name: "Move-out, standard", rooms: {
      whole: [{ t: "Dusting" }, { t: "Skirting boards" }, { t: "Cupboard doors" }, { t: "Floors vacuumed and mopped" }, { t: "Rubbish taken out" }],
      kitchen: [{ t: "Full kitchen clean" }],
      bathroom: [{ t: "Bathrooms and toilets" }],
    } },
    { id: "deep", name: "Move-out, deep", rooms: {
      whole: [{ t: "All surfaces" }, { t: "Blinds and walls", extra: true }, { t: "Windows", extra: true }, { t: "Wardrobes, inside and out", extra: true }, { t: "Mould removed where possible", extra: true }, { t: "Floors vacuumed and mopped" }],
      kitchen: [{ t: "Full kitchen clean" }, { t: "Oven", extra: true }, { t: "Cupboards, inside and out", extra: true }],
      bathroom: [{ t: "Full bathroom clean" }],
    } },
  ],
  rooms: [
    { id: "whole", name: "Every room", photo: U("1776482128074-960564637e76", 600, 400, "Sunlit living room with a cream sofa and tall windows") },
    { id: "kitchen", name: "Kitchen", photo: U("1757387240036-d7eb9b096c40", 600, 400, "White kitchen with a stainless steel oven") },
    { id: "bathroom", name: "Bathrooms", photo: U("1759691337823-5b348f5fd98d", 600, 400, "Bathroom with a glass shower and wooden cabinet") },
  ],
  suburbs: ["Ellerslie", "Remuera", "Newmarket", "Parnell", "Epsom", "Greenlane", "Orakei", "Meadowbank", "Mission Bay", "Kohimarama", "St Heliers", "St Johns", "Stonefields", "Glendowie", "Glen Innes", "Mt Wellington", "Panmure", "One Tree Hill", "Royal Oak", "Grafton", "Mt Eden"],
  days: "Monday to Friday, 7:30 am to 5 pm",
  story: { title: "Joyce and Tiago", text: [
    "We are two Brazilians who came to New Zealand on an exchange program and met here.",
    "Joyce has worked in cleaning since 2019. After maternity leave, in 2023, she started The Joy of Cleaning Services. Tiago joined soon after, and it has been a family business ever since.",
  ] },
  priceNotes: [
    "Every price is confirmed in your quote, before any work starts.",
    "Products and equipment are included.",
    "Work beyond the original job, such as marks on walls, is charged by the hour. You are told first.",
  ],
};

export const JOY_FAQ = [
  { q: "Do I need to supply anything?", a: "No. We bring all the products and equipment." },
  { q: "Are you insured?", a: "Yes, we hold public liability insurance." },
  { q: "Standard or deep move-out clean?", a: "It depends on how long you lived there and the state of the oven, walls and cupboards. If you are not sure, say so in your request and we will advise." },
  { q: "What if something was missed?", a: "Tell us and we come back and re-clean that area at no cost." },
  { q: "Do you work weekends?", a: "No. We clean Monday to Friday, 7:30 am to 5 pm." },
];
