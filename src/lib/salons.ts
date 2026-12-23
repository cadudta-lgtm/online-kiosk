// Estúdios de depilação e estética com lista de preços, visita montada pelo cliente e mais de um endereço (tema "velvet").
// O preço de um item segue o anúncio da loja com o mesmo nome (campo `ad`), se houver: o dono muda no Kiosk e a página acompanha.

export type SalonItem = {
  id: string; name: string; text?: string; price: number; min: number;
  ad?: string;                 // título do anúncio que manda no preço
  covers?: string[];           // itens que já estão incluídos neste
  only?: string;               // id do único estúdio que faz
  priceAt?: Record<string, number>; // preço diferente em um estúdio
};
/** Combinado com preço próprio. parts: um item de cada grupo. */
export type SalonSet = { id: string; name: string; price: number; min: number; parts: string[][] };
export type SalonMenu = { id: string; label: string; note?: string; groups: { name: string; items: SalonItem[] }[]; sets: SalonSet[] };
export type SalonStudio = { id: string; name: string; spot: string; address: string; map: string; book: string };
export type Salon = {
  studios: SalonStudio[];
  open: Record<number, [number, number]>; // 0 = domingo; minutos desde a meia-noite. Dia sem horário = fechado
  hours: { days: string; times: string }[];
  closed: string[];                       // feriados (AAAA-MM-DD)
  phone: string; tel: string; email: string;
  menus: SalonMenu[];
  growth: { id: string; label: string; days: number }[]; // quanto o pelo precisa crescer, conforme a última vez
  hero: { img: string; alt: string };
  /** Serviços em fotos. tab: "menu:grupo" que a foto abre na visita. */
  services: { title: string; text: string; lead: { img: string; alt: string; w: number; h: number }; photos: { label: string; tab: string; img: string; alt: string; w: number; h: number }[] };
  rooms: { title: string; text: string; photos: { img: string; alt: string; w: number; h: number }[] };
  tan: { title: string; text: string; studio: string; packs: { count: number; price: number }[]; photos: { img: string; alt: string }[]; tips: string[] };
  first: { title: string; img: string; alt: string; before: string[]; after: string[] };
  people: { title: string; text: string; img: string; alt: string; pet: { name: string; text: string } };
  rules: { title: string; text: string }[];
};

export const TAN = "tan";
export const tanId = (count: number) => `${TAN}${count}`;

