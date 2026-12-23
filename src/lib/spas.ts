// Spas e clínicas de estética com muitos tratamentos (tema "dunes"): rituais em destaque, visita montada pelo cliente e pacotes.
// O preço de um tratamento segue o anúncio da loja com o mesmo nome (campo `ad`), se houver: o dono muda no Kiosk e a página acompanha.
import { howLong, type Opening } from "./visitTimes";

/** Uma forma de fazer o tratamento: duração, ou uma condição ("First time"). min vazio = o salão confirma o tempo. */
export type SpaOption = { price: number; min?: number; label?: string };
export type SpaItem = { id: string; name: string; text?: string; options: SpaOption[]; ad?: string };
export type SpaMenu = { id: string; label: string; note?: string; groups: { name: string; items: SpaItem[] }[] };
export type SpaPhoto = { img: string; alt: string; w: number; h: number };
export type Spa = Opening & {
  hours: { days: string; times: string }[];
  address: string; map: string; phone: string; tel: string; email: string; book: string;
  scenes: Record<"hero" | "rituals" | "plan" | "moments" | "people" | "visit", { img: string; sm?: string }>;
  hero: SpaPhoto;
  rituals: { title: string; text: string; items: { item: string; text: string; steps: string[]; photo: SpaPhoto }[] };
  needs: { label: string; picks: string[] }[]; // atalhos: o que a pessoa quer resolver, com os tratamentos que o salão indica para isso
  menus: SpaMenu[];
  moments: { title: string; text: string; items: { title: string; text: string; packs: string[]; photo: SpaPhoto }[] };
  people: { title: string; text: string[]; photo?: SpaPhoto; route: { place: string; text: string }[] };
  rules: { title: string; text: string }[];
  credit: string;
};

const pic = (id: string, w: number, h: number, alt: string): SpaPhoto => ({ img: `https://images.unsplash.com/photo-${id}?auto=format&fit=max&w=1400&q=80`, w, h, alt });
const scene = (id: string, w = 2000) => `https://images.unsplash.com/photo-${id}?auto=format&fit=max&w=${w}&q=70`;
/** Tratamento com duração: [minutos, preço]. */
const t = (id: string, name: string, times: [number, number][], text?: string, ad?: string): SpaItem => ({ id, name, text, ad, options: times.map(([min, price]) => ({ min, price })) });
/** Tratamento sem duração no site do salão. */
const f = (id: string, name: string, price: number, text?: string, ad?: string): SpaItem => ({ id, name, text, ad, options: [{ price }] });

const MASSAGE: [number, number][] = [[60, 125], [90, 195]];

