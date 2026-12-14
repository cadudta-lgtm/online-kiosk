// Seção Vehicles (Kiosk Motors): listas fixas, validação da placa NZ e links das checagens oficiais.
// Fontes oficiais (pesquisadas em dez/2026):
// - NZTA "Check expiry": validade do rego e do último WoF/CoF pela placa (grátis).
// - NZ Police: checagem de veículo roubado pela placa (grátis).
// - Rightcar (NZTA): nota de segurança, consumo e emissões pela placa (grátis).
// - CarJam: relatório básico grátis (WoF, rego, dados básicos); relatórios completos são pagos.
// - PPSR (Companies Office): se há dinheiro devido sobre o carro. Custa NZ$2,30 por busca.
// - Motor Vehicle Traders Register (MBIE): confere se o vendedor é trader registrado (grátis).

export const VEHICLES_SLUG = "vehicles";

export const MAKES: Record<string, string[]> = {
  Toyota: ["Aqua", "Camry", "C-HR", "Corolla", "Corolla Cross", "Estima", "Hiace", "Highlander", "Hilux", "Land Cruiser", "Land Cruiser Prado", "Prius", "RAV4", "Vitz", "Wish", "Yaris", "Yaris Cross", "86"],
  Mazda: ["Atenza", "Axela", "BT-50", "CX-3", "CX-30", "CX-5", "CX-8", "CX-9", "CX-60", "Demio", "Mazda2", "Mazda3", "Mazda6", "MX-5"],
  Nissan: ["Dualis", "Juke", "Leaf", "Navara", "Note", "Pathfinder", "Qashqai", "Serena", "Skyline", "Tiida", "X-Trail"],
  Honda: ["Accord", "City", "Civic", "CR-V", "Fit", "HR-V", "Jazz", "Odyssey", "Stream", "Vezel"],
  Ford: ["Escape", "Everest", "Falcon", "Fiesta", "Focus", "Mondeo", "Mustang", "Ranger", "Territory", "Transit"],
  Mitsubishi: ["ASX", "Eclipse Cross", "Lancer", "Mirage", "Outlander", "Pajero", "Pajero Sport", "Triton"],
  Suzuki: ["Baleno", "Ignis", "Jimny", "S-Cross", "Swift", "Vitara"],
  Subaru: ["Forester", "Impreza", "Legacy", "Levorg", "Outback", "WRX", "XV"],
  Hyundai: ["Elantra", "i20", "i30", "Ioniq", "Ioniq 5", "Kona", "Santa Fe", "Tucson"],
  Kia: ["Cerato", "EV6", "Niro", "Picanto", "Rio", "Seltos", "Sorento", "Sportage", "Stonic"],
  Volkswagen: ["Amarok", "Golf", "ID.4", "Passat", "Polo", "T-Cross", "T-Roc", "Tiguan", "Touareg", "Transporter"],
  Holden: ["Astra", "Barina", "Captiva", "Colorado", "Commodore", "Cruze", "Trax"],
  BMW: ["1 Series", "3 Series", "5 Series", "i3", "iX", "X1", "X3", "X5"],
  "Mercedes-Benz": ["A-Class", "C-Class", "E-Class", "GLA", "GLC", "GLE", "Sprinter", "Vito"],
  Audi: ["A1", "A3", "A4", "A6", "Q2", "Q3", "Q5", "Q7", "e-tron"],
  Lexus: ["CT", "ES", "IS", "NX", "RX", "UX"],
  Tesla: ["Model 3", "Model S", "Model X", "Model Y"],
  BYD: ["Atto 3", "Dolphin", "Seal", "Shark", "Sealion 7"],
  MG: ["MG3", "MG4", "HS", "ZS", "ZS EV"],
  Isuzu: ["D-Max", "MU-X"],
  "Land Rover": ["Defender", "Discovery", "Discovery Sport", "Range Rover", "Range Rover Evoque", "Range Rover Sport"],
  Jeep: ["Cherokee", "Compass", "Grand Cherokee", "Wrangler"],
  Volvo: ["EX30", "XC40", "XC60", "XC90"],
  Skoda: ["Fabia", "Kodiaq", "Octavia", "Superb"],
  Peugeot: ["208", "2008", "308", "3008", "5008"],
  "GWM / Haval": ["Cannon", "H6", "Jolion", "Ora"],
  "LDV": ["D90", "Deliver 9", "eT60", "T60"],
  SsangYong: ["Korando", "Musso", "Rexton"],
  Other: [],
};

export const BODY_TYPES = [
  ["HATCHBACK", "Hatchback"], ["SEDAN", "Sedan"], ["SUV", "SUV"], ["UTE", "Ute"], ["STATION_WAGON", "Station wagon"],
  ["VAN", "Van"], ["PEOPLE_MOVER", "People mover"], ["COUPE", "Coupe"], ["CONVERTIBLE", "Convertible"], ["CAB_CHASSIS", "Cab chassis"],
] as const;
export const TRANSMISSIONS = [["AUTOMATIC", "Automatic"], ["MANUAL", "Manual"]] as const;
export const FUELS = [
  ["PETROL", "Petrol"], ["DIESEL", "Diesel"], ["HYBRID", "Hybrid"], ["PLUGIN_HYBRID", "Plug-in hybrid"], ["ELECTRIC", "Electric"], ["LPG", "LPG"],
] as const;
export const DRIVES = [["2WD", "2WD"], ["4WD", "4WD"], ["AWD", "AWD"]] as const;
export const IMPORT_HISTORY = [["NZ_NEW", "NZ new"], ["IMPORTED", "Imported"]] as const;
export const SELLER_TYPES = [["PRIVATE", "Private seller"], ["TRADER", "Registered motor vehicle trader"]] as const;

