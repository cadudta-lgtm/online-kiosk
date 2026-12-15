// Estrutura da página profissional de cada loja Business, por segmento (Store.segment = slug da categoria).
// Menus e submenus filtram o catálogo da loja por palavras-chave (?q=), sem mudar o banco.

export type SubItem = { label: string; q: string };
export type MenuItem = { label: string; items: SubItem[] };
export type Feature = { icon: string; label: string };
export type Storefront = {
  kicker: string;        // linha pequena acima do título
  headline: string;      // título padrão (o vendedor pode trocar pela descrição)
  sub: string;           // frase de apoio
  noun: string;          // "dishes", "products", "services"...
  cta: string;           // botão principal do topo
  features: Feature[];   // 4 destaques com ícone Phosphor
  menus: MenuItem[];     // 2 menus com submenus
  band: { kicker: string; title: string; button: string; badge: string };
};

const s = (label: string, q?: string): SubItem => ({ label, q: q ?? label.toLowerCase() });

const DEFAULT: Storefront = {
  kicker: "Local business · Verified on Kiosk",
  headline: "Quality you can count on",
  sub: "Browse what we offer and chat with us straight here on Kiosk.",
  noun: "listings",
  cta: "Chat with us",
  features: [
    { icon: "SealCheck", label: "Verified seller" },
    { icon: "ChatsCircle", label: "Fast replies" },
    { icon: "MapPin", label: "Local to you" },
    { icon: "Handshake", label: "Fair deals" },
  ],
  menus: [
    { label: "Shop", items: [s("New in", "new"), s("Best sellers", "best"), s("On sale", "sale")] },
    { label: "Services", items: [s("Book a service", "service"), s("Quotes", "quote")] },
  ],
  band: { kicker: "Make it easy", title: "Great service\nfor great people", button: "Start a chat", badge: "Verified\non Kiosk" },
};

