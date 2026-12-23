// Spas e clínicas de estética com muitos tratamentos (tema "orchid"): carrossel, uma página por área de serviço, produtos e visita montada pelo cliente.
// O preço de um tratamento segue o anúncio da loja com o mesmo nome (campo `ad`), se houver: o dono muda no Kiosk e a página acompanha.
import { howLong, type Opening } from "./visitTimes";

/** Uma forma de fazer o tratamento: duração, ou uma condição ("First time"). min vazio = o salão confirma o tempo. */
export type SpaOption = { price: number; min?: number; label?: string };
/** text = uma linha para a lista; about = a descrição da página da área. */
export type SpaItem = { id: string; name: string; text?: string; about?: string; options: SpaOption[]; ad?: string; product?: boolean };
export type SpaProduct = SpaItem & { brand: string; img: string; good: string[]; about: string };
export type SpaPhoto = { img: string; alt: string; w: number; h: number };
/** Uma área de serviço: vira um item do menu e uma página (?page=id). */
export type SpaMenu = {
  id: string; label: string; title: string; intro: string; taste: string; photo: SpaPhoto; bg: string; note?: string;
  noteAt?: string; // grupo a que o aviso pertence, na página da área
  also?: { title: string; picks: string[] }; // tratamentos de outras áreas que combinam com esta
  guide?: { title: string; steps: { when: string; text: string }[] };
  groups: { name: string; items: SpaItem[] }[];
};
export type Spa = Opening & {
  hours: { days: string; times: string }[];
  address: string; map: string; phone: string; tel: string; email: string; book: string;
  scenes: Record<"concept" | "areas" | "rituals" | "products" | "people" | "visit" | "book", string>;
  slides: { title: string; text: string; tab: string; page: string; button: string; photo: SpaPhoto; bg: string; flip?: boolean }[];
  concept: { title: string; text: string; steps: { title: string; text: string }[]; photo: SpaPhoto };
  rituals: { title: string; text: string; items: { item: string; text: string; steps: string[]; photo: SpaPhoto }[] };
  needs: { label: string; picks: string[] }[]; // atalhos: o que a pessoa quer resolver, com os tratamentos que o salão indica para isso
  menus: SpaMenu[];
  shop: { title: string; text: string; items: SpaProduct[]; best: string[] };
  people: { title: string; text: string[]; photo?: SpaPhoto; route: { place: string; text: string }[] };
  rules: { title: string; text: string }[];
  credit: string;
};

const pic = (id: string, w: number, h: number, alt: string): SpaPhoto => ({ img: `https://images.unsplash.com/photo-${id}?auto=format&fit=max&w=1400&q=80`, w, h, alt });
const scene = (id: string, w = 2000) => `https://images.unsplash.com/photo-${id}?auto=format&fit=max&w=${w}&q=70`;
/** Tratamento com duração: [minutos, preço]. */
const t = (id: string, name: string, times: [number, number][], text?: string, ad?: string): SpaItem => ({ id, name, text, about: ABOUT[id], ad, options: times.map(([min, price]) => ({ min, price })) });
/** Tratamento sem duração no site do salão. */
const f = (id: string, name: string, price: number, text?: string, ad?: string): SpaItem => ({ id, name, text, ad, options: [{ price }] });

const SITE = "https://brazilianbeautytherapy.co.nz/wp-content/uploads/";
const PH = {
  face: pic("1706795033728-9232ef548a16", 1400, 2008, "Woman lying under a white blanket during a face massage"),
  mask: pic("1570172619644-dfd03ed5d881", 1400, 933, "Woman in a white headband smiling while a clay mask is brushed on her face"),
  oil: pic("1544161515-4ab6ce6db874", 1400, 933, "Therapist pouring warm oil into her hand beside a client resting on a massage table"),
  coffee: pic("1712913938830-45cec8341f2a", 1400, 933, "Hand holding a jar of coffee scrub with a wooden spoon and coffee beans around it"),
  bride: pic("1761499101540-81633c7d5e76", 1400, 2100, "Bride seen from behind in a white satin robe with the word Noiva, beside a wedding dress"),
  mom: pic("1651663303138-4dc283e15992", 1400, 1960, "Pregnant woman by a bright window, looking down at her belly"),
  men: pic("1650044252595-cacd425982ff", 1400, 933, "Man lying on a massage table during a back massage"),
  nails: pic("1610992015762-45dca7fa3a85", 1400, 2230, "Hand with light pink nails resting on a soft white surface"),
  legs: pic("1523007404168-10d7bf50b5ad", 1400, 933, "Legs crossed over a white hammock by the sea"),
};