export const REGIONS = [
  ["NORTHLAND", "Northland"], ["AUCKLAND", "Auckland"], ["WAIKATO", "Waikato"], ["BAY_OF_PLENTY", "Bay of Plenty"],
  ["GISBORNE", "Gisborne"], ["HAWKES_BAY", "Hawke's Bay"], ["TARANAKI", "Taranaki"], ["MANAWATU_WHANGANUI", "Manawatū-Whanganui"],
  ["WELLINGTON", "Wellington"], ["TASMAN", "Tasman"], ["NELSON", "Nelson"], ["MARLBOROUGH", "Marlborough"],
  ["WEST_COAST", "West Coast"], ["CANTERBURY", "Canterbury"], ["OTAGO", "Otago"], ["SOUTHLAND", "Southland"],
] as const;

export const FEATURES = [
  "Reversing camera", "Parking sensors", "Cruise control", "Adaptive cruise control", "Apple CarPlay / Android Auto", "Bluetooth",
  "Sat nav", "Keyless entry", "Push-button start", "Leather seats", "Heated seats", "Sunroof", "Alloy wheels", "Tow bar",
  "Roof rails", "Lane keep assist", "Blind spot monitor", "Autonomous emergency braking", "360° camera", "Climate control",
  "Third row seats", "Canopy / tonneau cover",
] as const;

type Pair = readonly (readonly [string, string])[];
export const labelOf = (list: Pair, value?: string | null) => list.find(([v]) => v === value)?.[1] ?? value ?? "";
export const values = (list: Pair) => list.map(([v]) => v) as [string, ...string[]];

/** Placa da NZ: até 6 letras/números (padrão ABC123 ou personalizada). Retorna sem espaços, em maiúsculas. */
export function normalisePlate(raw: string) {
  const p = raw.toUpperCase().replace(/[\s-]/g, "");
  return /^[A-Z0-9]{1,6}$/.test(p) && /[A-Z]/.test(p) ? p : null;
}

/** VIN de 17 caracteres (sem I, O, Q) ou número de chassi japonês (ex.: NZE161-1234567). */
export function normaliseVin(raw: string) {
  const v = raw.toUpperCase().replace(/\s/g, "");
  if (!v) return "";
  if (/^[A-HJ-NPR-Z0-9]{17}$/.test(v)) return v;
  if (/^[A-Z0-9]{2,8}-?\d{5,8}$/.test(v)) return v;
  return null;
}

/** Nº de registered motor vehicle trader (MBIE): M + 6 dígitos. */
export function normaliseTrader(raw: string) {
  const t = raw.toUpperCase().replace(/\s/g, "");
  return /^M\d{6}$/.test(t) ? t : null;
}

/** Placa parcialmente escondida para quem não entrou (ex.: AB••23). */
export const maskPlate = (p: string) => p[0] + "•".repeat(Math.max(2, p.length - 1));

/** Situação de uma validade (WoF ou rego) informada pelo vendedor. */
export function expiryStatus(d?: Date | null, now = new Date()) {
  if (!d) return { tone: "unknown" as const, text: "Not provided" };
  const days = Math.floor((d.getTime() - now.getTime()) / 864e5);
  const date = d.toLocaleDateString("en-NZ", { day: "numeric", month: "short", year: "numeric" });
  if (days < 0) return { tone: "bad" as const, text: `Expired ${date}` };
  if (days <= 30) return { tone: "warn" as const, text: `Expires ${date}` };
  return { tone: "good" as const, text: `Valid until ${date}` };
}

export const CHECKS = {
  nzta: "https://www.nzta.govt.nz/check-wof",
  police: "https://www.police.govt.nz/can-you-help-us/stolen-vehicles",
  rightcar: "https://rightcar.govt.nz/",
  carjam: (plate: string) => `https://www.carjam.co.nz/car/?plate=${encodeURIComponent(plate)}`,
  ppsr: "https://ppsr.companiesoffice.govt.nz/help-centre/searching-the-ppsr/motor-vehicle-search/",
  traders: "https://app.mbieregisters.govt.nz/mvtr/ui/start/searchTheRegister",
  cinGuide: "https://www.comcom.govt.nz/business/your-obligations-as-a-business/consumer-information-standards/used-motor-vehicles",
  buyingGuide: "https://www.govt.nz/browse/transport/buying-a-vehicle/buying-a-used-car/",
  changeOwner: "https://www.nzta.govt.nz/vehicles/buying-and-selling-a-vehicle/",
} as const;

/** Título automático: "2019 Toyota Corolla GX Hybrid". */
export const vehicleTitle = (v: { year: number; make: string; model: string; variant?: string | null }) =>
  [v.year, v.make, v.model, v.variant].filter(Boolean).join(" ");

export const formatKm = (km: number) => `${km.toLocaleString("en-NZ")} km`;

/** Faixa de preço de carros parecidos (mesma marca/modelo, ano ±2): para o selo "Good price". */
export function priceGuide(price: number, similar: number[]) {
  if (similar.length < 3) return null;
  const s = [...similar].sort((a, b) => a - b);
  const median = s[Math.floor(s.length / 2)];
  const diff = (price - median) / median;
  const label = diff <= -0.1 ? "Great price" : diff <= 0.03 ? "Good price" : diff <= 0.15 ? "Fair price" : "Above market";
  return { median, count: s.length, label, tone: diff <= 0.03 ? "good" : diff <= 0.15 ? "fair" : "high" };
}

/** Preço de carro sem centavos: $22,990 */
export const formatCarPrice = (cents: number) =>
  (cents / 100).toLocaleString("en-NZ", { style: "currency", currency: "NZD", maximumFractionDigits: 0, minimumFractionDigits: 0 });