export const STOREFRONTS: Record<string, Partial<Storefront>> = {
  services: {
    kicker: "Professional services · Fully insured",
    headline: "Expert help, made simple",
    sub: "Reliable local professionals for your home and business.",
    noun: "services",
    cta: "Get a quote",
    features: [
      { icon: "Certificate", label: "Qualified team" },
      { icon: "CalendarCheck", label: "Easy booking" },
      { icon: "ShieldCheck", label: "Insured work" },
      { icon: "Clock", label: "On-time service" },
    ],
    menus: [
      { label: "Services", items: [s("Home services", "home"), s("Business services", "business"), s("Repairs", "repair"), s("Installation", "install"), s("Maintenance", "maint")] },
      { label: "Plans & pricing", items: [s("Free quote", "quote"), s("Packages", "package"), s("Emergency call-out", "emergency")] },
    ],
    band: { kicker: "Book with confidence", title: "Quality work\nyou can trust", button: "Request a quote", badge: "Fast\nfree quotes" },
  },
  women: {
    kicker: "New season · Curated fashion",
    headline: "Style that feels like you",
    sub: "Clothing, shoes and accessories picked with care.",
    noun: "styles",
    cta: "Shop now",
    features: [
      { icon: "Sparkle", label: "New arrivals" },
      { icon: "TShirt", label: "Curated pieces" },
      { icon: "Ruler", label: "Size help" },
      { icon: "Package", label: "Pickup or delivery" },
    ],
    menus: [
      { label: "Clothing", items: [s("Dresses", "dress"), s("Tops", "top"), s("Jeans & pants", "jean"), s("Jackets & coats", "jacket"), s("Activewear", "active")] },
      { label: "Shoes & accessories", items: [s("Shoes", "shoe"), s("Bags", "bag"), s("Jewellery", "jewel"), s("Sunglasses", "sunglass")] },
    ],
    band: { kicker: "Make it yours", title: "Fresh looks\nfor every moment", button: "Ask about sizes", badge: "New\nthis week" },
  },
  men: {
    kicker: "Menswear · Quality basics",
    headline: "Look sharp, every day",
    sub: "Clothing, shoes and accessories for every occasion.",
    noun: "styles",
    cta: "Shop now",
    features: [
      { icon: "TShirt", label: "Quality fabrics" },
      { icon: "Ruler", label: "Fit advice" },
      { icon: "Tag", label: "Fair prices" },
      { icon: "Package", label: "Pickup or delivery" },
    ],
    menus: [
      { label: "Clothing", items: [s("Shirts", "shirt"), s("T-shirts", "t-shirt"), s("Pants & jeans", "pant"), s("Jackets", "jacket"), s("Suits", "suit")] },
      { label: "Shoes & accessories", items: [s("Shoes", "shoe"), s("Watches", "watch"), s("Belts & wallets", "wallet"), s("Hats", "hat")] },
    ],
    band: { kicker: "Dress to impress", title: "Great style\nfor greater moments", button: "Ask about sizes", badge: "Quality\nguaranteed" },
  },
  electronics: {
    kicker: "Tech · Tested & ready",
    headline: "Tech you can rely on",
    sub: "Phones, laptops and gadgets, checked and ready to go.",
    noun: "devices",
    cta: "Ask a question",
    features: [
      { icon: "SealCheck", label: "Tested devices" },
      { icon: "Wrench", label: "Repairs" },
      { icon: "ShieldCheck", label: "Warranty info" },
      { icon: "Lightning", label: "Fast replies" },
    ],
    menus: [
      { label: "Devices", items: [s("Phones", "phone"), s("Laptops", "laptop"), s("Tablets", "tablet"), s("Audio", "audio"), s("Smart home", "smart")] },
      { label: "Repairs & parts", items: [s("Screen repair", "screen"), s("Batteries", "battery"), s("Chargers & cables", "charg"), s("Accessories", "accessor")] },
    ],
    band: { kicker: "Smart choice", title: "Better tech\nfor better days", button: "Ask about a device", badge: "Checked\n& tested" },
  },
  toys: {
    kicker: "Toys · Fun for all ages",
    headline: "Play starts here",
    sub: "Toys and games that spark imagination.",
    noun: "toys",
    cta: "Shop toys",
    features: [
      { icon: "Smiley", label: "Kid approved" },
      { icon: "ShieldCheck", label: "Safety checked" },
      { icon: "Gift", label: "Gift ideas" },
      { icon: "Package", label: "Pickup or delivery" },
    ],
    menus: [
      { label: "By age", items: [s("Baby & toddler", "baby"), s("3–5 years", "preschool"), s("6–9 years", "kids"), s("10+ years", "teen")] },
      { label: "By type", items: [s("LEGO & building", "lego"), s("Dolls", "doll"), s("Puzzles & games", "puzzle"), s("Outdoor play", "outdoor")] },
    ],
    band: { kicker: "Make it special", title: "Happy kids,\nhappy families", button: "Find a gift", badge: "Gift\nready" },
  },
  gaming: {
    kicker: "Gaming · Level up",
    headline: "Your next level starts here",
    sub: "Consoles, games and accessories for every player.",
    noun: "games",
    cta: "Shop gaming",
    features: [
      { icon: "GameController", label: "Tested consoles" },
      { icon: "Trophy", label: "Top titles" },
      { icon: "Swap", label: "Trade-ins" },
      { icon: "Lightning", label: "Fast replies" },
    ],
    menus: [
      { label: "Consoles", items: [s("PlayStation", "playstation"), s("Xbox", "xbox"), s("Nintendo", "nintendo"), s("PC gaming", "pc")] },
      { label: "Games & gear", items: [s("Games", "game"), s("Controllers", "controller"), s("Headsets", "headset"), s("Retro", "retro")] },
    ],
    band: { kicker: "Game on", title: "More games\nmore fun", button: "Ask about stock", badge: "Tested\n& ready" },
  },
  bags: {
    kicker: "Bags · Carry in style",
    headline: "Bags for every journey",
    sub: "Handbags, backpacks and travel gear that last.",
    noun: "bags",
    cta: "Shop bags",
    features: [
      { icon: "Handbag", label: "Quality materials" },
      { icon: "SealCheck", label: "Authentic brands" },
      { icon: "Airplane", label: "Travel ready" },
      { icon: "Package", label: "Pickup or delivery" },
    ],
    menus: [
      { label: "Bags", items: [s("Handbags", "handbag"), s("Backpacks", "backpack"), s("Totes", "tote"), s("Clutches", "clutch")] },
      { label: "Travel", items: [s("Suitcases", "suitcase"), s("Duffels", "duffel"), s("Wallets", "wallet")] },
    ],
    band: { kicker: "Carry it well", title: "Great bags\nfor greater trips", button: "Ask a question", badge: "Quality\nguaranteed" },
  },
  home: {
    kicker: "Home · Furniture & decor",
    headline: "Make your house a home",
    sub: "Furniture, decor and homeware with character.",
    noun: "pieces",
    cta: "Shop home",
    features: [
      { icon: "Couch", label: "Quality furniture" },
      { icon: "Palette", label: "Styling tips" },
      { icon: "Truck", label: "Delivery options" },
      { icon: "Leaf", label: "Pre-loved & new" },
    ],
    menus: [
      { label: "Rooms", items: [s("Living room", "living"), s("Bedroom", "bed"), s("Kitchen & dining", "kitchen"), s("Outdoor", "outdoor"), s("Office", "office")] },
      { label: "Decor", items: [s("Lighting", "lamp"), s("Rugs", "rug"), s("Art & mirrors", "art"), s("Plants & pots", "plant")] },
    ],
    band: { kicker: "Make it special", title: "Beautiful homes\nfor happy living", button: "Ask about delivery", badge: "Styled\nwith love" },
  },
  vintage: {
    kicker: "Vintage · One of a kind",
    headline: "Timeless finds, told well",
    sub: "Hand-picked vintage and collectables with a story.",
    noun: "finds",
    cta: "Browse finds",
    features: [
      { icon: "Hourglass", label: "Authentic vintage" },
      { icon: "MagnifyingGlass", label: "Hand-picked" },
      { icon: "Diamond", label: "Rare pieces" },
      { icon: "Package", label: "Careful packing" },
    ],
    menus: [
      { label: "Collections", items: [s("Clothing", "cloth"), s("Furniture", "furniture"), s("Vinyl & music", "vinyl"), s("Collectables", "collect")] },
      { label: "Eras", items: [s("60s & 70s", "70"), s("80s", "80"), s("90s", "90"), s("Antiques", "antique")] },
    ],
    band: { kicker: "One of a kind", title: "Old treasures\nfor new stories", button: "Ask about a piece", badge: "Hand\npicked" },
  },
  beauty: {
    kicker: "Beauty · Treat yourself",
    headline: "Feel beautiful, inside and out",
    sub: "Beauty treatments and products you will love.",
    noun: "treatments",
    cta: "Book now",
    features: [
      { icon: "Sparkle", label: "Expert care" },
      { icon: "FlowerLotus", label: "Relaxing space" },
      { icon: "Leaf", label: "Quality products" },
      { icon: "CalendarCheck", label: "Easy booking" },
    ],
    menus: [
      { label: "Treatments", items: [s("Hair", "hair"), s("Nails", "nail"), s("Brows & lashes", "lash"), s("Skin & facials", "facial"), s("Massage", "massage")] },
      { label: "Products", items: [s("Skincare", "skin"), s("Makeup", "makeup"), s("Fragrance", "perfume"), s("Gift sets", "gift")] },
    ],
    band: { kicker: "Treat yourself", title: "Beauty care\nfor every moment", button: "Book an appointment", badge: "Glow\nguaranteed" },
  },
  kids: {
    kicker: "Kids · Little ones, big smiles",
    headline: "Everything for little ones",
    sub: "Clothing, gear and toys for babies and kids.",
    noun: "items",
    cta: "Shop kids",
    features: [
      { icon: "Baby", label: "Baby essentials" },
      { icon: "ShieldCheck", label: "Safety checked" },
      { icon: "TShirt", label: "Kids clothing" },
      { icon: "Gift", label: "Gift ideas" },
    ],
    menus: [
      { label: "Baby", items: [s("Clothing 0–2", "baby"), s("Prams & car seats", "pram"), s("Nursery", "cot"), s("Feeding", "feed")] },
      { label: "Kids", items: [s("Clothing", "cloth"), s("Shoes", "shoe"), s("School", "school"), s("Toys", "toy")] },
    ],
    band: { kicker: "Growing up", title: "Happy kids\nfor happy days", button: "Ask a question", badge: "Safety\nchecked" },
  },
  sports: {
    kicker: "Sports · Train & play",
    headline: "Gear up and get moving",
    sub: "Sports equipment and fitness gear for every level.",
    noun: "gear",
    cta: "Shop gear",
    features: [
      { icon: "Barbell", label: "Fitness gear" },
      { icon: "Trophy", label: "Top brands" },
      { icon: "Bicycle", label: "Bikes & parts" },
      { icon: "Lightning", label: "Fast replies" },
    ],
    menus: [
      { label: "Sports", items: [s("Rugby & football", "rugby"), s("Cricket", "cricket"), s("Tennis", "tennis"), s("Water sports", "surf")] },
      { label: "Fitness & bikes", items: [s("Gym equipment", "gym"), s("Bikes", "bike"), s("Running", "run"), s("Apparel", "apparel")] },
    ],
    band: { kicker: "Game day", title: "Great gear\nfor greater goals", button: "Ask about sizes", badge: "Game\nready" },
  },
  handmade: {
    kicker: "Handmade · Made with love",
    headline: "Crafted by hand, made to last",
    sub: "Unique handmade pieces from a local maker.",
    noun: "creations",
    cta: "Shop handmade",
    features: [
      { icon: "HandHeart", label: "Made by hand" },
      { icon: "Leaf", label: "Natural materials" },
      { icon: "PaintBrush", label: "Custom orders" },
      { icon: "Gift", label: "Gift wrapping" },
    ],
    menus: [
      { label: "Shop", items: [s("Jewellery", "jewel"), s("Ceramics", "ceramic"), s("Candles & soap", "candle"), s("Textiles", "knit"), s("Art & prints", "print")] },
      { label: "Custom", items: [s("Custom orders", "custom"), s("Gifts", "gift"), s("Workshops", "workshop")] },
    ],
    band: { kicker: "Made for you", title: "Handmade gifts\nfor special people", button: "Ask for a custom order", badge: "Made\nby hand" },
  },
  office: {
    kicker: "Office · Work better",
    headline: "Everything for a better workspace",
    sub: "Furniture, tech and supplies for home and office.",
    noun: "products",
    cta: "Shop office",
    features: [
      { icon: "Desk", label: "Office furniture" },
      { icon: "Printer", label: "Tech & printers" },
      { icon: "Briefcase", label: "Business supply" },
      { icon: "Truck", label: "Delivery options" },
    ],
    menus: [
      { label: "Furniture", items: [s("Desks", "desk"), s("Chairs", "chair"), s("Storage", "storage"), s("Meeting rooms", "meeting")] },
      { label: "Supplies", items: [s("Stationery", "station"), s("Printers & ink", "print"), s("Tech", "tech")] },
    ],
    band: { kicker: "Work smarter", title: "Better offices\nfor better work", button: "Ask for a quote", badge: "Business\nready" },
  },
  pets: {
    kicker: "Pets · Happy pets, happy homes",
    headline: "Care your pets deserve",
    sub: "Pet supplies, grooming and services with love.",
    noun: "pet goods",
    cta: "Shop pets",
    features: [
      { icon: "PawPrint", label: "Pet lovers" },
      { icon: "Scissors", label: "Grooming" },
      { icon: "Bone", label: "Treats & food" },
      { icon: "House", label: "Beds & homes" },
    ],
    menus: [
      { label: "Dogs & cats", items: [s("Dogs", "dog"), s("Cats", "cat"), s("Food & treats", "food"), s("Toys", "toy"), s("Beds", "bed")] },
      { label: "Services", items: [s("Grooming", "groom"), s("Walking", "walk"), s("Pet sitting", "sit"), s("Other pets", "bird")] },
    ],
    band: { kicker: "Pets first", title: "Happy pets\nfor happy homes", button: "Book a service", badge: "Pet\napproved" },
  },
  outdoor: {
    kicker: "Outdoor · Explore Aotearoa",
    headline: "Get out there",
    sub: "Camping, hiking and garden gear for the great outdoors.",
    noun: "gear",
    cta: "Shop outdoor",
    features: [
      { icon: "Mountains", label: "Adventure ready" },
      { icon: "Tent", label: "Camping gear" },
      { icon: "Plant", label: "Garden & lawn" },
      { icon: "Sun", label: "All seasons" },
    ],
    menus: [
      { label: "Adventure", items: [s("Camping", "camp"), s("Hiking", "hik"), s("Fishing", "fish"), s("Kayaks & boats", "kayak")] },
      { label: "Garden", items: [s("Lawn & mowers", "mow"), s("Garden tools", "garden"), s("BBQ & outdoor living", "bbq")] },
    ],
    band: { kicker: "Adventure awaits", title: "Great gear\nfor great places", button: "Ask a question", badge: "Adventure\nready" },
  },
  tools: {
    kicker: "Tools · Built for the job",
    headline: "The right tool for every job",
    sub: "Power tools, hand tools and trade equipment.",
    noun: "tools",
    cta: "Shop tools",
    features: [
      { icon: "Wrench", label: "Trade quality" },
      { icon: "Hammer", label: "Hand tools" },
      { icon: "Lightning", label: "Power tools" },
      { icon: "Toolbox", label: "Hire & repair" },
    ],
    menus: [
      { label: "Tools", items: [s("Power tools", "drill"), s("Hand tools", "hand"), s("Measuring", "measur"), s("Storage", "box")] },
      { label: "Trade", items: [s("Building", "build"), s("Electrical", "electr"), s("Plumbing", "plumb"), s("Hire", "hire")] },
    ],
    band: { kicker: "Built to last", title: "Strong tools\nfor big jobs", button: "Ask about a tool", badge: "Trade\nquality" },
  },
  books: {
    kicker: "Books · Stories worth sharing",
    headline: "Your next great read",
    sub: "New and pre-loved books for every reader.",
    noun: "books",
    cta: "Browse books",
    features: [
      { icon: "BookOpen", label: "Great reads" },
      { icon: "GraduationCap", label: "Textbooks" },
      { icon: "Baby", label: "Kids books" },
      { icon: "Recycle", label: "Pre-loved" },
    ],
    menus: [
      { label: "Fiction", items: [s("Novels", "novel"), s("Crime & thriller", "crime"), s("Fantasy & sci-fi", "fantasy"), s("Kids & YA", "kid")] },
      { label: "Non-fiction", items: [s("Textbooks", "textbook"), s("Cooking", "cook"), s("NZ & history", "nz"), s("Self-help", "self")] },
    ],
    band: { kicker: "Keep reading", title: "Good books\nfor great minds", button: "Ask about a title", badge: "Stories\nworth sharing" },
  },
  vehicles: {
    kicker: "Vehicles · Checked & ready",
    headline: "Drive away with confidence",
    sub: "Quality cars, utes and vans from a trusted seller.",
    noun: "vehicles",
    cta: "Book a test drive",
    features: [
      { icon: "Car", label: "Quality vehicles" },
      { icon: "ClipboardText", label: "Vehicle checks" },
      { icon: "Wrench", label: "Serviced" },
      { icon: "Handshake", label: "Fair deals" },
    ],
    menus: [
      { label: "Vehicles", items: [s("Cars", "car"), s("Utes", "ute"), s("Vans", "van"), s("SUVs", "suv"), s("EVs & hybrids", "hybrid")] },
      { label: "Services", items: [s("Trade-ins", "trade"), s("Servicing", "service"), s("WOF", "wof")] },
    ],
    band: { kicker: "Ready to roll", title: "Great cars\nfor greater journeys", button: "Book a test drive", badge: "Checked\n& ready" },
  },
};

export function storefrontFor(segment: string | null | undefined): Storefront {
  return { ...DEFAULT, ...(segment ? STOREFRONTS[segment] : {}) };
}
