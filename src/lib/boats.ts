// Página de limpeza de barcos (tema "marina"): dados de cada empresa. O desenho fica em BoatView, BoatDesk e BoatChart.

export type BoatPhoto = { img: string; alt: string; w: number; h: number };
/** x, y: onde a etiqueta fica na foto, em %. Sem x e y, o serviço aparece só na lista abaixo da foto. */
export type BoatJob = { id: string; name: string; text: string; x?: number; y?: number; photo?: BoatPhoto };
/** x, y: posição na carta public/boats/auckland-chart.svg (1792 x 2560), encostada na água mais próxima. */
export type Marina = { name: string; x: number; y: number };

export type BoatCare = {
  sea: { img: string; sm: string };       // água atrás da página inteira; sm: em pé, para o celular
  services: { title: string; text: string };
  outside: { title: string; photo: BoatPhoto; jobs: BoatJob[] }; // photo: capa com as etiquetas; cada serviço tem a sua foto
  inside: { title: string; jobs: BoatJob[] };
  work: BoatPhoto[];                       // três fotos de limpeza sobre o mar: a primeira é a grande
  marinas: { title: string; text: string; list: Marina[] };
  homes: { title: string; text: string; photos: BoatPhoto[]; jobs: BoatJob[] };
  boatTypes: string[];
  people: { title: string; text: string[]; photo?: BoatPhoto; words: { quote: string; name: string; who: string }[] };
  hours: { days: string; times: string }[];
  phone: string; tel: string; area: string;
  credit: string;
};

const U = (id: string, w = 1800) => `https://images.unsplash.com/photo-${id}?w=${w}&q=78&fm=webp`;
const P = (id: number, w = 1800) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

// Brazilian Boat Cleaners (Auckland). Serviços, marinas, horários e depoimentos do site brazilianboatcleaners.co.nz (dez/2026).
export const BRAZILIAN_BOATS: BoatCare = {
  sea: { img: U("1552160757-52790c6f4faf", 2200), sm: U("1533293046890-f1ab3e5e3af9", 1000) },
  services: { title: "Everything we clean on board", text: "Pick one job or the lot. For regular care, ask about a maintenance plan for your boat." },
  outside: {
    title: "Outside",
    photo: { img: U("1585000962552-70f0a67223d9", 2400), alt: "Bow of a white motor yacht from above, with green mildew along the edges of its teak deck", w: 2400, h: 1582 },
    jobs: [
      { id: "polishing", name: "Polishing", text: "Brings the shine back to dull topsides and cabin tops.", x: 62, y: 35,
        photo: { img: P(23626423, 900), alt: "Glossy bow of a white boat against a blue sky, with the yard reflected in it", w: 900, h: 600 } },
      { id: "stainless", name: "Stainless steel", text: "Rails, cleats and fittings polished.", x: 35, y: 48,
        photo: { img: U("1605472074915-e1406eda66bd", 900), alt: "Stainless steel rail over a teak deck, with the open sea behind", w: 900, h: 1350 } },
      { id: "mildew", name: "Mildew", text: "The green that settles in damp corners and along the deck edges.", x: 57, y: 49,
        photo: { img: U("1585000962552-70f0a67223d9", 900) + "&rect=2266,1510,1259,944", alt: "Green mildew along the edge of a teak deck", w: 900, h: 675 } },
      { id: "blasting", name: "Water blasting", text: "For decks and hulls that need more than a wash.", x: 41, y: 61,
        photo: { img: U("1797602335427-cbe282e70b0a", 900), alt: "Person pressure washing the hull of a sailboat in a boat lift", w: 900, h: 600 } },
      { id: "spot-out", name: "Spot cleaning", text: "Single marks and stains, without a full clean.", x: 60, y: 71,
        photo: { img: U("1742636491414-990328841a3e", 900), alt: "Person cleaning the wheelhouse window of a boat", w: 900, h: 600 } },
      { id: "antifouling", name: "Antifouling", text: "The coating below the waterline that keeps growth off the hull.", x: 40, y: 81,
        photo: { img: U("1685720543561-6eb5ebd7c5f6", 900), alt: "Motor boat on stands with fresh blue antifouling below the waterline", w: 900, h: 675 } },
    ],
  },
  inside: {
    title: "Below deck",
    jobs: [
      { id: "vacuum", name: "Vacuuming and carpets", text: "Floors, steps and carpet.",
        photo: { img: U("1527515637462-cff94eecc1ac", 900), alt: "Vacuum head picking up confetti from a carpet", w: 900, h: 675 } },
      { id: "galley", name: "Galley and bathroom", text: "The two rooms that work hardest on board.",
        photo: { img: U("1559689555-ef9c44539b95", 900), alt: "Boat galley with timber worktops, white cupboards and a view of the sea", w: 900, h: 1200 } },
      { id: "spot-in", name: "Spot cleaning", text: "Marks on seats, linings and surfaces.",
        photo: { img: U("1598448251941-ae4dd47dba33", 900), alt: "White leather helm seat and varnished wood in a motor yacht", w: 900, h: 600 } },
      { id: "rubbish", name: "Rubbish removal", text: "What the last trip left behind, taken away.",
        photo: { img: U("1697124510322-27ef594f67fd", 900), alt: "Tidy aft deck lounge on a yacht", w: 900, h: 600 } },
    ],
  },
  work: [
    { img: P(5416335, 1700), alt: "Person rinsing the teak deck of a sailboat with a bucket of water", w: 1700, h: 1133 },
    { img: P(29994840, 1000), alt: "Worker washing down a deck with a high-pressure hose", w: 1000, h: 750 },
    { img: P(38936521, 1000), alt: "Hands on a running hose at a marina, with a boat behind", w: 1000, h: 667 },
  ],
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
    photos: [
      { img: U("1758523670739-0d26a3ee976d", 1200), alt: "Person vacuuming the wooden floor of a bright living room", w: 1200, h: 675 },
      { img: U("1653427603178-9a5d1bc21086", 1100), alt: "Sunny white kitchen with a polished wooden floor", w: 1100, h: 1495 },
      { img: U("1642505172378-a6f5e5b15580", 900), alt: "Hands wiping a kitchen worktop beside the sink", w: 900, h: 600 },
    ],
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
  credit: "Boat and home photos: Unsplash and Pexels. Chart drawn from open elevation data (Mapzen Terrain Tiles, includes LINZ data, CC BY 4.0). Positions are approximate, not for navigation.",
};
