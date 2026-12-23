// Página de limpeza de barcos (tema "marina"): dados de cada empresa. O desenho fica em BoatView, BoatDesk e BoatChart.

export type BoatPhoto = { img: string; alt: string; w: number; h: number };
/** x, y: onde a etiqueta fica na foto, em %. Sem x e y, o serviço aparece só na lista abaixo da foto. */
export type BoatJob = { id: string; name: string; text: string; x?: number; y?: number };
/** x, y: posição na carta public/boats/auckland-chart.svg (1792 x 2560), encostada na água mais próxima. */
export type Marina = { name: string; x: number; y: number };

export type BoatCare = {
  sea: { img: string; sm: string };       // água atrás da página inteira; sm: em pé, para o celular
  services: { title: string; text: string };
  outside: { title: string; photo: BoatPhoto; close: BoatPhoto; jobs: BoatJob[] }; // photo: capa com as etiquetas; close: detalhe na lista de serviços
  inside: { title: string; photo: BoatPhoto; jobs: BoatJob[] };
  marinas: { title: string; text: string; list: Marina[] };
  homes: { title: string; text: string; photo: BoatPhoto; jobs: BoatJob[] };
  boatTypes: string[];
  people: { title: string; text: string[]; photo?: BoatPhoto; words: { quote: string; name: string; who: string }[] };
  hours: { days: string; times: string }[];
  phone: string; tel: string; area: string;
  credit: string;
};

const U = (id: string, w = 1800) => `https://images.unsplash.com/photo-${id}?w=${w}&q=78&fm=webp`;

// Brazilian Boat Cleaners (Auckland). Serviços, marinas, horários e depoimentos do site brazilianboatcleaners.co.nz (dez/2026).
export const BRAZILIAN_BOATS: BoatCare = {
  sea: { img: U("1552160757-52790c6f4faf", 2200), sm: U("1533293046890-f1ab3e5e3af9", 1000) },
  services: { title: "Everything we clean on board", text: "Pick one job or the lot. For regular care, ask about a maintenance plan for your boat." },
  outside: {
    title: "Outside",
    close: { img: U("1785013045447-92e088e00fa1", 1100), alt: "Teak swim platform and steel ladder at the stern of a sailboat", w: 1100, h: 1467 },
    photo: { img: U("1585000962552-70f0a67223d9", 2400), alt: "Bow of a white motor yacht from above, with green mildew along the edges of its teak deck", w: 2400, h: 1582 },
    jobs: [
      { id: "polishing", name: "Polishing", text: "Brings the shine back to dull topsides and cabin tops.", x: 62, y: 35 },
      { id: "stainless", name: "Stainless steel", text: "Rails, cleats and fittings polished.", x: 35, y: 48 },
      { id: "mildew", name: "Mildew", text: "The green that settles in damp corners and along the deck edges.", x: 57, y: 49 },
      { id: "blasting", name: "Water blasting", text: "For decks and hulls that need more than a wash.", x: 41, y: 61 },
      { id: "spot-out", name: "Spot cleaning", text: "Single marks and stains, without a full clean.", x: 60, y: 71 },
      { id: "antifouling", name: "Antifouling", text: "The coating below the waterline that keeps growth off the hull.", x: 40, y: 81 },
    ],
  },
  inside: {
    title: "Below deck",
    photo: { img: U("1598448056086-307e98ef5c4a", 1600), alt: "Varnished wood saloon and helm of a motor yacht, with steps up to the deck", w: 1600, h: 1067 },
    jobs: [
      { id: "vacuum", name: "Vacuuming and carpets", text: "Floors, steps and carpet." },
      { id: "galley", name: "Galley and bathroom", text: "The two rooms that work hardest on board." },
      { id: "spot-in", name: "Spot cleaning", text: "Marks on seats, linings and surfaces." },
      { id: "rubbish", name: "Rubbish removal", text: "What the last trip left behind, taken away." },
    ],
  },
  marinas: {
    title: "We come to your berth",
    text: "Twelve marinas and clubs, from Sandspit to Pine Harbour. Choose yours.",
    list: [
      { name: "Bayswater", x: 870, y: 1837 },
      { name: "Bucklands Beach", x: 1262, y: 2044 },
      { name: "Gulf Harbour", x: 935, y: 1125 },
      { name: "Half Moon Bay", x: 1274, y: 2036 },
      { name: "Hobson West", x: 852, y: 1896 },
      { name: "Hobsonville", x: 539, y: 1808 },
      { name: "OBC", x: 999, y: 1937 },
      { name: "Orakei", x: 1020, y: 1931 },
      { name: "Pine Harbour", x: 1518, y: 2080 },
      { name: "Sandspit Yacht Club", x: 779, y: 277 },
      { name: "Viaduct Basin", x: 871, y: 1904 },
      { name: "Westhaven", x: 829, y: 1882 },
    ],
  },
  homes: {
    title: "Your home and office, too",
    text: "The same team cleans houses and small offices across Auckland, and brings all the equipment and products.",
    photo: { img: U("1653427603178-9a5d1bc21086", 1100), alt: "Sunny white kitchen with a polished wooden floor", w: 1100, h: 1495 },
    jobs: [
      { id: "h-dust", name: "Dusting and mopping", text: "" },
      { id: "h-vacuum", name: "Vacuuming and carpets", text: "" },
      { id: "h-bath", name: "Kitchen and bathroom", text: "" },
      { id: "h-oven", name: "Oven", text: "" },
      { id: "h-glass", name: "Glass and windows", text: "" },
      { id: "h-steel", name: "Stainless steel", text: "" },
      { id: "h-spot", name: "Spot cleaning", text: "" },
      { id: "h-rubbish", name: "Rubbish removal", text: "" },
      { id: "h-move", name: "Moving out clean", text: "" },
    ],
  },
  boatTypes: ["Launch", "Yacht", "Catamaran", "Trailer boat", "Other"],
  people: {
    title: "Run by someone who lives on the water",
    text: [
      "Micheli Almeida has lived in New Zealand for more than 20 years. Weekends are for boating, diving and fishing with the family, on their own 50‑foot catamaran.",
      "Micheli brings over 20 years of boating and cleaning experience to yours. Every cleaner on the team is licensed and insured.",
    ],
    photo: { img: "https://www.brazilianboatcleaners.co.nz/wp-content/uploads/2019/01/team-850x570-micheli.jpg", alt: "Micheli Almeida, managing director of Brazilian Boat Cleaners", w: 850, h: 570 },
    words: [
      { quote: "The boat afterwards was in an even better state than before the party. We had several comments from people that saw the state of it before and after and asked who we used.", name: "Aaron", who: "boat owner" },
      { quote: "I was impressed with the efficiency and response time.", name: "Scoth", who: "owner of Nevo" },
    ],
  },
  hours: [
    { days: "Monday to Friday", times: "8:30am to 5pm" },
    { days: "Saturday and Sunday", times: "By appointment" },
  ],
  phone: "021 736 322",
  tel: "+6421736322",
  area: "Herne Bay, Auckland. Service across Auckland.",
  credit: "Boat and home photos: Unsplash. Chart drawn from open elevation data (Mapzen Terrain Tiles, includes LINZ data, CC BY 4.0). Positions are approximate, not for navigation.",
};
