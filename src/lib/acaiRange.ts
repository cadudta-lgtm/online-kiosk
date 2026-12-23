// Marca de açaí em embalagem (tema "cacho"): o número da embalagem, a linha de produtos, o caminho do fruto e as receitas.
// Só dados do site e dos rótulos da empresa (acaidobrasil.com, conferidos em 24/dez/2026). Nenhum preço: o site deles não publica.

export type AcaiPack = {
  id: string; ad: string;   // ad: título do anúncio deste produto na loja
  kind: "drink" | "eat";
  number?: number;          // o número do rótulo
  tone: string;             // cor do círculo no rótulo
  dark?: boolean;           // círculo claro: número escuro
  name: string; size: string; pack: string; // pack: "7 pouches"
  text: string; made: string; tag?: string;
  img: string; w: number; h: number; alt: string;
};
export type AcaiPhoto = { img: string; alt: string; pos?: string };
export type AcaiRange = {
  cover: string;
  packs: AcaiPack[];
  stage: { number: number; show: string[] }[]; // capa: número escolhido e embalagens que aparecem
  path: { title: string; text: string; photo: AcaiPhoto; steps: { title: string; text: string }[] };
  berry: { title: string; text: string; photo: AcaiPhoto; pulp: number; facts: [string, string][] };
  recipes: { title: string; photo: AcaiPhoto; serves: string; needs: string[]; how: string; pack: string }[];
  office: { title: string; name: string; address: string[]; phone: string; tel: string; email: string; map: string; note: string };
};

