// Trailer de comida (tema "trailer"): dados da Purple Vibes Açaí. Fotos e cardápio são do site e do trailer deles (purplevibes.co.nz).
// Os preços dos adicionais são os impressos no cardápio colado no trailer (foto do site, dezembro de 2025). Confirmar com o cliente.

export type Shot = { img: string; alt: string; pos?: string; whole?: boolean }; // whole: foto de produto em fundo branco, mostrada inteira
/** Um adicional. dip: cor do molho, quando não há foto dele. */
export type Extra = { name: string; cents: number; img?: string; dip?: string };
export type Trailer = {
  wall: string;                                   // estampa do trailer, atrás da página inteira
  slides: Shot[];                                 // o que aparece na janela de atendimento
  sizes: { ad: string; name: string; size: string; img: string }[]; // ad: título do anúncio de onde vem o preço
  comesWith: string; plainAd: string;             // plainAd: o tamanho que não leva os acompanhamentos
  extras: { title: string; list: Extra[] }[];
  smoothies: { ad: string; name: string; with: string }[];
  smoothieNote: string; mix: string; smoothieShot: Shot;
  more: { ad: string; title: string; text: string; shot: Shot }[];
  owners: Shot; berries: Shot;
  story: { title: string; text: string[] };
  facts: { title: string; text: string }[]; factsUrl: string;
  rig: { img: string; w: number; h: number; view: string; body: string; tyres: [number, number, number, number][]; rims: [number, number, number, number][] }; // recorte do trailer na foto, em px do arquivo
  events: string[]; eventText: string;
  phone: string; tel: string; email: string; area: string;
};

const media = (id: string, crop: [number, number, number, number] | null, w: number, h: number) =>
  `https://static.wixstatic.com/media/6d2a3d_${id}/v1/${crop ? `crop/x_${crop[0]},y_${crop[1]},w_${crop[2]},h_${crop[3]}/` : ""}fill/w_${w},h_${h},al_c,q_85/photo.jpg`;
const SAUCES = "07e436d723a14a8f8354b83432530230~mv2.png", TOPS = "56aa02dc6e9b45a7b18627a7a8a1d62b~mv2.png";
/** Um círculo da foto dos molhos ou das coberturas: centro e raio, sem o nome escrito nela. */
const dot = (id: string, x: number, y: number, r: number) => media(id, [x - r, y - r, r * 2, r * 2], 160, 160);