const W = "https://www.bonitabrazilian.co.nz/img/";
const room = (n: string) => `${W}new_shop/${n}.jpg`;
const stock = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=max&w=1400&q=80`;
const maps = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const i = (id: string, name: string, price: number, min: number, text?: string, more?: Partial<SalonItem>): SalonItem => ({ id, name, price, min, text, ...more });

/** Bonita Brazilian. Preços, durações e regras do site e da agenda on-line do estúdio, conferidos em 23/dez/2026. */
export const BONITA: Salon = {
  studios: [
    { id: "newmarket", name: "Newmarket", spot: "Newmarket Train Station", address: "Shop 6, 28 Remuera Road, Newmarket, Auckland", map: maps("Bonita Brazilian, 28 Remuera Road, Newmarket, Auckland"), book: "https://www.bonitabrazilian.co.nz/book-newmarket.html" },
    { id: "ponsonby", name: "Ponsonby", spot: "Three Lamps", address: "Shop 6, 283 Ponsonby Road, Ponsonby, Auckland", map: maps("Bonita Brazilian, 283 Ponsonby Road, Ponsonby, Auckland"), book: "https://www.bonitabrazilian.co.nz/book-ponsonby.html" },
  ],
  open: { 1: [480, 1140], 2: [480, 1140], 3: [480, 1140], 4: [480, 1140], 5: [480, 1140], 6: [480, 1020] },
  hours: [{ days: "Monday to Friday", times: "8am to 7pm" }, { days: "Saturday", times: "8am to 5pm" }, { days: "Sunday and public holidays", times: "Closed" }],
  closed: ["2026-12-25", "2026-12-26", "2027-01-01", "2027-01-02", "2027-02-01", "2027-02-06", "2027-03-26", "2027-03-29", "2027-06-07", "2027-06-25", "2027-10-25", "2027-12-25"],
  phone: "021 545 109", tel: "+6421545109", email: "info@bonitabrazilian.co.nz",
  growth: [
    { id: "shaved", label: "I shaved", days: 14 },
    { id: "waxed", label: "I waxed", days: 28 },
    { id: "long", label: "It's been a while", days: 0 },
  ],
  menus: [
    {
      id: "women", label: "Women",
      groups: [
        { name: "Bikini", items: [
          i("brazilian", "Brazilian wax", 79, 30, "Everything off, front and back, up to the belly button line. Buttock cheeks are separate.", { ad: "Brazilian wax", covers: ["bikini", "gstring", "brazback"] }),
          i("gstring", "G-string", 75, 30, "More off than the bikini line, back area included.", { ad: "G-string wax", covers: ["bikini", "brazback", "brazilian"] }),
          i("bikini", "Bikini line", 54, 15, "A tidy up along the sides and top of the underwear line. A good first wax.", { ad: "Bikini line wax", covers: ["gstring", "brazilian"] }),
          i("brazback", "Brazilian back", 54, 15, "Back area only, inner buttocks included.", { covers: ["gstring", "brazilian", "buttocks"] }),
          i("buttocks", "Buttocks", 79, 30, "The whole area, cheeks and tailbone.", { covers: ["cheeks", "brazback"] }),
          i("cheeks", "Buttock cheeks", 40, 15, undefined, { covers: ["buttocks"] }),
          i("innerlegs", "Upper inner legs", 27, 15, "The strip closest to the bikini area."),
        ] },
        { name: "Legs", items: [
          i("legs", "Full legs and toes", 75, 30, "From hips to toes.", { ad: "Full leg wax", covers: ["lower", "upper", "hamstring", "lowerhot", "legshot", "innerlegs"] }),
          i("lower", "Lower legs and toes", 48, 15, "From knees to toes.", { ad: "Lower leg wax", covers: ["legs", "lowerhot", "legshot"] }),
          i("upper", "Upper legs", 48, 15, "From hips to knees.", { covers: ["legs", "legshot", "hamstring", "innerlegs"] }),
          i("hamstring", "Hamstrings", 32, 15, "Back of the upper leg.", { covers: ["upper", "legs", "legshot"] }),
          i("legshot", "Full legs, hot wax", 150, 60, "Hot wax on the sensitive areas, soft wax to finish.", { covers: ["legs", "lower", "upper", "hamstring", "lowerhot", "innerlegs"] }),
          i("lowerhot", "Lower legs, hot wax", 96, 45, "Hot wax on the sensitive areas, soft wax to finish.", { covers: ["lower", "legs", "legshot"] }),
        ] },
        { name: "Arms", items: [
          i("underarms", "Under arms", 32, 15, undefined, { ad: "Under arm wax" }),
          i("arms", "Full arms and hands", 54, 30, "From shoulders to fingertips.", { ad: "Full arm wax", covers: ["forearms", "upperarms"] }),
          i("forearms", "Forearms and hands", 45, 15, "From hands to elbows.", { covers: ["arms"] }),
          i("upperarms", "Upper arms", 37, 15, "From elbows to shoulders.", { covers: ["arms"] }),
        ] },
        { name: "Face and brows", items: [
          i("brow", "Eyebrow shape", 38, 15, "A tidy up that keeps your shape.", { ad: "Eyebrow shape", covers: ["browtint"] }),
          i("lip", "Upper lip", 27, 15, undefined, { covers: ["lipchin"] }),
          i("lipchin", "Upper lip and chin", 35, 15, undefined, { covers: ["lip"] }),
          i("forehead", "Forehead", 27, 15, "From eyebrows to hairline."),
          i("sideburns", "Sideburns", 27, 15, "Side of the face only."),
          i("nose", "Nose", 27, 15, "Inside the nostrils."),
          i("browtint", "Eyebrow tint and shape", 53, 30, undefined, { covers: ["brow"] }),
          i("lashtint", "Eyelash tint", 53, 30, "Please arrive with no eye make-up.", { ad: "Eyelash tint" }),
          i("lashcurl", "Eyelash curl", 99, 45, "A lift for up to six weeks. For long, straight lashes. Arrive with no eye make-up.", { only: "ponsonby" }),
        ] },
        { name: "Body", items: [
          i("back", "Back", 54, 30, "From waist to hips.", { covers: ["lowback", "upback"] }),
          i("upback", "Upper back", 32, 15, "From ribs to shoulders.", { covers: ["back"] }),
          i("lowback", "Lower back", 32, 15, "From ribs to hips.", { covers: ["back"] }),
          i("neck", "Neck", 32, 15, "Under your hair.", { covers: ["neckshoulders"] }),
          i("neckshoulders", "Neck and shoulders", 40, 15, undefined, { priceAt: { ponsonby: 43 }, covers: ["neck"] }),
          i("chest", "Chest", 65, 30, "Chest, nipples and stomach.", { covers: ["stomach", "lowstomach", "upstomach", "nipple"] }),
          i("stomach", "Full stomach", 58, 15, "From the lower ribs to the waistline.", { covers: ["lowstomach", "upstomach", "chest"] }),
          i("upstomach", "Upper stomach", 32, 15, "From the lower ribs to the belly button.", { covers: ["stomach", "chest"] }),
          i("lowstomach", "Lower stomach", 32, 15, "The strip below the belly button.", { covers: ["stomach", "chest"] }),
          i("nipple", "Nipple hair", 27, 15, undefined, { covers: ["chest"] }),
        ] },
      ],
      sets: [
        { id: "s-brazbrow", name: "Brazilian and eyebrow shape", price: 99, min: 45, parts: [["brazilian"], ["brow"]] },
        { id: "s-brazlegs", name: "Brazilian and half legs", price: 118, min: 45, parts: [["brazilian"], ["lower", "upper"]] },
        { id: "s-browlip", name: "Eyebrow shape and upper lip", price: 52, min: 15, parts: [["brow"], ["lip"]] },
        { id: "s-browlash", name: "Eyebrow shape and eyelash tint", price: 64, min: 30, parts: [["brow"], ["lashtint"]] },
        { id: "s-tints", name: "Eyebrow tint and eyelash tint", price: 90, min: 45, parts: [["browtint"], ["lashtint"]] },
        { id: "s-face", name: "Full face", price: 85, min: 30, parts: [["brow"], ["forehead"], ["sideburns"], ["lipchin"]] },
        { id: "s-body", name: "Full body", price: 205, min: 90, parts: [["brazilian"], ["underarms"], ["arms"], ["legs"]] },
      ],
    },
    {
      id: "men", label: "Men", note: "The studio doesn't offer Brazilian waxing for men.",
      groups: [
        { name: "Back and chest", items: [
          i("m-back", "Back, neck and shoulders", 60, 30, undefined, { ad: "Men's back wax", covers: ["m-neck", "m-shoulders"] }),
          i("m-chest", "Chest and stomach", 75, 30, "From torso to hips.", { ad: "Men's chest and stomach wax" }),
          i("m-shoulders", "Neck and shoulders", 48, 15, "From hairline to below the shoulders.", { covers: ["m-back", "m-neck"] }),
          i("m-neck", "Neck", 32, 15, "From hairline to shoulders.", { covers: ["m-back", "m-shoulders"] }),
          i("m-cheeks", "Buttock cheeks", 80, 15, "Cheeks only."),
        ] },
        { name: "Arms and legs", items: [
          i("m-legs", "Full legs and toes", 85, 30, "From hips to toes.", { covers: ["m-half"] }),
          i("m-half", "Half legs", 53, 15, "Knees to toes, or hips to knees.", { covers: ["m-legs"] }),
          i("m-arms", "Full arms and hands", 65, 30, "From shoulders to fingertips.", { covers: ["m-forearms", "m-upperarms"] }),
          i("m-forearms", "Forearms and hands", 53, 15, "From hands to elbows.", { covers: ["m-arms"] }),
          i("m-upperarms", "Upper arms", 45, 15, "From elbows to shoulders.", { covers: ["m-arms"] }),
          i("m-underarms", "Under arms", 37, 15),
        ] },
        { name: "Face", items: [
          i("m-brow", "Eyebrow shape", 37, 15, "A tidy up that keeps your shape."),
          i("m-ears", "Ears", 28, 15),
          i("m-nose", "Nose", 28, 15, "Inside the nostrils."),
        ] },
      ],
      sets: [
        { id: "s-mbackchest", name: "Back and chest", price: 118, min: 60, parts: [["m-back"], ["m-chest"]] },
        { id: "s-mnoseears", name: "Nose and ears", price: 39, min: 15, parts: [["m-nose"], ["m-ears"]] },
        { id: "s-mearsbrow", name: "Ears and eyebrow shape", price: 54, min: 30, parts: [["m-ears"], ["m-brow"]] },
        { id: "s-mbody", name: "Full body", price: 274, min: 150, parts: [["m-chest"], ["m-back"], ["m-legs"], ["m-arms"], ["m-underarms"]] },
      ],
    },
  ],
  hero: { img: room("newphoto1"), alt: "Bonita Brazilian reception: orange velvet chairs and a monstera in front of a plaster wall with the studio's name" },
  // Fotos de banco (Unsplash e Pexels, uso livre), até o estúdio mandar as próprias.
  services: {
    title: "Smooth for up to three weeks",
    text: "One small area or head to toe. Choose where to start, then add anything else you'd like done on the same day.",
    lead: { img: "/store/salon-brow.webp", alt: "Woman facing the camera, measuring her eyebrow with an orange brow ruler and holding a round mirror", w: 1200, h: 1798 },
    photos: [
      { label: "Legs", tab: "women:1", img: stock("1655812981900-9eea780ba993"), alt: "Smooth legs resting over the arm of a green velvet sofa", w: 1400, h: 933 },
      { label: "Arms", tab: "women:2", img: stock("1791232776234-083dddacf26a"), alt: "Smiling woman in a white halter top with bare arms", w: 1400, h: 2098 },
      { label: "Face and brows", tab: "women:3", img: stock("1581182800629-7d90925ad072"), alt: "Woman with her eyes closed and sunlight on her face", w: 1400, h: 933 },
      { label: "Spray tan", tab: "tan", img: stock("1685979979782-759cbdd528ee"), alt: "Tanned legs beside a blue swimming pool", w: 1400, h: 933 },
      { label: "Men", tab: "men:0", img: "https://images.pexels.com/photos/4599423/pexels-photo-4599423.jpeg?auto=compress&cs=tinysrgb&w=1400", alt: "Man relaxing with his eyes closed on a treatment bed, a cream towel over him", w: 1400, h: 933 },
    ],
  },
  rooms: {
    title: "One room, one client, door locked",
    text: "Your wax happens in a private room with a trained therapist. Hot wax for the sensitive areas, strip wax for the large ones.",
    photos: [
      { img: room("newphoto3"), alt: "Doorway to a waxing room framed by trailing plants", w: 1855, h: 2660 },
      { img: room("newphoto2"), alt: "Waxing room with a white treatment bed, mirror and wax pots", w: 2738, h: 1818 },
      { img: room("newphoto4"), alt: "View into a bright waxing room past green leaves", w: 1855, h: 2660 },
    ],
  },
  tan: {
    title: "Spray tan in Ipanema or Copacabana",
    text: "That's what the two tanning booths at Newmarket are called. A full body Black Magic tan develops in one to six hours and lasts seven to ten days.",
    studio: "newmarket",
    packs: [{ count: 1, price: 42 }, { count: 4, price: 120 }, { count: 10, price: 290 }, { count: 26, price: 676 }, { count: 52, price: 1196 }],
    photos: [
      { img: room("inside4"), alt: "Black and gold tanning booths with the names Ipanema and Copacabana above the doors" },
      { img: room("inside2"), alt: "Tall gold-framed mirror and a leopard print chair in the tanning area" },
    ],
    tips: ["Wax or shave 24 hours before.", "Exfoliate on the day, with nothing oily.", "Arrive with bare skin: no make-up, deodorant or lotion.", "Bring loose, dark clothes to wear home."],
  },
  first: {
    title: "Your first wax", img: room("newphoto5"), alt: "Waxing room with a treatment bed, a rolled towel and wax pots on the counter",
    before: ["Let the hair grow to 4 to 7 mm. That's about two weeks after shaving.", "Come freshly showered, with dry skin and no lotion.", "Skip coffee for a few hours before. It can make you more sensitive."],
    after: ["Showers are fine, without soap or gel on the area.", "No swimming, exercise, spa or sauna.", "No tight clothes, sun or perfumed creams.", "No sex after a Brazilian.", "No aluminium deodorant after an under arm wax."],
  },
  people: {
    title: "Juliane, from São Paulo to Auckland",
    text: "Juliane founded Bonita Brazilian and has more than 15 years of experience. Away from the studio she hikes New Zealand and trains in powerlifting.",
    img: `${W}staff/Zion.jpg`, alt: "Juliane smiling with Zion, a white Japanese Spitz, in her arms",
    pet: { name: "Zion", text: "The Japanese Spitz in the photo is the studio's mascot. Some days Zion runs the front desk." },
  },
  rules: [
    { title: "Plans changed?", text: "Tell the studio at least 24 hours before, during opening hours. After that there's a 50% fee for each service." },
    { title: "Running late?", text: "There are 5 minutes of grace. Later than that, your visit may be shortened or moved." },
    { title: "Under 18?", text: "A parent or legal guardian needs to come with you and give consent." },
  ],
};
export const BONITA_FAQ = [
  { q: "What does a Brazilian involve?", a: "All the hair comes off, front and back, with hot wax. For G-string and Brazilian waxes you take off your underwear, in a private room with the door locked." },
  { q: "Will it hurt?", a: "Some, and it depends on you. Less caffeine that day helps, and some people take a painkiller 30 to 45 minutes before." },
  { q: "I have my period. Can I come?", a: "Yes, with a tampon. Skin is often more sensitive around then, so talk to your therapist." },
  { q: "I'm pregnant. Is it OK?", a: "The studio says waxing in pregnancy is common and considered safe. You may be more sensitive, so tell the team and they'll take extra care. Eyebrow and eyelash tints aren't recommended without your doctor's consent." },
  { q: "How long does it last?", a: "Usually up to three weeks. Most people are ready for the next wax in four to six weeks." },
];

/* ---- contas da visita ---- */

export type Picked = { lines: { name: string; price: number; min: number }[]; total: number; full: number; min: number };

/** Junta os itens escolhidos nos combinados que deixam a visita mais barata. */
export function priceVisit(items: SalonItem[], sets: SalonSet[]): Picked {
  const full = items.reduce((n, x) => n + x.price, 0);
  let best: Picked = { lines: items.map(({ name, price, min }) => ({ name, price, min })), total: full, full, min: items.reduce((n, x) => n + x.min, 0) };
  const walk = (left: SalonItem[], from: number, used: SalonSet[]) => {
    const total = used.reduce((n, s) => n + s.price, 0) + left.reduce((n, x) => n + x.price, 0);
    if (total < best.total) best = { lines: [...used, ...left].map(({ name, price, min }) => ({ name, price, min })), total, full, min: [...used, ...left].reduce((n, x) => n + x.min, 0) };
    for (let k = from; k < sets.length; k++) {
      const parts = sets[k].parts.map((alt) => left.find((x) => alt.includes(x.id)));
      if (parts.every(Boolean)) walk(left.filter((x) => !parts.includes(x)), k + 1, [...used, sets[k]]);
    }
  };
  walk(items, 0, []);
  return best;
}

const DAY = 86_400_000;
const key = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Dia (meia-noite em UTC) e minutos agora na Nova Zelândia, seja qual for o relógio de quem abre a página. */
export function nzClock(at = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-NZ", { timeZone: "Pacific/Auckland", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(at).map((x) => [x.type, Number(x.value)]));
  return { today: Date.UTC(p.year, p.month - 1, p.day), min: p.hour * 60 + p.minute };
}
export const today = (at?: Date) => key(nzClock(at).today);
export const addDays = (day: string, n: number) => key(Date.parse(day) + n * DAY);
export const dayName = (day: string, weekday: "short" | "long" = "short") => new Date(day).toLocaleDateString("en-NZ", { timeZone: "UTC", weekday });
export const dayDate = (day: string) => new Date(day).toLocaleDateString("en-NZ", { timeZone: "UTC", day: "numeric", month: "short" });
export const hour = (m: number) => `${Math.floor(m / 60) % 12 || 12}${m % 60 ? `:${String(m % 60).padStart(2, "0")}` : ""}${m < 720 ? "am" : "pm"}`;
export const howLong = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`);