const own = (file: string) => `/demo/acai-do-brasil/${file}`;
const u = (id: string, w: number, h: number, extra = "") => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=78&fm=webp${extra}`;

export const ACAI_BACKDROP = {
  img: u("1771292861005-ef48264751f1", 2200, 1400, "&crop=focalpoint&fp-x=.5&fp-y=.36"),
  sm: u("1771292861005-ef48264751f1", 900, 1700, "&crop=focalpoint&fp-x=.42&fp-y=.4"),
};

export const ACAI_DO_BRASIL: AcaiRange = {
  cover: own("cacho.webp"),
  packs: [
    { id: "pouch-strawberry", ad: "Açaí 54 pouch with strawberry", kind: "drink", number: 54, tone: "#d92a1c", name: "Strawberry pouch", size: "90\u00a0g each", pack: "7 pouches", tag: "No dyes or preservatives", text: "The creamiest one. Drink it from the pouch or freeze it for a bowl.", made: "Açaí purée, banana purée, water, guarana and strawberry extracts", img: own("pouch54s.webp"), w: 562, h: 901, alt: "Açaí do Brasil pouch, açaí 54, with strawberry and banana" },
    { id: "pouch-banana", ad: "Açaí 54 pouch with banana", kind: "drink", number: 54, tone: "#d9c312", dark: true, name: "Banana pouch", size: "90\u00a0g each", pack: "7 pouches", tag: "No dyes or preservatives", text: "The same creamy açaí, with banana on its own.", made: "Açaí purée, banana purée, water, guarana and fruit extracts", img: own("pouch54b.webp"), w: 568, h: 929, alt: "Açaí do Brasil pouch, açaí 54, with banana" },
    { id: "carton-strawberry", ad: "Açaí 52 carton with strawberry", kind: "drink", number: 52, tone: "#d01b22", name: "Strawberry carton", size: "200\u00a0ml each", pack: "12 cartons", text: "A smoothie in a slim carton, more than half of it açaí.", made: "Açaí purée 52%, banana purée 25%, strawberry purée 10%, water, sugar, guarana extract", img: own("slim52.webp"), w: 489, h: 895, alt: "Açaí do Brasil slim carton, açaí 52, with strawberry" },
    { id: "carton-pineapple", ad: "Açaí 15 carton with pineapple", kind: "drink", number: 15, tone: "#f0ab2c", dark: true, name: "Pineapple carton", size: "200\u00a0ml each", pack: "12 cartons", text: "The light, fruity one. Pineapple leads and açaí follows.", made: "Pineapple juice, banana purée, açaí purée, water, sugar, guarana extract", img: own("slim15.webp"), w: 493, h: 887, alt: "Açaí do Brasil slim carton, açaí 15, with pineapple" },
    { id: "bottle", ad: "Açaí 16 bottle with orange and banana", kind: "drink", number: 16, tone: "#d9401f", name: "Orange and banana bottle", size: "350\u00a0ml each", pack: "12 bottles", text: "Açaí with orange juice, in a glass bottle. Best served cold.", made: "Açaí pulp, orange juice from concentrate, banana purée, sugar, water, guarana extract", img: own("bottle16.webp"), w: 323, h: 909, alt: "Açaí do Brasil glass bottle, açaí 16, with orange juice" },
    { id: "bars", ad: "Açaí 31 energy bars", kind: "eat", number: 31, tone: "#b86a17", name: "Energy bars, counter display", size: "25\u00a0g each", pack: "30 bars", tag: "Gluten-free", text: "Filled with açaí, prune, raisin and coconut, in a display box for the counter.", made: "Açaí and fruit filling, açaí with strawberry, açaí with banana, cane sugar", img: own("bars31.webp"), w: 656, h: 899, alt: "Counter display box of Açaí do Brasil energy bars, açaí 31" },
    { id: "bars-box", ad: "Açaí 16 energy bars, small box", kind: "eat", number: 16, tone: "#2e3888", name: "Energy bars, small box", size: "25\u00a0g each", pack: "1 box", tag: "Gluten-free", text: "Soft baked bars with an açaí and fruit filling, wrapped one by one.", made: "Açaí and fruit filling, açaí with strawberry, açaí with banana, cane sugar", img: own("bars16.webp"), w: 960, h: 960, alt: "Blue and white box of Açaí do Brasil energy bars, açaí 16, with one bar unwrapped" },
    { id: "cookies", ad: "Açaí cookies with chocolate", kind: "eat", tone: "#8c2a1b", name: "Chocolate chip cookies", size: "250\u00a0g each", pack: "8 bags", text: "Crunchy cookies with açaí and small pieces of chocolate.", made: "Wheat flour, cane sugar, açaí with strawberry, banana and orange, rice bran, chocolate", img: own("cookies.webp"), w: 790, h: 822, alt: "Bag of Açaí do Brasil cookies with chocolate" },
  ],
  stage: [
    { number: 15, show: ["carton-pineapple"] },
    { number: 16, show: ["bottle"] },
    { number: 31, show: ["bars"] },
    { number: 52, show: ["carton-strawberry"] },
    { number: 54, show: ["pouch-strawberry", "pouch-banana"] },
  ],
  path: {
    title: "From the palm to the pack",
    text: "Açaí is still picked by hand, high up in the palms of the Amazon.",
    photo: { img: own("cestos.webp"), alt: "Woven baskets full of açaí berries", pos: "55% 50%" },
    steps: [
      { title: "Someone climbs", text: "Harvesters climb the palm and cut the branches, heavy with fruit, for the people waiting below." },
      { title: "It leaves the forest", text: "On foot, by canoe and by truck. Some plantations have no road." },
      { title: "Hands sort, then the press", text: "The fruit is selected by hand, like grapes for a good wine, and pressed off its stone." },
      { title: "Pasteurised, not frozen", text: "The brand's plant in São Paulo pasteurises the pulp and stores it in aseptic packaging." },
      { title: "Packed in Spain", text: "It is shipped to Almería, in the south of Spain, the home of Açaí do Brasil." },
    ],
  },
  berry: {
    title: "Only a tenth of each berry is pulp",
    text: "The rest is stone. The pulp tastes like wild berries with a hint of chocolate.",
    photo: { img: own("fruto.webp"), alt: "Ripe açaí berries hanging in green strings", pos: "78% 50%" },
    pulp: 10,
    facts: [["10 to 14 mm", "across, dark purple to almost black"], ["3 to 5 bunches", "on each palm"], ["Grade A", "the grade the brand buys, on a scale from A to D"]],
  },
  recipes: [
    { title: "Açaí na tigela", photo: { img: u("1654923064926-be7e64267a31", 1500, 1200, "&crop=focalpoint&fp-x=.42&fp-y=.5"), alt: "Açaí bowl topped with banana, berries and granola", pos: "50% 50%" }, serves: "Serves 1", needs: ["400 g of the 54 pouch", "Half a banana", "4 strawberries", "Granola"], how: "Freeze the açaí in an ice cube tray. Crush the cubes in a blender, pour into a bowl and add the banana, strawberries and granola.", pack: "pouch-strawberry" },
    { title: "Light açaí mousse", photo: { img: u("1588368254555-f84e9439b015", 1500, 1200), alt: "Purple mousse in a glass cup with berries on top", pos: "50% 50%" }, serves: "Serves 4 to 5", needs: ["250 g of açaí", "1 tablespoon of lemon juice", "8 g of gelatine leaves", "600 g of half-whipped cream"], how: "Soak the gelatine in the lemon juice and melt it. Stir it gently into the açaí, fold in the cream, pour into glasses and chill.", pack: "pouch-banana" },
  ],
  office: {
    title: "Find the brand", name: "Unimport Tropical Fruit S.L.", address: ["Calle Ferrocarril, 46", "04007 Almería, Spain"],
    phone: "+34 950 206 865", tel: "+34950206865", email: "info@acaidobrasil.es",
    map: "https://www.google.com/maps/dir/?api=1&destination=Calle%20Ferrocarril%2046%2C%2004007%20Almer%C3%ADa%2C%20Spain",
    note: "Head office. Call or write before you visit.",
  },
};

export const ACAI_FAQ = [
  { q: "What does the number on the pack mean?", a: "It is the brand's way of showing how much açaí is inside. The 52 carton, for example, lists 52% açaí purée." },
  { q: "Can I buy it in New Zealand?", a: "The brand is based in Spain. Send your request with your city, and they can tell you about stock, freight and timing." },
  { q: "Can I become a distributor?", a: "Yes, the brand invites distributors to get in touch. Choose “Distributor” in the request and say which area you cover." },
  { q: "Is there caffeine in it?", a: "The smoothies and juices list guarana extract, which is a natural source of caffeine." },
  { q: "Is it gluten-free?", a: "The energy bars are labelled gluten-free. The cookies are made with wheat flour. For any allergy, ask for the full label first." },
];