export const PURPLE_VIBES: Trailer = {
  wall: "https://static.wixstatic.com/media/6d2a3d_697bad4a72f84d3cbb2d752b259f6ee8~mv2.png/v1/fit/w_2600,h_1220,q_85/wall.jpg",
  slides: [
    { img: media("c849af520ebc4de6ba6e668ce4215721~mv2.jpg", null, 1320, 1500), alt: "Two açaí bowls handed over the trailer counter", pos: "50% 100%" },
    { img: media("b83165f0677845e0ad57f2e62e39532a~mv2.jpg", null, 1200, 1586), alt: "Granola being poured over a swirl of açaí with strawberry and banana", pos: "50% 45%" },
    { img: media("dd530edb5e194c7e96f8142195c2e3ee~mv2.jpg", [2300, 500, 4400, 3700], 1500, 1261), alt: "Friends holding up açaí bowls outside the trailer", pos: "40% 60%" },
  ],
  sizes: [
    { ad: "Açaí cone", name: "Cone", size: "Waffle", img: media("1c1d79e3bf8e4f518c8775b999081d11~mv2.png", [28, 130, 937, 1250], 480, 640) },
    { ad: "Mini Vibe bowl", name: "Mini Vibe", size: "Small", img: media("b90de21548344776bf367dcc687e3fa1~mv2.png", [39, 8, 952, 1270], 480, 640) },
    { ad: "Feel Good bowl", name: "Feel Good", size: "Regular", img: media("c334eb20378043a4bb664c8cd8a3ac54~mv2.png", [131, 263, 788, 1050], 480, 640) },
    { ad: "Purple King bowl", name: "Purple King", size: "Large", img: media("21e953fb0d0e4410918b24039567a800~mv2.png", [147, 196, 757, 1010], 480, 640) },
  ],
  comesWith: "Comes with homemade granola, banana and seasonal fruit.",
  plainAd: "Açaí cone",
  extras: [
    { title: "Sauces", list: [
      { name: "Nutella", cents: 300, img: dot(SAUCES, 962, 219, 72) },
      { name: "Pistachio", cents: 300, img: dot(SAUCES, 1291, 200, 66) },
      { name: "Kinder Bueno", cents: 300, img: dot(SAUCES, 585, 225, 50) },
      { name: "Biscoff", cents: 300, img: dot(SAUCES, 330, 250, 28) },
      { name: "Peanut butter", cents: 200, dip: "#bb7a35" },
      { name: "Whittaker's white chocolate", cents: 200, img: dot(SAUCES, 1290, 612, 58) },
      { name: "Whittaker's dark chocolate", cents: 200, img: dot(SAUCES, 940, 611, 60) },
      { name: "Condensed milk", cents: 200, img: dot(SAUCES, 235, 612, 50) },
      { name: "Hazelnut", cents: 200, img: dot(SAUCES, 590, 604, 60) },
    ] },
    { title: "Toppings", list: [
      { name: "Biscoff crumbs", cents: 200, img: dot(TOPS, 218, 268, 28) },
      { name: "Paçoca (peanut)", cents: 200, img: dot(TOPS, 1273, 250, 52) },
      { name: "Milk powder", cents: 200, img: dot(TOPS, 768, 235, 58) },
      { name: "Coconut flakes", cents: 100, img: dot(TOPS, 1235, 660, 50) },
    ] },
    { title: "Extras", list: [
      { name: "More granola", cents: 200, img: media("b83165f0677845e0ad57f2e62e39532a~mv2.jpg", [1172, 1530, 96, 96], 160, 160) },
      { name: "Whey protein", cents: 200, img: dot(TOPS, 345, 762, 40) },
      { name: "More banana", cents: 100, img: media("b83165f0677845e0ad57f2e62e39532a~mv2.jpg", [1265, 1055, 160, 160], 160, 160) },
      { name: "More seasonal fruit", cents: 100, img: media("1c2be2f4114142789eb3da105abd1aa2~mv2.png", [415, 420, 180, 180], 160, 160) },
      { name: "Chia", cents: 100, img: dot(TOPS, 774, 675, 48) },
    ] },
  ],
  smoothies: [
    { ad: "The Vibe Starter smoothie", name: "The Vibe Starter", with: "Banana, granola and açaí" },
    { ad: "Purple Power smoothie", name: "Purple Power", with: "Açaí and whey protein" },
    { ad: "Amazon Sunset smoothie", name: "Amazon Sunset", with: "Mango and açaí" },
    { ad: "Brazilian Boost smoothie", name: "Brazilian Boost", with: "Açaí, banana and strawberry" },
    { ad: "Cool Tropic smoothie", name: "Cool Tropic", with: "Açaí, coconut water and mixed berries" },
  ],
  smoothieNote: "Every smoothie is blended with açaí, milk and fruit. Ask at the window about plant-based milk.",
  mix: "Or mix it your way: choose the fruit, then add oats, peanut butter or another boost.",
  smoothieShot: { img: media("8e7521b5c5d74dc89f657f30d2b7d83b~mv2.jpg", null, 1100, 1650), alt: "An açaí smoothie held up in front of the painted trailer", pos: "50% 45%" },
  more: [
    { ad: "Purple Tub, 700 ml", title: "Purple Tub", text: "Scoopable organic açaí to take home, share, or keep in the freezer.", shot: { img: media("ad5b2738965547bf82d6c8522b14983b~mv2.jpg", null, 1200, 800), alt: "A tub of Purple Vibes açaí beside coconut, blueberries, strawberries and banana" } },
    { ad: "Fruit salad", title: "Fruit salad", text: "Seasonal fruit chopped daily, with no syrup and no added sugar.", shot: { img: media("1c2be2f4114142789eb3da105abd1aa2~mv2.png", [12, 390, 1000, 850], 1000, 850), whole: true, alt: "A cup of chopped seasonal fruit" } },
  ],
  owners: { img: media("0ddd0200d52a4556bb4fe7dd59337fe1~mv2.jpg", null, 1800, 1200), alt: "Eduardo and Daniel in front of their trailer", pos: "40% 50%" },
  berries: { img: "https://static.wixstatic.com/media/6d2a3d_b19c3a15e69042188f2bc63f0df8512a~mv2.webp/v1/crop/x_820,y_150,w_1100,h_930/fill/w_1100,h_930,q_85/photo.jpg", alt: "Hands full of fresh açaí berries", pos: "60% 50%" },
  story: {
    title: "Eduardo and Daniel missed the açaí from home",
    text: [
      "They moved from Brazil to New Zealand in 2018. In Portuguese, missing something you love has its own word: saudade.",
      "In 2025 they opened the trailer, and now they serve açaí the way they grew up with it: thick, cold and ready to pile high.",
    ],
  },
  facts: [
    { title: "In the açaí", text: "Organic açaí, guaraná (cane sugar and guaraná extract), citric acid and natural flavour." },
    { title: "Eating vegan or gluten-free?", text: "The açaí base is vegan and gluten-free. Some sauces and toppings are not, and the granola has oats." },
    { title: "Allergies", text: "Peanuts, tree nuts, gluten, dairy, soy and coconut share the same small kitchen. Tell the team before you order." },
  ],
  factsUrl: "https://www.purplevibes.co.nz/nutrition-information",
  rig: {
    img: media("4844d3c0de8444d384646c4663ec7b43~mv2.jpg", null, 1881, 1028), w: 1881, h: 1028, view: "28 30 1816 1000",
    body: "M296 92 445 42 458 35 480 36 1800 100 1836 106 1836 300 1829 858 1530 869 1531 898 1521 899 1490 850 1300 870 1225 862 1060 860 1020 923 1006 923 1016 881 478 915 445 916 400 921 130 926 34 824 34 815 70 812 74 347 293 346 291 234 48 237 38 233 38 217 294 208Z",
    tyres: [[1144, 917, 101, 109], [1404, 905, 97, 104]],
    rims: [[1147, 920, 63, 70], [1407, 905, 60, 67]],
  },
  events: ["Birthday", "Work event", "School fair", "Sports day", "Festival or market", "Something else"],
  eventText: "The trailer arrives with the full setup. You choose the menu and the portions with Eduardo and Daniel.",
  phone: "020 4060 8009", tel: "+642040608009", email: "info@purplevibes.co.nz", area: "Auckland",
};