const shift = (s: Pick<Salon, "open" | "closed">, day: string) => (s.closed.includes(day) ? undefined : s.open[new Date(day).getUTCDay()]);

/** Os próximos dias abertos, a partir de `from`, com os horários em que uma visita de `min` minutos cabe (1 h de antecedência). */
export function visitDays(s: Pick<Salon, "open" | "closed">, from: string, min: number, count = 12, at = new Date()) {
  const now = nzClock(at), first = key(now.today) > from ? key(now.today) : from;
  const out: { day: string; times: number[] }[] = [];
  for (let n = 0; n < 40 && out.length < count; n++) {
    const day = addDays(first, n), open = shift(s, day);
    if (!open) continue;
    const times: number[] = [];
    for (let t = open[0]; t + min <= open[1]; t += 30) if (day !== key(now.today) || t >= now.min + 60) times.push(t);
    if (times.length) out.push({ day, times });
  }
  return out;
}

export function openText(s: Pick<Salon, "open" | "closed">, at = new Date()) {
  const { today: t, min } = nzClock(at), day = key(t), open = shift(s, day);
  if (open && min >= open[0] && min < open[1]) return { open: true, text: `Open now, until ${hour(open[1])}` };
  for (let n = 0; n < 14; n++) {
    const d = addDays(day, n), o = shift(s, d);
    if (o && (n > 0 || min < o[0])) return { open: false, text: `Opens ${n === 0 ? "today" : n === 1 ? "tomorrow" : `${dayName(d, "long")} ${dayDate(d)}`} at ${hour(o[0])}` };
  }
  return null;
}
