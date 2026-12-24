// Dados das lojas do tema "parade": grupos de dança e entretenimento para eventos.
// Fatos e fotos da Brazilian Divas: braziliandivas.co.nz e a ficha deles em bandsforhire.co.nz (dez/2026). Preço só por orçamento.

export type Photo = { img: string; w: number; h: number; alt: string };
export type Hue = "blue" | "gold" | "red" | "green" | "pink" | "purple" | "white";
/** Parte do show: `min` fixo, "show" = a duração que a pessoa escolheu, sem valor = acontece dentro do show. */
export type Part = { title: string; min?: number | "show" };
export type Show = {
  id: string; name: string; ad: string; text: string; img: Photo;
  dancers?: { min: number; max: number; start: number }; // sem isto, quem define é o grupo
  lengths: number[]; start: number; parts: Part[]; includes: string[]; costumes: boolean;
};
export type Troupe = {
  backdrop?: { img: string; credit: string; href: string }; // foto que fica parada atrás da página inteira
  phone: string; tel: string; email: string;
  parade: { photo: Photo; light: string }[]; // light: cor da fantasia, que ilumina o palco enquanto a foto passa
  occasions: { id: string; name: string; text: string; show: string; photos: Photo[]; quote?: { text: string; by: string } }[];
  shows: Show[];
  extras: { id: string; name: string; text: string }[];
  costumes: { hue: Hue; name: string; photos: Photo[] }[];
  videos: { id: string; title: string; img: string }[];
  worked: string[];
};

export const HUES: Record<Hue, [string, string]> = {
  blue: ["#1296b4", "#0a5f86"], gold: ["#f0b93a", "#b97d14"], red: ["#d9303a", "#8f1424"], green: ["#26a65b", "#0f6b3c"],
  pink: ["#e8488f", "#a01f5f"], purple: ["#8a55d6", "#4f2a98"], white: ["#ffffff", "#b9c8d8"],
};

/** "20:00" + 30 -> "8:30 pm". */
export function clock(start: string, plus: number): string {
  const [h, m] = start.split(":").map(Number);
  const t = (h * 60 + m + plus) % 1440, hh = Math.floor(t / 60);
  return `${hh % 12 || 12}:${String(t % 60).padStart(2, "0")} ${hh < 12 ? "am" : "pm"}`;
}

/** Roteiro com horário só no que dá para saber: partes com duração definida e o fim do show. */
export function running(parts: Part[], start: string, length: number): { title: string; at?: string; min?: number }[] {
  let t: number | undefined = 0;
  return parts.map((p) => {
    const at = t === undefined || !start ? undefined : clock(start, t);
    const min = p.min === "show" ? length : p.min;
    t = t === undefined || min === undefined ? undefined : t + min;
    return { title: p.title, at, min };
  });
}

/** Hoje na Nova Zelândia (AAAA-MM-DD). */
export const nzToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland" }).format(new Date());
export const longDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-NZ", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });

const P = (path: string, w: number, h: number, alt: string, px = 1200): Photo => ({ img: `https://images.ctfassets.net/lcsr3pw8xw06/${path}?w=${Math.min(px, w)}&fm=webp&q=80`, w, h, alt });