/** Brazilian Beauty Therapy, Mount Eden. Tratamentos, preços, horários e regras do site do salão, conferidos em 23/dez/2026. */
export const BEAUTY_THERAPY: Spa = {
  open: { 1: [600, 1080], 2: [600, 1080], 3: [600, 1080], 4: [600, 1200], 5: [600, 1140], 6: [540, 1020] },
  hours: [{ days: "Monday to Wednesday", times: "10am to 6pm" }, { days: "Thursday", times: "10am to 8pm" }, { days: "Friday", times: "10am to 7pm" }, { days: "Saturday", times: "9am to 5pm" }, { days: "Sunday", times: "Closed" }],
  closed: ["2026-12-25", "2026-12-26", "2027-01-01", "2027-01-02", "2027-01-04", "2027-01-05"], // o site avisa: fecha em 1º de janeiro e reabre no dia 6
  address: "879 Mount Eden Road, Mount Eden, Auckland",
  map: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Brazilian Beauty Therapy, 879 Mount Eden Road, Auckland")}`,
  phone: "09 638 5353", tel: "+6496385353", email: "brazilianbeautytherapy@gmail.com", book: "https://apps.baxus.com/bookings/brazilianbeautytherapy",
  // Lençóis Maranhenses, no Maranhão: dunas brancas com lagoas de água doce.
  scenes: {
    hero: { img: scene("1650623598032-4fddce25b34f"), sm: scene("1672271688662-3a03bbb75ec9", 1100) },
    rituals: { img: scene("1602587557627-1281a7b5a9a2") },
    plan: { img: scene("1766488735864-44c313801587") },
    moments: { img: scene("1591870510323-e20965f14d69") },
    people: { img: scene("1672271688662-3a03bbb75ec9") },
    visit: { img: scene("1701221258513-7f4c7092b6a0") },
  },
  hero: pic("1544161515-4ab6ce6db874", 1400, 933, "Therapist pouring warm oil into her hand beside a client resting on a massage table"),
  rituals: {
    title: "Six rituals to start with",
    text: "Pick one to see what happens, step by step.",
    items: [
      { item: "bossa", text: "The classic facial of the house, for a deep clean.", steps: ["Deep-pore cleanse", "Exfoliation", "Steam and extractions", "Face and neck massage", "Soothing mask"], photo: pic("1570172619644-dfd03ed5d881", 1400, 933, "Woman in a white headband smiling while a clay mask is brushed on her face") },
      { item: "samba", text: "A facial that ends ready for the sun.", steps: ["Two-stage cleanse", "Exfoliation", "Neck and décolletage massage", "Nutrient mask", "SPF 50+ to finish"], photo: pic("1706795033728-9232ef548a16", 1400, 2008, "Woman lying under a white blanket during a face massage") },
      { item: "honey", text: "A full body scrub with honey and sugar.", steps: ["Honey and sugar scrub, head to toe", "Brazilian oils", "15-minute massage"], photo: pic("1771405317876-616a62efd97e", 1400, 2100, "Golden honey running from a dipper into a bowl") },
      { item: "coffee", text: "Sea salt and coffee, for soft skin all over.", steps: ["Full body exfoliation with sea salt and coffee", "Hydration for the whole body"], photo: pic("1712913938830-45cec8341f2a", 1400, 933, "Hand holding a jar of coffee scrub with a wooden spoon and coffee beans around it") },
      { item: "amazon", text: "Kneading and stretching for tired muscles.", steps: ["Kneading", "Deep pressure", "Stretching"], photo: pic("1745327883508-b6cd32e5dde5", 1400, 2100, "Hands massaging a shoulder in warm light") },
      { item: "candle", text: "The wax of the candle melts into a warm body lotion.", steps: ["The candle melts", "The wax becomes a warm lotion", "Full body massage with it"], photo: pic("1598901986949-f593ff2a31a6", 1400, 933, "Face massage in a dark room with candlelight behind") },
    ],
  },
  needs: [
    { label: "Dry skin", picks: ["hydration"] },
    { label: "Breakouts", picks: ["clinical"] },
    { label: "Fine lines", picks: ["antiage"] },
    { label: "Tight muscles", picks: ["deep"] },
    { label: "Tired feet", picks: ["footmassage"] },
    { label: "First Brazilian wax", picks: ["brazilian"] },
    { label: "A baby on the way", picks: ["momfacial", "mommassage"] },
    { label: "Only 30 minutes", picks: ["quickfix"] },
  ],
  menus: [
    { id: "face", label: "Face", note: "Teen treatments are for ages 12 to 16, with an adult present.", groups: [
      { name: "Classic facials", items: [
        t("bossa", "Bossa Nova Facial", [[60, 130]], "Deep-pore cleanse, steam, extractions, face and neck massage, mask.", "Bossa Nova Facial"),
        t("samba", "Samba Rio Facial", [[60, 150], [90, 190]], "Two-stage cleanse, massage, nutrient mask, SPF 50+ to finish.", "Samba Rio Facial"),
        t("rio", "Rio Signature Facial", [[75, 175]], "With neck, shoulder and scalp massage, and hand exfoliation.", "Rio Signature Facial"),
        t("brasilfacial", "Brazilian Signature Facial", [[60, 130]], "Starts with a back cleanse, masks and massage, then the face."),
        t("hydration", "Hydration Therapy", [[60, 130]], "For dry or dehydrated skin. Scalp and face massage, hydrating mask.", "Hydration Therapy Facial"),
        t("clinical", "Clinical Facial", [[60, 180]], "For oily or congested skin. Extractions, high frequency, detox mask."),
        t("antiage", "5D Anti-Aging Facial", [[75, 150]], "With a French line made for expression lines."),
        t("c20", "Aspect C 20 Facial", [[60, 160]], "Vitamin C serum and mask."),
        t("quickfix", "Quick Fix Mini Facial", [[30, 80]], "Herbal facial, no extractions."),
      ] },
      { name: "Advanced facials", items: [
        t("diamond", "Micro-Diamond Facial", [[30, 80], [60, 155]], "Diamond-tip microdermabrasion. Extractions only in the 60 minutes.", "Micro-Diamond Facial"),
        t("oxygen", "Oxygen Facial", [[30, 80], [60, 155]]),
        t("jungle", "Aspect Jungle Brew Facial", [[30, 90], [60, 150]], "For skin that breaks out."),
        t("led", "Ultimate Brazilian LED Facial", [[60, 170]], "Muscle stimulation and red LED light."),
        t("tripollar", "Tripollar radio frequency", [[60, 180]], "For skin that has lost firmness."),
        t("peel", "Skin30 Hydrate Peel", [[30, 130]], "Peel with a retinol activator."),
        f("eye", "Eye Opener", 30, "Eye serum for puffiness."),
        t("consult", "Facial consultation", [[15, 30]], "Free with a facial."),
      ] },
      { name: "Teens", items: [
        t("teen", "Teen Facial", [[60, 90]], "A gentle cleanse, and how to look after your skin at home."),
        t("teenacne", "Teen Acne Facial", [[60, 90]], "With blue LED light."),
      ] },
    ] },
    { id: "body", label: "Body", groups: [
      { name: "Scrubs and wraps", items: [
        t("honey", "Honey Body Glow", [[60, 130]], "Honey and sugar scrub, Brazilian oils, 15-minute massage.", "Honey Body Glow"),
        t("coffee", "Brazilian Sea Salt Coffee Scrub", [[40, 80], [60, 130]], "Full body exfoliation and hydration.", "Brazilian Sea Salt Coffee Scrub"),
        t("seaweed", "Detox Seaweed Wrap", [[60, 160], [90, 220]], "Not for anyone sensitive to sulphur, shellfish or iodine."),
        t("backfacial", "Back Facial", [[30, 60], [60, 130]], "A deep clean for the back."),
      ] },
      { name: "Machine treatments", items: [
        t("sculpta", "SculptaDerm skin tightening", [[30, 65], [60, 125], [90, 190]], "Radio frequency. Starts with a consultation, taken off the price of your first treatment."),
        t("cavitation", "Ultrasound cavitation", [[30, 150], [60, 300]], "Not in pregnancy, or with a pacemaker, heart or vascular disease."),
      ] },
      { name: "Spray tan", items: [
        f("tan", "Spray tan", 75, undefined, "Spray tan"), f("tan2", "Double coat spray tan", 130), f("tan5", "5 spray tans", 375), f("tan10", "10 spray tans", 720),
      ] },
      { name: "Teeth whitening", items: [t("teeth", "Laser teeth whitening", [[15, 150], [30, 300], [60, 600]], "Gel and laser. The salon says it can take 3 to 5 sessions.")] },
    ] },
    { id: "massage", label: "Massage", groups: [
      { name: "Full body", items: [
        t("signature", "Brazilian Beauty Signature Massage", MASSAGE, "Brazilian, Swedish and remedial techniques together.", "Brazilian Beauty Signature Massage"),
        t("amazon", "Amazonian Massage", MASSAGE, "Kneading, deep pressure and stretching.", "Amazonian Massage"),
        t("candle", "Candle Massage", MASSAGE, "Candle wax that melts into a warm body lotion.", "Candle Massage"),
        t("tropical", "Tropical Massage", MASSAGE, "With aromatherapy."),
        t("relax", "Relaxation Massage", MASSAGE, "Gentle, with essential oils."),
        t("deep", "Deep Tissue Massage", [[30, 90], [60, 140], [90, 210]], "Firm work on tight muscles.", "Deep Tissue Massage"),
        t("stone", "Warm Stone Massage", [[30, 80], [60, 145], [90, 215]], "Massage with heated smooth stones.", "Warm Stone Massage"),
      ] },
      { name: "Feet and extras", items: [
        t("reflex", "Reflexology", [[60, 125]], "After a herbal foot bath."),
        t("footmassage", "Foot Massage", [[30, 80]], "Herbal salt bath, then massage."),
        t("minifacial", "Add a mini facial", [[30, 65]], "Together with a massage."),
      ] },
    ] },
    { id: "wax", label: "Waxing", note: "The salon confirms how long your waxing takes.", groups: [
      { name: "Bikini", items: [
        { id: "brazilian", name: "Full Brazilian", text: "Keeping it regular costs less.", ad: "Full Brazilian wax", options: [{ price: 85, label: "First time" }, { price: 65, label: "Last one 3 to 5 weeks ago" }, { price: 75, label: "6 to 7 weeks ago" }, { price: 85, label: "8 to 12 weeks ago" }] },
        f("bikini", "Bikini line", 40), f("extbikini", "Extended bikini", 85),
        t("bikinifacial", "Bikini Facial", [[30, 80]], "Exfoliation for ingrown hairs."),
      ] },
      { name: "Face", items: [f("brow", "Eyebrow Design", 26, "Shaped with wax and tweezers.", "Eyebrow Design"), f("lip", "Lip", 20), f("forehead", "Forehead", 30), f("nose", "Nose", 29), f("sideburns", "Sideburns", 35), f("fullface", "Full face", 65, "Eyebrows not included.")] },
      { name: "Body", items: [f("underarm", "Underarms", 35), f("halfarms", "Half arms", 45), f("fullarms", "Full arms", 55), f("fulllegs", "Full legs", 85, undefined, "Full leg wax"), f("upperlegs", "Upper legs", 60), f("lowerlegs", "Lower legs", 50), f("innerthigh", "Inner thighs", 35), f("stomach", "Stomach", 45), f("back", "Back", 50), f("lowback", "Lower back", 35), f("buttocks", "Buttocks", 55)] },
      { name: "For men", items: [f("m-brow", "Eyebrows", 35), f("m-nose", "Nose or ears", 29), f("m-back", "Back", 65), f("m-lowback", "Lower back", 35), f("m-shoulders", "Shoulders", 38), f("m-chest", "Chest", 55), f("m-abdomen", "Abdomen", 55), f("m-underarm", "Underarms", 39.99), f("m-halfarms", "Half arms", 55), f("m-fullarms", "Full arms", 75), f("m-fulllegs", "Full legs", 105), f("m-upperlegs", "Upper legs", 60), f("m-lowerlegs", "Lower legs", 50)] },
    ] },
    { id: "hands", label: "Nails and brows", groups: [
      { name: "Hands", items: [f("mini", "Mini Manicure", 35, "Clean, shape, buff and base coat."), f("express", "Express Manicure", 40, "With cuticles and polish, no massage."), f("deluxe", "Deluxe Manicure", 75, "With hand and arm massage and polish.", "Deluxe Manicure"), f("shellac", "Shellac Express Manicure", 50)] },
      { name: "Feet", items: [f("pedi", "Express Pedicure", 45, "Shape, cuticles and polish, no massage."), f("deluxepedi", "Deluxe Pedicure", 75), f("shellacpedi", "Shellac Express Pedicure", 60)] },
      { name: "Add to your nails", items: [f("french", "Shellac French", 75), f("paraffin", "Paraffin wax", 30), f("callus", "Callus foot peel", 35), f("removal", "Shellac removal", 20)] },
      { name: "Lashes and brows", items: [f("lashtint", "Eyelash tint", 29, "Vegetable dye."), f("browtint", "Eyebrow tint", 25)] },
    ] },
    { id: "moments", label: "Baby and wedding", note: "For pregnancy treatments you need to be past the first trimester and in good health. The salon may ask for your doctor's consent.", groups: [
      { name: "Pregnancy", items: [
        t("momfacial", "Mom To Be Facial", [[60, 150]], "Gentle, with a light massage."),
        t("mommassage", "Mom To Be Massage", [[60, 125], [90, 205]], "Adapted to each stage, with unscented oils.", "Mom To Be Massage"),
        t("mompolish", "Ultimate Mom Body Polish", [[60, 160]], "Fine exfoliation, oils, and massage from neck to feet."),
        t("happyfeet", "Happy Feet", [[30, 80]], "Foot soak, exfoliation and lower leg massage."),
        { id: "beforedue", name: "Before Due Date", text: "Mom To Be Facial, Mom To Be Massage and Brazilian wax.", options: [{ min: 180, price: 330, label: "2 to 3 hours" }] },
        { id: "afterbaby", name: "After the Arrival", text: "Chocolate Body Glow, Rio Signature Facial and Brazilian wax.", options: [{ min: 180, price: 340, label: "2 to 3 hours" }] },
      ] },
      { name: "Wedding", items: [
        t("weddingprep", "Wedding Prep", [[210, 480]], "5D Anti-Aging Facial, Chocolate Body Glow and Relaxation Massage."),
        t("picture", "Picture Perfect", [[210, 480]], "Moon Shower, Brazilian Rain Forest, Eyebrow Design and Tropical Massage."),
        t("groom", "Let's Not Forget the Groom", [[120, 260]], "Fitness Facial and Amazonian Massage."),
      ] },
      { name: "Men", items: [
        t("fitness", "Fitness Facial", [[60, 130]], "Enzyme mask, antioxidants, neck and shoulder massage."),
        t("executive", "Executive Signature Facial", [[90, 180]], "Steam, extractions, brow shape and scalp massage."),
      ] },
    ] },
  ],
  moments: {
    title: "For the days that matter",
    text: "Packages put together by the salon, done in one visit.",
    items: [
      { title: "A baby on the way", text: "Prenatal massage and gentle facials, once you're past the first trimester.", packs: ["beforedue", "afterbaby"], photo: pic("1651663303138-4dc283e15992", 1400, 1960, "Pregnant woman by a bright window, looking down at her belly") },
      { title: "Before the wedding", text: "Facial, body glow and massage, in three and a half hours.", packs: ["weddingprep", "picture"], photo: pic("1761499101540-81633c7d5e76", 1400, 2100, "Bride seen from behind in a white satin robe with the word Noiva, beside a wedding dress") },
      { title: "The groom, too", text: "Two hours: a facial, then a massage. Men can book any day, not only for weddings.", packs: ["groom", "executive"], photo: pic("1650044252595-cacd425982ff", 1400, 933, "Man lying on a massage table during a back massage") },
    ],
  },
  people: {
    title: "Nilza taught this in Belo Horizonte",
    text: ["Before New Zealand, Nilza ran a beauty therapy clinic school in Brazil. In Auckland, day spas hired Nilza to teach their teams the bikini waxing of Rio de Janeiro.", "Then came a salon of Nilza's own, and more than 20 years of creating treatments."],
    photo: { img: "https://brazilianbeautytherapy.co.nz/wp-content/uploads/2019/12/bbt-nilza-001.jpg", w: 659, h: 1080, alt: "Nilza, of Brazilian Beauty Therapy, smiling in a dark blazer" },
    route: [{ place: "Belo Horizonte", text: "Running a beauty clinic school" }, { place: "USA", text: "A few years in a beauty salon" }, { place: "Auckland, 2003", text: "Training day spa teams, then eight years with a salon" }, { place: "Australia", text: "One year in a spa" }, { place: "Mount Eden", text: "Back for good" }],
  },
  rules: [
    { title: "Arrive 15 minutes early", text: "If you're late, your treatment may be shorter." },
    { title: "Plans changed?", text: "Tell the salon 24 hours before." },
    { title: "Paying", text: "Cash, Visa or Mastercard." },
    { title: "A quiet place", text: "No children, babies or pets in the salon, please." },
  ],
  credit: "Landscapes: the dunes and lagoons of Lençóis Maranhenses, Brazil. Photos from Unsplash.",
};
export const BEAUTY_THERAPY_FAQ = [
  { q: "I don't know which facial to choose", a: "Book the 15-minute consultation. It's free when you go on to have a facial." },
  { q: "Can I come while I'm pregnant?", a: "Yes, after the first trimester and in good health. Tell the salon when you book. They may ask for your doctor's consent or a signed form." },
  { q: "Can my teenager have a facial?", a: "Yes, from 12 to 16 there are two facials made for them. An adult needs to be there." },
  { q: "Do men book here?", a: "Yes. There are facials, massages and a waxing list for men." },
  { q: "Do you sell gift vouchers?", a: "Yes. Ask in the chat. Vouchers can't be refunded or replaced if they're lost." },
];

