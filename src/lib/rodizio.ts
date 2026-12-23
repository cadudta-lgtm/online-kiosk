// Churrascaria de rodízio (tema "churrasco"). Textos, cardápio e horários de tudobem.nz, conferidos em 24/dez/2026.
import type { Shifts } from "./storefronts";

/** Pedaço de uma foto grande: tamanho do arquivo e a parte que tem de aparecer (x, y, largura, altura). */
export type Cut = { w: number; h: number; box: [number, number, number, number] };
export type Shot = { img: string; sm?: string; alt: string; pos?: string; mpos?: string; cut?: Cut };
export type Dish = { en: string; pt: string };
export type Rodizio = {
  stage: Shot[];         // capa: o mesmo canto da sala, com um espeto diferente em cada foto
  steps: (Shot & { text: string })[];
  menus: { id: string; name: string; list: Dish[]; photo: Shot }[]; // o que vem no espeto, por cardápio
  sides: { list: Dish[]; photo: Shot };
  sweets: { ad: string; pt: string }[]; // nome do anúncio de cada sobremesa: a foto vem dele
  drinks: Shot;
  event: Shot & { title: string; text: string; email: string };
  fire: Record<"ribs" | "embers" | "steak" | "grill" | "flames", Shot>; // fundo de cada parte da página: fogo de chão, brasa, carne na grelha e labaredas
  minutes: number;       // duração do serviço
  shifts: Shifts;
  hours: { days: string; times: string[] }[];
  bookUrl: string;
  giftUrl: string;
  order: { url: string; title: string; text: string };
  address: string;
  map: string;
  phone: string;
  tel: string;
  fares: { ad: string; label: string }[]; // conta da mesa na página de preços; ad: nome do anúncio com o preço
};

const up = (path: string) => `https://tudobem.nz/wp-content/uploads/${path}`;
const free = (id: string): Shot => ({ img: `https://images.unsplash.com/photo-${id}?w=2048&q=75&auto=format`, sm: `https://images.unsplash.com/photo-${id}?w=1024&q=70&auto=format`, alt: "" });
const d = (en: string, pt: string): Dish => ({ en, pt });