const alley = P("2xBW30nCcwxdihCwqcdQMW/87b33583bd28e21ca212e0cdf046d3be/Divas_8764.jpg", 4480, 6720, "Four samba dancers in blue, gold, red and green costumes walking down a brick laneway");
const pair = P("6KbhBp0OFqPA3g17UG7Bxu/2edd42508d3a65b30a6597ce58bbe539/118538746_898903540519149_4649976998059809445_n.jpg", 2048, 1365, "Two dancers, one in gold and one in blue, on a dance floor with guests around them");
const teal = P("6IPShUJ7mmxdkPHTUc5wC6/6c309e31bc37e16f93a3b34d4a5580a3/divas-private-parties.jpeg", 1078, 1265, "Dancer in a teal feather costume, one arm stretched out");
const steps = P("2b54CHqoV9b0RMii2ODSlm/93916fec6dde92d3125e2677c1c0740f/divas-brazil-auckland.jpg", 935, 1124, "Four dancers posing on wooden steps, the one in front in pink");
const green = P("64Spyxa2eZaRPrUIYyROUz/912b4d11f94327e84523ecef57439bc8/brazilian_divas_corporate_events.jpeg", 1800, 2197, "Dancers in green costumes with red flowers walking in line into a venue");
const whites = P("5E554ae5Z0W7D31DXpArgf/a0ba98dc3210f0dca5916e52b5d73c54/brazilian_divas_weddings_3.jpeg", 1800, 1403, "Two dancers in white with large white feather collars");
const wings = P("2RAtFXIXqEo6parXV2nmsu/26f66834f3aa55381cb50edc81e03092/brazilian_divas_weddings__2.jpeg", 1800, 1357, "Four dancers in white and silver in front of a wall of flowers");
const whiteBand = P("4vodXEnWuEufM5QT2hDkoH/61153d24ea012876b5428cf03c9adbd0/brazilian_divas_weddings.jpeg", 1800, 1730, "Dancers in white with three samba drummers in front of a wall of flowers");
const drums = P("493VGLvEZOz2npeKm8WXGn/3e1017425a388fb992553e17db7b2e3a/birkenhead-samba-brazilian-divas.jpg", 1101, 1078, "Three dancers and three samba drummers with flags behind them");
const suit = P("YoLuohupWFzhjfVN0SBmG/fbbdaf2226a3fe2f5bdf1abe9c797091/corporate-events-performers-hire-brazilian-divas.jpg", 934, 673, "A guest in a suit between two dancers in green and orange ruffles");
const arrive = P("46qwgd3wnFanUkqMKdrW6D/0a26861aaf72cc6d9b0dfa42c43a55e2/wedding-brazillian-divas-10.jpg", 1024, 683, "Dancers in white welcoming a bride and groom into their reception");
const hall = P("3n9Jr0s2XaFiouterqGojx/b3f98ef8cab08ef6e025146c786214c4/wedding-brazillian-divas-4.jpg", 1024, 683, "Dancers performing for wedding guests in a hall with columns");
const birthday = P("4TSupk6nCV1pSZgseiEEV/021aa63316bca7719f3aeda416654fc3/private-parties-brazilian-divas-birthday-party.jpg", 1280, 1114, "Dancers in five colours posing with the host of a birthday party");
const limbo = P("4J1BVKylyCiibScSNu4cXt/084832f68eef1a764ec6f67c8f91ed96/private-parties-brazilian-divas-dancing.jpg", 1214, 1008, "A guest leaning back and dancing with the group at a house party");
const gold = P("7n4BfeEDZ3koEEYBkPp9Ag/65c5edbb3151740b829b09befd2b4f3a/private-parties-brazilian-divas-greeting.jpg", 1222, 1178, "Dancer in gold feathers greeting guests at a party");
const pink = P("4ERzrbgCYBVLds7hT6nriU/760b209fed6b66ba7a27e390a66d17dc/private-parties-brazilian-divas-new-zealand-hire.jpg", 1285, 1154, "Dancer in pink feathers at a party under purple light");
const guest = P("4RhJCr9h8p7bG7ySUST00B/bf975d4b75714423f78b74ca1e0fb443/private-parties-brazilian-divas-new-zealand.jpg", 1270, 1023, "A guest between two dancers in teal and purple");
const room = P("3Fa23CvyPnXipqbu0hNl9Y/9df61e1bb69074dc12929f29699730a8/private-parties-brazilian-divas-performers.jpg", 1272, 1204, "Dancers moving through the guests, pink costume in front");
const batuque = P("01uOK2PDiBcEt51Z7hf5Ad/bc798fde4fbf2ec67d119b5838764cc3/private-parties-brazilian-divas-samba.jpg", 1259, 1051, "Samba drummers in green hats playing among the guests");
const kitchen = P("3CMOslpJuDO4q3B0qSr2dr/45b4ba9acce6ddadc24b451f8dcb32c2/private-parties-brazilian-divas.jpg", 1349, 1028, "A guest dancing between two dancers in blue and red");
const purple = P("5QHxqZ7c3wLJgShfohEzm8/da74346eb7a2a7e07a3b902958fc15bb/samba-brazilian-divas-new-zealand.jpg", 1202, 1018, "Dancer in purple and green feathers with an arm raised");
const crowd = P("1G39JzFrJtEXzUZyuDz1Gm/65c193502f7cc204dcdcb52005041e8e/festival-dancers-brazilian-divas.jpg", 1929, 1082, "Three dancers in white on stage in front of a full festival crowd");
const festival = P("7CLyDMW5lArF4tM8SZRqEA/bcf5dcee720e0545c79c514bf4307ec3/festivals-brazilian-divas.jpg", 1280, 854, "Dancers in green and red dresses on stage at Brazilian Day");
const selfie = P("2whtnd1u7LAvLHkDZLQn5Z/a31464dc663038ccd56f4c6cbd9480e0/diva-in-festival.jpg", 1280, 854, "Festival visitors posing with a dancer in a blue headdress");
const laugh = P("1PTuttLXvETD1SKOWbHiGk/c9cb7509957b5f3e81b1f5e9146403c1/brazilian-divas-festival-performers.jpg", 1671, 1080, "Dancer in a blue headdress laughing on an outdoor stage");
const stage = P("7IksVx8EshsqKKzegaItT0/9515b1e0afa23c84044338c35278c555/corporate-events-dancers.jpg", 1629, 1406, "Three dancers on a lit stage with their arms open");
const corp = P("1GsVYWREBNtV8lDqP5BVZ9/35766898c7f5f521c7f660f05f99b717/corporate-event-presentation-new-zealand.jpg", 1280, 1056, "Dancers performing on the floor of a conference dinner");
const five = P("1ezeXURacdvhuML9f4JNBn/62535c538cff26fe88962c1ebf7ff2a3/brazilian_divas_samba_group_new_zealand_hero.jpeg", 1920, 1280, "Five dancers in red, blue, gold and green in a cocktail bar");
const red = P("58JJeHoaI1UJSPnOeArIdS/4aebc54f9b319bda461b09531b731b19/brazilian_divas_corporate_events_hero.jpeg", 1920, 1497, "Dancer in red feathers with her eyes closed, another in gold behind her");
const rainbow = P("9FV8kTxPJQJ9u5nNtE65I/6ae024bdf117b12c9ad9ada85e2c67bd/brazilian-divas-corporate-events-3.jpeg", 1161, 1742, "Dancer with a red headdress and multicoloured feathers");
const latin = P("53TpHBYNAogbir2v1TV3nx/73ea23141d53ab693491c8eee2cb5962/diva-in-dress.jpg", 739, 1035, "Dancer in a long black Latin dress with one arm up");
const dresses = P("2Q5pmx6I3zI5dxXTrfxoX7/a00bb505d8d33f3661c786a09268c2cb/brazilian_divas_entertainment_parties.jpeg", 1200, 1200, "Four dancers holding out their flowered Latin skirts");
const yellow = P("1LCsYhM56F0Si55Pt1DrLz/57a8d3843d61501c2440e4b1dced9b62/yellow-brazilian-diva.jpg", 620, 930, "Dancer in a costume of golden feathers with a tall headdress");
const crown = P("7mjjMAGhtp57U8MmskOzL7/9a65bfc7dc9ceb993ce8e69b80634500/Divas_6847.jpg", 3185, 4778, "Smiling dancer in gold feathers and a jewelled headdress");
const back = P("4DEh2vUjD38TwlDtvI5gS9/59ff59b6021f9f342d7cecbbe7b20be4/divas-festivals.jpeg", 1074, 1443, "Dancer in teal looking over her shoulder, showing the feathers on her back");
const emerald = P("4Ng1OLKKoqAw2xTc6gWIC5/aa8a437e4e12c345490481ad26a54c56/brazilian-day-divas-performers.jpg", 932, 1398, "Dancer in green feathers at Brazilian Day");
const brasil = P("5HU02VwOBwT5UPt86g36AT/e0f558cceb69ede119024f1e14e1f343/corporate-events-dancer.jpg", 1233, 1626, "Dancer in green, yellow and blue feathers, laughing on stage");