/** Descrições das páginas de cada área, resumidas do site do salão. */
const ABOUT: Record<string, string> = {
  bossa: "The most popular facial of the house, and a good first one. Deep-pore cleanse, exfoliation, steam and extractions, then a face and neck massage and a soothing mask.",
  samba: "A two-stage cleanse and exfoliation, then a neck and décolletage massage with essential oils under steam. A nutrient-rich mask follows, and SPF 50+ gets you ready for the sun.",
  rio: "Works on the eye and lip area, with neck, shoulder and scalp massage. Your hands are exfoliated and hydrated too.",
  brasilfacial: "Back first: cleanse, exfoliation, two masks and a relaxing massage. Then you turn over and the facial begins.",
  hydration: "Skin analysis, double cleanse and a light exfoliation. Then a scalp and face massage, a hydrating mask made for your skin, and eye cream.",
  clinical: "Papaya and glycolic masks, extractions and high frequency, then a massage with cold globes and a detox mask. For oily, congested or hormonal skin.",
  antiage: "For expression lines, with a product line developed in France. \"Not convinced yet? Try it\", says the salon.",
  c20: "Pure vitamin C for skin that has seen a lot of sun. Nourishing and full of antioxidants.",
  quickfix: "A herbal facial for a busy week. No extractions, so you can go straight back to your day.",
  diamond: "A diamond tip exfoliates and vacuums away dead skin. The 60-minute one includes extractions.",
  oxygen: "Concentrated oxygen on the skin. It can also be added to other facials: ask the salon.",
  jungle: "Inspired by the Amazon, for skin that breaks out or is very oily. Goes well with the Jungle Brew serum at home.",
  led: "Nilza's favourite. Gentle electrical stimulation works the muscles of the face, then red LED light. Like a workout, lying down.",
  tripollar: "Controlled heat from radio frequency, for skin on the face, neck and jaw that has lost firmness.",
  peel: "A concentrated retinol activator with peptides and antioxidants. Keep out of the sun afterwards.",
  consult: "Bring the products you use at home and find out if they work for you. Free when you go on to have a facial.",
  teen: "A gentle first facial that teaches how to clean and care for young skin.",
  teenacne: "A more serious treatment for acne, with blue LED light and advice for home.",
  honey: "Honey and sugar scrub over the whole body, Brazilian oils for deep hydration, and a 15-minute massage.",
  coffee: "Sea salt and coffee, exfoliating from neck to toe, then hydration for the whole body.",
  seaweed: "Sea salt exfoliation, then a mask of French marine algae while you get a scalp massage. Not for anyone sensitive to sulphur, shellfish or iodine.",
  backfacial: "Cleansing, exfoliation and care for the skin you can't reach.",
  signature: "The best of Brazilian, Swedish and remedial massage in one. The one to choose if you only choose one.",
  amazon: "Kneading, deep pressure and stretching, focused where the tension is. Good after sport or a stressful week.",
  candle: "The room fills with scent while the candle melts into a warm lotion, and the lotion becomes your massage.",
  tropical: "Light and gentle, with essential oils from flowers, fruit and leaves.",
  relax: "Slow and caring, with the salon's own blends of essential oils.",
  deep: "Firm work on the deeper muscles. Popular with regular clients.",
  stone: "Smooth heated stones, placed on the body and gliding in the therapist's hands. Tired muscles let go.",
  reflex: "Starts with an escalda-pés, the Brazilian herbal foot bath. Then pressure points on the feet.",
  footmassage: "A herbal salt bath with tea tree, lemongrass and basil, then a massage with peppermint oil.",
  momfacial: "For puffiness, dehydration and hormonal changes. A gentle massage and baby-friendly products, also while you're breastfeeding.",
  mommassage: "Adapted to each stage of pregnancy, for tense muscles and sore spots. Unscented oils, or lavender if you like it.",
  mompolish: "A very fine exfoliation and vitamin-rich oils. Then massage for neck, shoulders, arms, legs and feet.",
  happyfeet: "Mineral foot soak, exfoliation and a massage for feet and lower legs that carry an extra load.",
  fitness: "Enzyme mask, antioxidants and a neck and shoulder massage. A good first facial.",
  executive: "Papaya enzyme mask under steam, extractions and a mask for your skin. Brows, nose and ears are tidied, and there's a scalp massage.",
};