export const spaItems = (s: Pick<Spa, "menus">) => s.menus.flatMap((m) => m.groups.flatMap((g) => g.items));
/** O preço do anúncio com o mesmo nome entra na primeira opção do tratamento. */
export function withAdPrices(s: Spa, ads: { title: string; priceCents: number }[]): Spa {
  const cents = new Map(ads.filter((a) => a.priceCents > 0).map((a) => [a.title, a.priceCents]));
  return { ...s, menus: s.menus.map((m) => ({ ...m, groups: m.groups.map((g) => ({ ...g, items: g.items.map((x) => (x.ad && cents.has(x.ad) ? { ...x, options: x.options.map((o, i) => (i === 0 ? { ...o, price: cents.get(x.ad!)! / 100 } : o)) } : x)) })) })) };
}
export const dollars = (n: number) => `$${n.toLocaleString("en-NZ", Number.isInteger(n) ? {} : { minimumFractionDigits: 2 })}`;
export const optionName = (o: SpaOption) => o.label ?? (o.min ? (o.min < 120 ? `${o.min} min` : howLong(o.min)) : "");

/** Grupos para a página de preços compartilhada. */
export const spaPrices = (s: Pick<Spa, "menus">) => s.menus.flatMap((m) => m.groups.map((g) => ({
  title: g.name === "Full body" ? "Massage" : g.name === "Bikini" ? "Bikini waxing" : g.name === "Face" ? "Face waxing" : g.name === "Body" ? "Body waxing" : g.name === "For men" ? "Waxing for men" : g.name,
  items: g.items.flatMap((x) => x.options.map((o) => ({ name: x.options.length > 1 ? `${x.name}, ${optionName(o).toLowerCase()}` : x.name, text: x.options.length > 1 ? undefined : [optionName(o), x.text].filter(Boolean).join(". ") || undefined, price: dollars(o.price) }))),
})));