export const DIVAS: Troupe = {
  // Portela na Sapucaí em 2014, vista de frente. Licença CC BY 3.0 BR: o crédito precisa aparecer na página.
  backdrop: { img: "/demo/brazilian-divas/sapucai.webp", credit: "Background photo: Fernando Frazão/Agência Brasil, CC BY 3.0 BR, darkened", href: "https://commons.wikimedia.org/wiki/File:Desfile_Portela_2014_(906185).jpg" },
  phone: "021 765 717", tel: "+6421765717", email: "kellen@braziliandivas.co.nz",
  parade: [
    { photo: alley, light: "#b5303a" }, { photo: pair, light: "#c98a1c" }, { photo: teal, light: "#0f8ea8" }, { photo: steps, light: "#c2377f" },
    { photo: wings, light: "#7f9fc0" }, { photo: yellow, light: "#d08a10" }, { photo: green, light: "#1f8f5a" }, { photo: drums, light: "#5b4bc4" },
    { photo: latin, light: "#a8783c" }, { photo: stage, light: "#c9591f" }, { photo: brasil, light: "#1c8a55" }, { photo: kitchen, light: "#a92a36" },
  ],
  occasions: [
    { id: "weddings", name: "Weddings", show: "wedding", text: "A burst of samba after the first dance, or dancers in white to welcome you in.", photos: [arrive, wings, hall],
      quote: { text: "The Brazilian Divas were able to bring the theme of our party wedding to life and created exactly what we had envisioned.", by: "Erin Simpson and Zac Franich" } },
    { id: "parties", name: "Private parties", show: "carnival", text: "Birthdays, house parties and hens nights. Your guests end up in the show.", photos: [birthday, limbo, guest],
      quote: { text: "The show was awesome and it was fun to have the Divas bringing so much life to my 60th as you did 10 years before.", by: "Mark Lowndes" } },
    { id: "festivals", name: "Festivals", show: "rio", text: "Stage shows and roaming performers, with Brazilian drummers and acrobatic capoeira.", photos: [crowd, festival, selfie],
      quote: { text: "The Divas added a wonderful vibrancy to several of the race days at Ellerslie. We would love to work with them again.", by: "Justine McKay, J&A Productions" } },
    { id: "corporate", name: "Corporate events", show: "rio", text: "Greet guests at the door, open the dinner, or close the night on the dance floor.", photos: [corp, suit, five],
      quote: { text: "The team welcomed our guests with grace and didn’t hesitate to strike a pose for the endless demand of selfies and group photos.", by: "Alienor Courtois, I Want Orange" } },
  ],
  shows: [
    { id: "rio", name: "A Night in Rio", ad: "A Night in Rio samba show", text: "The full cast: dancers, drummers and capoeira.", img: drums, dancers: { min: 1, max: 10, start: 6 }, lengths: [10, 20, 30, 45], start: 30, costumes: true,
      includes: ["Samba drummers", "Capoeira"], parts: [{ title: "Meet and greet with your guests", min: 30 }, { title: "Choreographed show with dancers, drummers and capoeira", min: "show" }, { title: "Photos with the cast" }] },
    { id: "carnival", name: "Carnival Party", ad: "Carnival Party samba show", text: "Samba from the tables to the stage, then everyone up.", img: room, dancers: { min: 1, max: 10, start: 4 }, lengths: [10, 20, 30, 45], start: 20, costumes: true,
      includes: [], parts: [{ title: "Dancers come in through the tables, dance on stage, then bring your guests onto the floor", min: "show" }, { title: "Photos with the cast" }] },
    { id: "wedding", name: "Wedding show", ad: "Wedding samba show", text: "Made to follow the first dance.", img: whiteBand, dancers: { min: 1, max: 10, start: 4 }, lengths: [30, 45, 60], start: 30, costumes: true,
      includes: [], parts: [{ title: "After the first dance: samba through the tables, a show on the floor, then your guests join in", min: "show" }, { title: "Photos with the couple and guests" }] },
    { id: "latin", name: "Latin Night", ad: "Latin Night with a salsa lesson", text: "A salsa lesson, then a couple performs.", img: dresses, dancers: { min: 2, max: 2, start: 2 }, lengths: [30, 45], start: 30, costumes: false,
      includes: [], parts: [{ title: "Salsa lesson for everyone, a show by the couple, then dancing with the crowd", min: "show" }] },
    { id: "hens", name: "Hens party", ad: "Hens party dance class", text: "Learn samba, burlesque and twerking. Props included.", img: guest, lengths: [30, 45], start: 45, costumes: false,
      includes: [], parts: [{ title: "Dance class: samba, burlesque and twerking, with props", min: "show" }] },
  ],
  extras: [
    { id: "drummers", name: "Samba drummers", text: "Live batucada" },
    { id: "capoeira", name: "Capoeira", text: "Acrobatic Brazilian martial art" },
    { id: "latin-dancers", name: "Latin dancers", text: "Partner dances and flowing skirts" },
  ],
  costumes: [
    { hue: "blue", name: "Blue", photos: [teal, back, laugh] },
    { hue: "gold", name: "Gold", photos: [yellow, crown, gold] },
    { hue: "pink", name: "Pink", photos: [steps, pink, room] },
    { hue: "red", name: "Red", photos: [rainbow, red, kitchen] },
    { hue: "green", name: "Green", photos: [green, emerald, brasil] },
    { hue: "purple", name: "Purple", photos: [purple, guest, drums] },
    { hue: "white", name: "White", photos: [whites, whiteBand, wings] },
  ],
  videos: [
    { id: "ivckHmziM9c", title: "Samba in a concrete laneway", img: "https://i.ytimg.com/vi/ivckHmziM9c/maxresdefault.jpg" },
    { id: "B_8w3ndBv5I", title: "Three dancers at the skate park", img: "https://i.ytimg.com/vi/B_8w3ndBv5I/maxresdefault.jpg" },
    { id: "MA9QTBHihoI", title: "On the television dance floor", img: "https://i.ytimg.com/vi/MA9QTBHihoI/maxresdefault.jpg" },
    { id: "j7WpmrLkEFM", title: "White skirts and street art", img: "https://i.ytimg.com/vi/j7WpmrLkEFM/maxresdefault.jpg" },
  ],
  worked: ["Rugby Sevens Wellington", "NZ Polo Open", "Pride Parade with Vector", "Boxing Day Races", "Auckland Cup Week", "Queenstown Carnaval at Yonder", "Brazilian Embassy Olympic Dinner", "John Key’s Olympic Gala Dinner"],
};

export const DIVAS_FAQ = [
  { q: "How many performers can come?", a: "From one entertainer to twenty. They can fill a stage, or simply greet your guests at the door." },
  { q: "How long is a show?", a: "From about 10 minutes to 45, with costume changes in the longer ones. A wedding show can run up to an hour." },
  { q: "Do you travel outside Auckland?", a: "Yes. The group is based in Auckland and performs right across New Zealand. Tell us the town in your request." },
  { q: "Can guests join in?", a: "Yes, that is part of most shows. Guests are invited onto the dance floor, and there is time for photos." },
  { q: "How much does it cost?", a: "It depends on the cast, the length and the place, so each event gets its own quote. Asking for one is free." },
];