export const TUDO_BEM: Rodizio = {
  stage: [
    { img: up("2021/02/3.jpg"), sm: up("2021/02/3-1024x640.jpg"), alt: "Sliced picanha on a skewer at the table, with sauces and a caipirinha, in the busy dining room", pos: "20% 50%", mpos: "16% 50%" },
    { img: up("2021/02/5.jpg"), sm: up("2021/02/5-1024x640.jpg"), alt: "Thick steaks on a double skewer, with sauces and drinks on the table", pos: "20% 50%", mpos: "22% 50%" },
    { img: up("2021/02/4.jpg"), sm: up("2021/02/4-1024x640.jpg"), alt: "A whole cut of beef on a skewer, resting on its iron stand", pos: "20% 50%", mpos: "20% 50%" },
  ],
  steps: [
    { img: up("2021/01/Meat6-800x1132.jpg"), alt: "A skewer of browned meat arriving at a table set with cheese bread and sauces", text: "A passador brings each skewer straight from the open barbecue and tells you the cut." },
    { img: up("2021/01/Meat9-800x1132.jpg"), alt: "A knife slicing meat from the skewer", text: "You nod. They slice the browned outside right onto your plate." },
    { img: up("2021/01/7-1024x1024.jpg"), alt: "Slices of beef, pink in the middle", text: "It is all you can eat, so say yes as often as you like." },
    { img: up("2021/01/picanha-1-1365x2048.jpg"), alt: "The green and yellow signal on the table, behind the cheese bread", cut: { w: 1365, h: 2048, box: [90, 970, 620, 830] }, text: "Need a break? Flip the signal to amber. Back to green, and the skewers return." },
  ],
  menus: [
    {
      id: "churrasco", name: "Churrasco",
      list: [d("Beef rump cap", "picanha"), d("Beef rump", "alcatra"), d("Pork scotch", "copa lombo"), d("Pork sausages", "linguiça de porco"), d("Chicken thigh cutlets", "sobrecoxa de frango"), d("Chicken hearts", "coração de frango"), d("Lamb leg", "pernil de cordeiro"), d("Garlic bread", "pão de alho"), d("Pineapple", "abacaxi")],
      photo: { img: up("2021/01/picanha-1-1365x2048.jpg"), alt: "Picanha on the skewer, sliced at the top", cut: { w: 1365, h: 2048, box: [520, 0, 700, 1500] } },
    },
    {
      id: "vegetarian", name: "Vegetarian",
      list: [d("Kūmara", "batata doce"), d("Cauliflower", "couve-flor"), d("Pumpkin", "abóbora"), d("Halloumi", "queijo coalho"), d("Mushroom", "cogumelo"), d("Garlic bread", "pão de alho"), d("Pineapple", "abacaxi")],
      photo: { img: up("2021/01/Meat8.jpg"), alt: "Garlic bread on the skewer", pos: "80% 40%" },
    },
  ],
  sides: {
    list: [d("Cheese bread", "pão de queijo"), d("Rice", "arroz branco"), d("Black beans", "feijão preto"), d("Crispy kale", "couve crocante"), d("Tomato salsa", "molho à campanha"), d("Chimichurri", "molho chimichurri"), d("Cassava flour", "farofa"), d("Potato salad", "salada de batata"), d("Coleslaw", "salada de repolho"), d("Seasoned fries", "batatas fritas temperadas"), d("Fried banana", "banana frita")],
    photo: { img: up("2021/01/picanha-1-1365x2048.jpg"), alt: "Cheese bread, chimichurri and farofa on the table", cut: { w: 1365, h: 2048, box: [90, 1060, 700, 620] } },
  },
  sweets: [{ ad: "Brazilian flan", pt: "pudim de leite" }, { ad: "Chocolate truffle", pt: "brigadeiro" }, { ad: "Passionfruit cheesecake", pt: "cheesecake de maracujá" }],
  drinks: { img: up("2026/06/Tudo-Bem-Low-Res-44-2048x1365.jpg"), sm: up("2026/06/Tudo-Bem-Low-Res-44-1024x683.jpg"), alt: "Five cocktails lined up on the wooden bar", pos: "60% 50%" },
  event: {
    img: up("2026/06/Tudo-Bem-Venue-Low-Res-22-2048x1365.jpg"), sm: up("2026/06/Tudo-Bem-Venue-Low-Res-22-1024x683.jpg"), alt: "The dining room, with a yellow bench along a wall painted with the Brazilian flag and tropical leaves", pos: "50% 60%",
    title: "Bring the whole crowd", text: "Birthdays, work dos, family reunions. The team looks after the churrasco and the caipirinhas, so you can look after your guests.", email: "richard@patronsbrewing.co.nz",
  },
  // ribs é do site deles; as outras são gratuitas, do Unsplash
  fire: {
    ribs: { img: up("2020/11/Churrasco-Gaucho-2048x1366.jpg"), sm: up("2020/11/Churrasco-Gaucho-1024x683.jpg"), alt: "", pos: "50% 55%", mpos: "17% 50%" },
    embers: { ...free("1606133261539-5eb690ae1248"), pos: "50% 72%" },
    steak: { ...free("1558030089-02acba3c214e"), pos: "14% 50%", mpos: "46% 50%" },
    grill: { ...free("1526213174737-acd9757c6bf3"), pos: "78% 50%", mpos: "56% 50%" },
    flames: { ...free("1568309315444-799f37a7fb6a"), pos: "50% 50%" },
  },
  minutes: 90,
  shifts: { 5: [[1020, 1320]], 6: [[720, 930], [1020, 1320]] },
  hours: [{ days: "Friday", times: ["5pm to 10pm"] }, { days: "Saturday", times: ["12pm to 3:30pm", "5pm to 10pm"] }],
  bookUrl: "https://bookings.nowbookit.com/?accountid=c6274ce8-7522-4073-998a-ab9587fe8ede&venueid=7883&theme=light&colors=hex,f9a825",
  giftUrl: "https://giftcards.nowbookit.com/cards?accountid=c6274ce8-7522-4073-998a-ab9587fe8ede&venueid=7883&theme=light&accent=255,193,7",
  order: { url: "https://online.posbiz.co.nz/street-food-on-hood/menus", title: "Eat it at home", text: "Brazilian finger food and tapas for pick-up or delivery, ordered through Street Food on Hood." },
  address: "29 Hood Street, Hamilton",
  map: "https://www.google.com/maps/search/?api=1&query=Tudo+Bem+29+Hood+Street+Hamilton",
  phone: "021 896 435",
  tel: "+6421896435",
  fares: [
    { ad: "All-you-can-eat churrasco", label: "Adults, churrasco" },
    { ad: "All-you-can-eat vegetarian churrasco", label: "Adults, vegetarian" },
    { ad: "Kids' churrasco, 5 to 15 years", label: "Kids 5 to 15, churrasco" },
    { ad: "Kids' vegetarian churrasco, 5 to 15 years", label: "Kids 5 to 15, vegetarian" },
  ],
};
