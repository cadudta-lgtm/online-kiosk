// Hamburgueria do sul do Brasil (tema "pampa"): dados da Gaucho Burger & Grill, de Otatara (Invercargill).
// Pratos, telefone, dias e a maior parte das fotos: página deles no TripAdvisor (as outras fotos: Localista). Ingredientes dos smash: cardápio fotografado, postado em ago/2024. História: Otago Daily Times, 10/mar/2022. Confirmar tudo com o cliente.

export type Shot = { img: string; alt: string; pos?: string };
export type Dish = { ad: string; name: string; text: string; shot?: Shot; big?: boolean; wide?: boolean }; // big, wide: dois terços e metade da linha; ad: título do anúncio; sem shot, o prato aparece só com texto
/** Uma camada do hambúrguer desenhado. A ordem é de cima para baixo. */
export type Layer = { kind: "top" | "egg" | "cheese" | "bacon" | "chorizo" | "beef" | "base"; name: string };
export type Pampa = {
  scene: { img: string; sm: string; alt: string }; // paisagem atrás da página inteira; sm: recorte em pé, para o celular
  place: string; days: string; nights: number[];   // nights: dias da semana em que abre (0 = domingo)
  xis: { title: string; text: string[]; layers: Layer[] };
  sauce: { title: string; text: string; shots: Shot[] };
  menuTitle: string; menuText: string; dishes: Dish[];
  story: { title: string; text: string[]; shot?: Shot; source: { label: string; url: string } };
  visit: { title: string; text: string; address: string; map: string; shot?: Shot };
  reviews: string;
  phone: string; tel: string; email: string;
};

const horses = "https://images.unsplash.com/photo-1723750599301-fee00405eaff"; // foto de Cemrecan Yurtman, licença gratuita da Unsplash

/** Fotos da própria Gaucho. Trocar pelos originais quando o cliente mandar. */
const ta = (id: string) => `https://dynamic-media-cdn.tripadvisor.com/media/photo-o/${id}.jpg`;
const loc = (id: number) => `https://images.localista.com.au/eatingout/${id}_lrg.jpg`;

export const GAUCHO: Pampa = {
  scene: { img: `${horses}?w=2400&q=80&auto=format`, sm: `${horses}?w=1100&h=1500&fit=crop&crop=focalpoint&fp-x=.56&fp-y=.5&q=78&auto=format`, alt: "Horses walking across open country with a huge sun setting behind them" },
  place: "Otatara, Invercargill",
  days: "Friday and Saturday evenings",
  nights: [5, 6],
  xis: {
    title: "In Porto Alegre, a burger is called a xis",
    text: [
      "Say it \u201csheesh\u201d. It\u2019s how the word \u201ccheese\u201d sounds in southern Brazil, and there it means a burger with far more inside than cheese.",
      "The Gaucho is Mauricio\u2019s version of the one from home.",
    ],
    layers: [
      { kind: "top", name: "Bun" }, { kind: "egg", name: "Egg" }, { kind: "bacon", name: "Bacon" }, { kind: "chorizo", name: "Chorizo" },
      { kind: "cheese", name: "Cheese" }, { kind: "beef", name: "Beef" }, { kind: "base", name: "Bun" },
    ],
  },
  menuTitle: "What\u2019s on the grill",
  menuText: "Tap what you want and we\u2019ll put your order in one message.",
  dishes: [
    { ad: "The Gaucho", name: "The Gaucho", text: "The big one: beef, bacon, chorizo, egg and cheese.", big: true, shot: { img: ta("23/5b/4e/b8/caption"), alt: "The Gaucho burger in a flat toasted bun, with slices of chorizo falling out of the side", pos: "50% 40%" } },
    { ad: "Double smash with salad", name: "Double smash with salad", text: "Two smashed patties, American cheese, tomato chutney, tomato and lettuce.", shot: { img: ta("23/5b/24/a0/double-smash-burger-15"), alt: "Double smash burger with melted cheese, tomato and lettuce", pos: "50% 45%" } },
    { ad: "Chorip\u00e1n", name: "Chorip\u00e1n", text: "Grilled chorizo in bread, the street food of the south.", wide: true, shot: { img: ta("23/5b/6b/39/choripan-left-and-gaucho"), alt: "Chorip\u00e1n topped with pink pickled onion, on the grill", pos: "4% 50%" } },
    { ad: "Pulled pork burger", name: "Pulled pork", text: "With grilled pineapple, cream cheese and pickled onion.", wide: true, shot: { img: ta("23/5b/3b/62/pulled-pork-burger-with"), alt: "Pulled pork burger beside jars of pickled onion and chimichurri", pos: "50% 80%" } },
    { ad: "The original smash", name: "The original smash", text: "Smashed beef, American cheese, gherkins and our original sauce." },
    { ad: "Double original smash", name: "Double original smash", text: "The same, with two patties." },
    { ad: "Smash with salad", name: "Smash with salad", text: "One patty, with tomato chutney, tomato and lettuce." },
    { ad: "Vegetarian burger", name: "Vegetarian", text: "Ask us what\u2019s in it tonight." },
    { ad: "Nachos", name: "Nachos", text: "To share, if you feel like sharing." },
    { ad: "Fries", name: "Fries", text: "Hot, on the side." },
  ],
  sauce: {
    title: "Chimichurri, from scratch",
    text: "Parsley, garlic, red onion and fresh chilli, in a jar by the grill.",
    shots: [
      { img: loc(666487), alt: "Two chorizos smoking on the hot plate", pos: "50% 50%" },
      { img: loc(666485), alt: "A jar of green chimichurri with red chilli", pos: "50% 50%" },
      { img: loc(666483), alt: "Parsley, red onions, garlic and red chillies on a board", pos: "60% 50%" },
    ],
  },
  story: {
    title: "A mechanic who missed the street food back home",
    text: [
      "Mauricio Tesche came from Brazil to Southland and worked full time as a mechanic. What he couldn\u2019t find here was the street food he grew up with.",
      "So in February 2022 he opened a small food trailer in Otatara, to bring something new and different to Invercargill.",
    ],
    shot: { img: ta("23/5b/25/23/tiny-food-trailer-big"), alt: "The trailer lit up at dusk, with two people cooking inside", pos: "0% 50%" },
    source: { label: "Read it in the Otago Daily Times", url: "https://www.odt.co.nz/news/southland/food-and-trucks-a-good-mix-u07a10n4" },
  },
  visit: {
    title: "Look for the white trailer",
    text: "Hours and parking spot can change, so call before you drive out.",
    address: "Corner of Dunns Road and Marama Avenue South, Otatara",
    map: "https://www.google.com/maps/dir/?api=1&destination=Dunns+Road+%26+Marama+Avenue+South%2C+Otatara%2C+Invercargill",
    shot: { img: loc(666489), alt: "The white Gaucho trailer with its logo and the word Burgers on the side", pos: "50% 50%" },
  },
  reviews: "https://www.tripadvisor.co.nz/Restaurant_Review-g255120-d24048538-Reviews-Gaucho_Burger_Grill-Invercargill_Murihiku_Southland_South_Island.html",
  phone: "022 472 8771", tel: "+64224728771", email: "gauchoburgerandgrill@gmail.com",
};