/** Produto: [tamanho, preço de venda do site do salão]. */
const b = (id: string, brand: string, name: string, img: string, sizes: [string, number][], good: string[], about: string): SpaProduct =>
  ({ id: `p-${id}`, brand, name, img: SITE + img, good, about, product: true, options: sizes.map(([label, price]) => ({ label, price })) });
const SHOP: Spa["shop"] = {
  title: "The products Nilza chose",
  text: "Professional skincare from Aspect, serums for lashes and brows, and care for after your wax.",
  best: ["p-extremec", "p-hydserum", "p-phytostat", "p-spf50", "p-jungle", "p-lilash", "p-prowax"],
  items: [
    b("gentle", "Aspect", "Gentle Clean", "2020/06/gentle-clean.png", [["100 ml", 65.99], ["30 ml", 40.99]], ["Sensitive skin"], "Cleanser for red and reactive skin, or after a peel."),
    b("purastat", "Aspect", "Purastat 5 Cleanser", "2020/06/purastat-5.png", [["220 ml", 72.99], ["100 ml", 47.99]], ["Breakouts", "Dark spots"], "Cleanser for all skin types, good for oily and congested skin."),
    b("exfolcl", "Aspect", "Exfoliating Cleanser", "2020/07/exfoliating-cleanser.jpg", [["240 ml", 83.99]], ["Breakouts", "Dark spots"], "Foaming cleanser with fruit and salicylic acids, for dull skin and excess oil."),
    b("extremec", "Aspect", "Extreme C 20", "2020/06/extreme-c-20.png", [["30 ml", 136], ["15 ml", 78.99]], ["Dark spots", "Fine lines"], "Vitamin C serum for skin that has seen a lot of sun. The one used in the C 20 Facial."),
    b("extremeb", "Aspect", "Extreme B 17", "2020/06/extreme-b-17.png", [["30 ml", 136.99], ["15 ml", 78.99]], ["Sensitive skin", "Dark spots", "Dry skin"], "Vitamin B serum for redness, dark spots and dehydration."),
    b("hydserum", "Aspect", "Hydrating Serum", "2020/06/hydrating-serum.png", [["30 ml", 136.99], ["15 ml", 78.99]], ["Dry skin", "Sensitive skin"], "For dehydrated, flaky or reactive skin."),
    b("exfol", "Aspect", "Exfol L 15", "2020/06/exfol-l.png", [["30 ml", 105.99], ["15 ml", 58.99]], ["Fine lines", "Breakouts", "Dark spots"], "Exfoliating serum for fine lines and dull skin."),
    b("retinol", "Aspect", "Retinol Brulee", "2020/06/retinol-brulee.png", [["30 ml", 136]], ["Fine lines"], "Vitamin A serum. Ask the salon how to start."),
    b("pigment", "Aspect", "Pigment Punch+", "2020/06/pigment-punch-plus.png", [["30 ml", 146.99]], ["Dark spots"], "Serum for age spots and uneven tone."),
    b("redless", "Aspect", "Red-Less 21", "2020/06/red-less-21-1.png", [["30 ml", 136.99]], ["Sensitive skin"], "Serum with antioxidants for skin that gets irritated easily."),
    b("jungle", "Aspect", "Jungle Brew", "2020/06/jungle-brew.png", [["30 ml", 136.99]], ["Breakouts"], "Light serum for oily skin and imperfections. Goes with the Jungle Brew Facial."),
    b("stopspot", "Aspect", "Stop Spot", "2020/06/stop-spot.png", [["8 ml", 27.99]], ["Breakouts"], "A drop on the spot, when one appears."),
    b("eyelift", "Aspect", "Eyelift 3", "2020/06/eyelift-3.png", [["15 g", 136.99]], ["Fine lines"], "Eye cream for puffiness, dark circles and fine lines."),
    b("phytostat", "Aspect", "Phytostat 9", "2020/06/phytostat-9.png", [["50 g", 98.99], ["15 g", 47.99]], ["Dry skin", "Fine lines"], "Rich cream for night, neck and eyes."),
    b("smc", "Aspect", "Super Moisturising Complex", "2020/06/smc.png", [["50 g", 131]], ["Dry skin", "Fine lines"], "Extra nourishment for dry and mature skin."),
    b("sheer", "Aspect", "Sheer Hydration", "2020/06/sheer-hydration.png", [["50 g", 104.99]], ["Breakouts", "Sensitive skin"], "Light moisturiser that disappears on the skin."),
    b("spf50", "Aspect", "Envirostat SPF 50", "2020/06/Aspect_Sun_Envirostat_On_The_Go_75g_NR.jpg", [["75 g", 49.99]], ["Sun"], "Sunscreen for face and body, with a clip for your bag. Good for sport."),
    b("hydrashield", "Aspect", "Hydra Shield SPF 15", "2020/06/hydra-shield-with-zinc.png", [["112 g", 105.99]], ["Sun", "Dry skin"], "Moisturiser and zinc sunscreen in one, with no white residue."),
    b("hydmask", "Aspect", "Hydrating Mask", "2020/06/hydrating-mask.png", [["118 ml", 73.99]], ["Dry skin"], "Mask for dry and dehydrated skin."),
    b("probiotic", "Aspect", "Probiotic Mask", "2020/06/probiotic-mask.png", [["118 ml", 73.99]], ["Sensitive skin", "Dry skin"], "Mask for dry and sensitive skin."),
    b("enzyme", "Aspect", "Fruit Enzyme Mask", "2020/06/fruit-enzyme-mask.png", [["50 g", 76.99]], ["Dark spots", "Fine lines"], "Exfoliating gel mask with fruit enzymes."),
    b("clay", "Aspect", "Exfoliating Clay Mask", "2020/06/exfoliating-clay-mask.png", [["118 ml", 73.99]], ["Breakouts"], "Clay that takes away excess oil."),
    b("polish", "Aspect", "Illuminating Polish", "2020/08/illuminating-polish.png", [["220 ml", 69.99]], ["Fine lines", "Breakouts"], "Gentle scrub with enzymes, for smoother skin."),
    b("lip", "Aspect", "Hydrating Lip Balm", "2020/06/hydrating-lip-balm.png", [["5 g", 27]], ["Dry skin"], "Long-lasting moisture for the lips."),
    b("handcream", "Aspect", "Hand and Body Cream", "2020/06/hand-and-body-cream.png", [["118 ml", 53.99]], ["Dry skin", "Body"], "Shea butter, vitamins and antioxidants."),
    b("soothing", "Aspect", "Soothing Gel", "2020/06/soothing-gel.png", [["118 ml", 55.99]], ["Sensitive skin", "After waxing"], "Cooling gel for face and body, even for the most sensitive skin."),
    b("clearkit", "Aspect", "Clear Skin Kit", "2021/03/Clear_Skin_Kit_with_products_OCT19_1800x1800-1024x1024.jpg", [["4 products", 135.99]], ["Breakouts"], "Prep, cleanser and lotion, with a Stop Spot. A full routine for oily skin."),
    b("lilash", "LiLash", "LiLash", "2020/06/lilash.jpg", [["4 ml", 240], ["2 ml", 129.99]], ["Lashes and brows"], "Serum for the eyelashes."),
    b("librow", "LiBrow", "LiBrow", "2020/09/LiBrow_NewBookBox_Group_600px_600x.jpg", [["6 ml", 260], ["3 ml", 139.99]], ["Lashes and brows"], "Serum for the eyebrows."),
    b("tend", "Tend Skin", "Tend Skin Solution", "2019/06/tenskin1.jpg", [["118 ml", 55]], ["After waxing"], "For ingrown hairs and razor bumps."),
    b("prowax", "Prowax", "Ingrown Hair Relief", "2020/08/Prowax-ingrown-hair-relief.jpg", [["240 ml", 52.99]], ["After waxing"], "Everyday cream with lemon myrtle and coconut oil. Made in New Zealand."),
    b("hydro", "BCL", "Hydro2Oil Relaxation", "2020/09/51pfW4J9wCL._SX569_.jpg", [["125 ml", 29.99]], ["Body"], "Massage oil with lavender and tea tree."),
  ],
};

const MASSAGE: [number, number][] = [[60, 125], [90, 195]];

/** Brazilian Beauty Therapy, Mount Eden. Tratamentos, preços, horários e regras do site do salão, conferidos em 23/dez/2026. */
export const BEAUTY_THERAPY: Spa = {
  open: { 1: [600, 1080], 2: [600, 1080], 3: [600, 1080], 4: [600, 1200], 5: [600, 1140], 6: [540, 1020] },
  hours: [{ days: "Monday to Wednesday", times: "10am to 6pm" }, { days: "Thursday", times: "10am to 8pm" }, { days: "Friday", times: "10am to 7pm" }, { days: "Saturday", times: "9am to 5pm" }, { days: "Sunday", times: "Closed" }],
  closed: ["2026-12-25", "2026-12-26", "2027-01-01", "2027-01-02", "2027-01-04", "2027-01-05"], // o site avisa: fecha em 1º de janeiro e reabre no dia 6
  address: "879 Mount Eden Road, Mount Eden, Auckland",
  map: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Brazilian Beauty Therapy, 879 Mount Eden Road, Auckland")}`,
  phone: "09 638 5353", tel: "+6496385353", email: "brazilianbeautytherapy@gmail.com", book: "https://apps.baxus.com/bookings/brazilianbeautytherapy",
  // Orquídeas: a flor da vitrine e do material do salão.
  scenes: {
    concept: scene("1686916321583-afae17344f9a"), areas: scene("1615703771490-5d6cb8c1071a"), rituals: scene("1586799958784-8687bc5d659f"),
    products: scene("1542407242725-7d7f3d865665"), people: scene("1611820135074-e2d0e3e92322"), visit: scene("1641989903208-0084781c53b6"), book: scene("1629155035608-786f7fc9d9ba"),
  },
  slides: [
    { tab: "Welcome", title: "You'll fall in love with the treatments", text: "Facials, massage and waxing the Brazilian way, by Nilza and the team in Mount Eden.", page: "book", button: "Plan your visit", photo: PH.face, bg: scene("1629155035608-786f7fc9d9ba") },
    { tab: "Facials", title: "Skin that wakes up in Rio", text: "Bossa Nova, Samba Rio, Rio Signature: facials with Brazilian names and a clinical approach.", page: "face", button: "See the facials", photo: PH.mask, bg: scene("1542407242725-7d7f3d865665") },
    { tab: "Massage", title: "A candle that melts into your massage", text: "Warm lotion, essential oils and slow hands. Or firm Amazonian work, if your back asks for it.", page: "massage", button: "See the massages", photo: PH.oil, bg: scene("1611820135074-e2d0e3e92322") },
    { tab: "Body", title: "Coffee, sea salt, honey and sugar", text: "Full body scrubs that leave your skin soft from neck to toe.", page: "body", button: "See body care", photo: PH.coffee, bg: scene("1610397648930-477b8c7f0943") },
    { tab: "Bridal", title: "Ready for every photo of the day", text: "A plan for your skin that starts months before the wedding, and packages for the last week.", page: "bridal", button: "See bridal beauty", photo: PH.bride, bg: scene("1615703771490-5d6cb8c1071a") },
    { tab: "Mom to be", title: "Nine months deserve a pause", text: "Gentle facials and prenatal massage, adapted to each stage.", page: "mom", button: "See mom to be", photo: PH.mom, bg: scene("1619783547903-33edeced430a") },
  ],
  concept: {
    title: "It starts with your skin, not with a menu",
    text: "Nilza brought to Auckland the waxing, the facials and the massages that made Brazil famous for beauty. Every client begins the same way.",
    steps: [
      { title: "A private skin analysis", text: "Your skin type, what bothers you, and the products you use now. Bring them along." },
      { title: "A plan made for you", text: "The treatments that fit your skin, and how often to come." },
      { title: "Care that goes home with you", text: "Products picked by Nilza, so the result keeps going between visits." },
    ],
    photo: { img: `${SITE}2019/12/bbt-photoshoot-003.jpg`, w: 2160, h: 1440, alt: "The salon's waiting area, with two teal armchairs, peony cushions, orchids on the window and pink flowers on the counter" },
  },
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
    { label: "Getting married", picks: ["weddingprep"] },
    { label: "Fine lines", picks: ["antiage"] },
    { label: "Tight muscles", picks: ["deep"] },
    { label: "Tired feet", picks: ["footmassage"] },
    { label: "First Brazilian wax", picks: ["brazilian"] },
    { label: "A baby on the way", picks: ["momfacial", "mommassage"] },
    { label: "Only 30 minutes", picks: ["quickfix"] },
  ],
  menus: [
    { id: "face", label: "Facials", title: "Facials", taste: "Bossa Nova, Samba Rio, Vitamin C", photo: PH.mask, bg: scene("1542407242725-7d7f3d865665"),
      intro: "Deep cleansing, steam, massage and masks, with a skin analysis to start. The salon takes a clinical approach, and the products are chosen for your skin.", noteAt: "Teens", note: "Teen treatments are for ages 12 to 16, with an adult present.", groups: [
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
    { id: "body", label: "Body", title: "Body care", taste: "Honey glow, coffee scrub, spray tan", photo: PH.coffee, bg: scene("1610397648930-477b8c7f0943"),
      intro: "The skin on your body needs the same care as your face: cleanse, exfoliate, hydrate. Scrubs and wraps, skin tightening, tan and teeth.", groups: [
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
    { id: "massage", label: "Massage", title: "Massage", taste: "Candle, warm stones, Amazonian", photo: PH.oil, bg: scene("1611820135074-e2d0e3e92322"),
      intro: "From light and scented to firm and deep. Nilza, known for remedial massage, leads the therapists.", groups: [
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
    { id: "wax", label: "Waxing", title: "Brazilian waxing", taste: "Full Brazilian, legs, eyebrows", photo: PH.legs, bg: scene("1614254549554-b2a9aea7a446"),
      intro: "Learned in Brazil and taught to day spas in Auckland. Hard wax on the delicate areas, and sticks and tools that are never used twice.",
      guide: { title: "Before and after your wax", steps: [{ when: "2 to 3 weeks before", text: "Let the hair grow, and don't shave between waxes." }, { when: "On the day", text: "A Brazilian takes 15 to 20 minutes. Disposable underwear is there for you." }, { when: "Right after", text: "Wear loose clothes." }, { when: "Every 3 to 5 weeks", text: "Come back in this time and a full Brazilian costs less." }] },
      note: "The salon confirms how long your waxing takes.", groups: [
      { name: "Bikini", items: [
        { id: "brazilian", name: "Full Brazilian", text: "Keeping it regular costs less.", ad: "Full Brazilian wax", options: [{ price: 85, label: "First time" }, { price: 65, label: "Last one 3 to 5 weeks ago" }, { price: 75, label: "6 to 7 weeks ago" }, { price: 85, label: "8 to 12 weeks ago" }] },
        f("bikini", "Bikini line", 40), f("extbikini", "Extended bikini", 85),
        t("bikinifacial", "Bikini Facial", [[30, 80]], "Exfoliation for ingrown hairs."),
      ] },
      { name: "Face", items: [f("brow", "Eyebrow Design", 26, "Shaped with wax and tweezers.", "Eyebrow Design"), f("lip", "Lip", 20), f("forehead", "Forehead", 30), f("nose", "Nose", 29), f("sideburns", "Sideburns", 35), f("fullface", "Full face", 65, "Eyebrows not included.")] },
      { name: "Body", items: [f("underarm", "Underarms", 35), f("halfarms", "Half arms", 45), f("fullarms", "Full arms", 55), f("fulllegs", "Full legs", 85, undefined, "Full leg wax"), f("upperlegs", "Upper legs", 60), f("lowerlegs", "Lower legs", 50), f("innerthigh", "Inner thighs", 35), f("stomach", "Stomach", 45), f("back", "Back", 50), f("lowback", "Lower back", 35), f("buttocks", "Buttocks", 55)] },
    ] },
    { id: "hands", label: "Nails and brows", title: "Nails, lashes and brows", taste: "Manicure, pedicure, tints", photo: PH.nails, bg: scene("1614554832470-d8bf298ae603"),
      intro: "Express when you're in a hurry, deluxe when you want the massage too. And colour for lashes and brows.", groups: [
      { name: "Hands", items: [f("mini", "Mini Manicure", 35, "Clean, shape, buff and base coat."), f("express", "Express Manicure", 40, "With cuticles and polish, no massage."), f("deluxe", "Deluxe Manicure", 75, "With hand and arm massage and polish.", "Deluxe Manicure"), f("shellac", "Shellac Express Manicure", 50)] },
      { name: "Feet", items: [f("pedi", "Express Pedicure", 45, "Shape, cuticles and polish, no massage."), f("deluxepedi", "Deluxe Pedicure", 75), f("shellacpedi", "Shellac Express Pedicure", 60)] },
      { name: "Add to your nails", items: [f("french", "Shellac French", 75), f("paraffin", "Paraffin wax", 30), f("callus", "Callus foot peel", 35), f("removal", "Shellac removal", 20)] },
      { name: "Lashes and brows", items: [f("lashtint", "Eyelash tint", 29, "Vegetable dye."), f("browtint", "Eyebrow tint", 25)] },
    ] },
    { id: "mom", label: "Mom to be", title: "Mom to be", taste: "Prenatal massage, gentle facials", photo: PH.mom, bg: scene("1619783547903-33edeced430a"),
      intro: "Treatments made for pregnancy, with baby-friendly products and unscented oils. And a day for you after the baby arrives.", note: "For pregnancy treatments you need to be past the first trimester and in good health. The salon may ask for your doctor's consent.", groups: [
      { name: "Treatments", items: [
        t("momfacial", "Mom To Be Facial", [[60, 150]], "Gentle, with a light massage."),
        t("mommassage", "Mom To Be Massage", [[60, 125], [90, 205]], "Adapted to each stage, with unscented oils.", "Mom To Be Massage"),
        t("mompolish", "Ultimate Mom Body Polish", [[60, 160]], "Fine exfoliation, oils, and massage from neck to feet."),
        t("happyfeet", "Happy Feet", [[30, 80]], "Foot soak, exfoliation and lower leg massage."),
      ] },
      { name: "Packages", items: [
        { id: "beforedue", name: "Before Due Date", text: "Mom To Be Facial, Mom To Be Massage and Brazilian wax.", options: [{ min: 180, price: 330, label: "2 to 3 hours" }] },
        { id: "afterbaby", name: "After the Arrival", text: "Chocolate Body Glow, Rio Signature Facial and Brazilian wax.", options: [{ min: 180, price: 340, label: "2 to 3 hours" }] },
      ] },
    ] },
    { id: "bridal", label: "Bridal", title: "Bridal beauty", taste: "A plan for the months before", photo: PH.bride, bg: scene("1615703771490-5d6cb8c1071a"),
      intro: "There will be photos, and you'll look at them for the rest of your life. Start early and arrive rested.",
      guide: { title: "Your skin, month by month", steps: [{ when: "6 to 12 months before", text: "Come in for a consultation. The salon plans the treatments and the dates with you." }, { when: "Every 3 to 4 weeks", text: "A facial, so there are no surprises near the day. The salon suggests starting with the Vitamin C one, Aspect C 20." }, { when: "The busy months", text: "A massage or two, to slow down." }, { when: "1 week before", text: "Your last facial and your waxing. Never the day before." }] },
      also: { title: "For the months before", picks: ["c20", "peel", "relax", "honey"] },
      groups: [
      { name: "Wedding packages", items: [
        t("weddingprep", "Wedding Prep", [[210, 480]], "5D Anti-Aging Facial, Chocolate Body Glow and Relaxation Massage."),
        t("picture", "Picture Perfect", [[210, 480]], "Moon Shower, Brazilian Rain Forest, Eyebrow Design and Tropical Massage."),
        t("groom", "Let's Not Forget the Groom", [[120, 260]], "Fitness Facial and Amazonian Massage."),
      ] },
    ] },
    { id: "men", label: "Men", title: "For men", taste: "Facials, back care, waxing", photo: PH.men, bg: scene("1605996370592-b6f7a81e382e"),
      intro: "Leave your troubles at the entrance. Facials, back care and waxing on a list of their own, and every massage in the salon is for men too.",
      also: { title: "Massage", picks: ["amazon", "deep", "relax", "stone", "footmassage"] }, groups: [
      { name: "Face and back", items: [
        t("fitness", "Fitness Facial", [[60, 130]], "Enzyme mask, antioxidants, neck and shoulder massage."),
        t("executive", "Executive Signature Facial", [[90, 180]], "Steam, extractions, brow shape and scalp massage."),
        t("m-backfacial", "Back Facial", [[60, 130]], "Rotary brush, steam, exfoliation, massage and mask."),
      ] },
      { name: "Waxing", items: [f("m-brow", "Eyebrows", 35), f("m-nose", "Nose or ears", 29), f("m-back", "Back", 65), f("m-lowback", "Lower back", 35), f("m-shoulders", "Shoulders", 38), f("m-chest", "Chest", 55), f("m-abdomen", "Abdomen", 55), f("m-underarm", "Underarms", 39.99), f("m-halfarms", "Half arms", 55), f("m-fullarms", "Full arms", 75), f("m-fulllegs", "Full legs", 105), f("m-upperlegs", "Upper legs", 60), f("m-lowerlegs", "Lower legs", 50)] },
    ] },
  ],
  shop: SHOP,
  people: {
    title: "Nilza taught this in Belo Horizonte",
    text: ["Before New Zealand, Nilza ran a beauty therapy clinic school in Brazil. In Auckland, day spas hired Nilza to teach their teams the bikini waxing of Rio de Janeiro.", "Then came a salon of Nilza's own, and more than 20 years of creating treatments."],
    photo: { img: `${SITE}2019/12/bbt-nilza-001.jpg`, w: 659, h: 1080, alt: "Nilza, of Brazilian Beauty Therapy, smiling in a dark blazer" },
    route: [{ place: "Belo Horizonte", text: "Running a beauty clinic school" }, { place: "USA", text: "A few years in a beauty salon" }, { place: "Auckland, 2003", text: "Training day spa teams, then eight years with a salon" }, { place: "Australia", text: "One year in a spa" }, { place: "Mount Eden", text: "Back for good" }],
  },
  rules: [
    { title: "Arrive 15 minutes early", text: "If you're late, your treatment may be shorter." },
    { title: "Plans changed?", text: "Tell the salon 24 hours before." },
    { title: "Paying", text: "Cash, Visa or Mastercard." },
    { title: "A quiet place", text: "No children, babies or pets in the salon, please." },
  ],
  credit: "Salon and product photos: Brazilian Beauty Therapy. Flowers and other photos: Unsplash.",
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

/** Grupos para a página de preços compartilhada: tratamentos e, por fim, os produtos. */
const PRICE_TITLES: Record<string, string> = { "massage/Full body": "Massage", "wax/Bikini": "Bikini waxing", "wax/Face": "Face waxing", "wax/Body": "Body waxing", "men/Waxing": "Waxing for men", "men/Face and back": "For men", "mom/Treatments": "Mom to be", "mom/Packages": "Mom to be packages" };
const priceLines = (x: SpaItem) => x.options.map((o) => ({ name: x.options.length > 1 ? `${x.name}, ${optionName(o).toLowerCase()}` : x.name, text: x.options.length > 1 ? undefined : [optionName(o), x.text].filter(Boolean).join(". ") || undefined, price: dollars(o.price) }));
export const spaPrices = (s: Pick<Spa, "menus" | "shop">) => [
  ...s.menus.flatMap((m) => m.groups.map((g) => ({ title: PRICE_TITLES[`${m.id}/${g.name}`] ?? g.name, items: g.items.flatMap(priceLines) }))),
  { title: "Aspect skincare", items: s.shop.items.filter((x) => x.brand === "Aspect").flatMap(priceLines) },
  { title: "Lashes, brows and after waxing", items: s.shop.items.filter((x) => x.brand !== "Aspect").flatMap(priceLines) },
];
