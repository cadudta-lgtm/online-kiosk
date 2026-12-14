"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "./db";
import { currentUserId } from "./auth";
import { MAX_PHOTOS, MIN_PHOTOS } from "./categories";
import { isOwnListingPhoto } from "./storage";
import type { FormState } from "./actions";
import {
  BODY_TYPES, DRIVES, FEATURES, FUELS, IMPORT_HISTORY, REGIONS, SELLER_TYPES, TRANSMISSIONS, VEHICLES_SLUG,
  normalisePlate, normaliseTrader, normaliseVin, values, vehicleTitle,
} from "./vehicles";

const thisYear = new Date().getFullYear();
const optInt = (min: number, max: number, msg: string) =>
  z.string().optional().transform((v) => (v ? Number(v.replace(/[\s,]/g, "")) : null))
    .refine((v) => v === null || (Number.isInteger(v) && v >= min && v <= max), msg);
const optDate = z.string().optional().transform((v) => (v ? new Date(v) : null)).refine((d) => d === null || !isNaN(d.getTime()), "Invalid date.");

const schema = z.object({
  plate: z.string().transform((v) => normalisePlate(v) ?? "").refine((v) => v !== "", "Enter the NZ number plate (up to 6 letters/numbers, e.g. ABC123)."),
  vin: z.string().optional().transform((v) => normaliseVin(v ?? "")).refine((v) => v !== null, "The VIN must have 17 characters (or enter the chassis number, e.g. NZE161-1234567).").transform((v) => v || null),
  make: z.string().trim().min(2, "Choose the make."),
  makeOther: z.string().trim().optional(),
  model: z.string().trim().min(1, "Enter the model.").max(40),
  variant: z.string().trim().max(40).optional().transform((v) => v || null),
  year: z.coerce.number().int().min(1950, "Check the year.").max(thisYear + 1, "Check the year."),
  odometerKm: z.string().transform((v) => Number(v.replace(/[\s,km]/gi, ""))).refine((n) => Number.isInteger(n) && n >= 0 && n <= 2_000_000, "Enter the odometer reading in km."),
  bodyType: z.enum(values(BODY_TYPES), { message: "Choose the body type." }),
  transmission: z.enum(values(TRANSMISSIONS), { message: "Choose the transmission." }),
  fuel: z.enum(values(FUELS), { message: "Choose the fuel type." }),
  drive: z.string().optional().transform((v) => (v && values(DRIVES).includes(v) ? v : null)),
  engineCc: optInt(50, 10000, "Engine size in cc (e.g. 1800)."),
  doors: optInt(1, 6, "Doors: 1 to 6."),
  seats: optInt(1, 15, "Seats: 1 to 15."),
  owners: optInt(0, 30, "Number of NZ owners: 0 to 30."),
  rangeKm: optInt(10, 1500, "Range in km (e.g. 400)."),
  fuelEconomy: z.string().optional().transform((v) => (v ? Number(v.replace(",", ".")) : null)).refine((v) => v === null || (v > 0 && v < 40), "Fuel economy in L/100km (e.g. 6.5)."),
  colour: z.string().trim().max(30).optional().transform((v) => v || null),
  importHistory: z.enum(values(IMPORT_HISTORY)),
  wofExpiry: optDate,
  regoExpiry: optDate,
  serviceHistory: z.string().optional().transform((v) => v === "on"),
  region: z.enum(values(REGIONS), { message: "Choose the region." }),
  city: z.string().trim().min(2, "Enter the town or city."),
  price: z.string().transform((v) => v.replace(/[\s,$]/g, "")).pipe(z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid price (e.g. 18990).")),
  description: z.string().trim().min(30, "The description needs at least 30 characters.").max(5000),
  images: z.string(),
  sellerType: z.enum(values(SELLER_TYPES)),
  traderNumber: z.string().optional(),
  cinImages: z.string().optional(),
  declareAccurate: z.literal("on", { errorMap: () => ({ message: "Confirm that the details (including the odometer) are true." }) }),
  declarePrivate: z.string().optional(),
});

export async function createVehicleAd(_: FormState, form: FormData): Promise<FormState> {
  const userId = await currentUserId();
  if (!userId) redirect("/login?next=/vehicles/sell");
  const v = await db.sellerVerification.findUnique({ where: { userId } });
  if (v?.status !== "APPROVED") redirect("/seller/verify");

  const raw = Object.fromEntries(form) as Record<string, string>;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the vehicle details." };
  const d = parsed.data;
  const features = form.getAll("features").map(String).filter((f) => (FEATURES as readonly string[]).includes(f));

  const make = d.make === "Other" ? (d.makeOther ?? "").trim() : d.make;
  if (make.length < 2) return { error: "Enter the make." };

  const own = (s?: string) => [...new Set((s ?? "").split("\n").map((x) => x.trim()).filter((x) => isOwnListingPhoto(x, userId)))];
  const images = own(d.images);
  if (images.length < MIN_PHOTOS) return { error: `Add at least ${MIN_PHOTOS} photos (you added ${images.length}).` };

  // Motor Vehicle Sales Act 2003: quem vende carros como negócio precisa ser registered trader
  // e mostrar o Consumer Information Notice (CIN) na mesma página do anúncio.
  let traderNumber: string | null = null;
  let cinImages: string[] = [];
  if (d.sellerType === "TRADER") {
    traderNumber = normaliseTrader(d.traderNumber ?? "");
    if (!traderNumber) return { error: "Enter your Motor Vehicle Traders Register number (M followed by 6 digits, e.g. M123456)." };
    cinImages = own(d.cinImages);
    if (cinImages.length < 1) return { error: "Registered traders must upload the Consumer Information Notice (CIN) for this vehicle." };
  } else {
    if (d.declarePrivate !== "on") return { error: "Confirm you are selling privately (not in trade). Traders must register with the Motor Vehicle Traders Register." };
    // Presunção da lei: mais de 6 veículos vendidos em 12 meses = trader.
    const sold12m = await db.ad.count({
      where: { sellerId: userId, vehicle: { sellerType: "PRIVATE" }, createdAt: { gte: new Date(Date.now() - 365 * 864e5) } },
    });
    if (sold12m >= 6) return { error: "You've listed 6 vehicles as a private seller in the last 12 months. Under the Motor Vehicle Sales Act you may need to register as a motor vehicle trader. Choose “Registered motor vehicle trader” to continue." };
  }

  // Mesma placa em outro anúncio ativo de outra pessoa: bloqueia (evita golpe com carro alheio).
  const dup = await db.vehicle.findFirst({ where: { plate: d.plate, ad: { status: "ACTIVE" } }, include: { ad: { select: { sellerId: true, id: true } } } });
  if (dup && dup.ad.sellerId !== userId) return { error: "This plate is already listed by another seller. If it's your vehicle, contact us via the Report page." };
  if (dup) return { error: "You already have an active listing for this plate." };

  const category = await db.category.upsert({ where: { slug: VEHICLES_SLUG }, update: {}, create: { slug: VEHICLES_SLUG, name: "Vehicles" } });
  const title = vehicleTitle({ year: d.year, make, model: d.model, variant: d.variant });

  const ad = await db.ad.create({
    data: {
      kind: "PRODUCT",
      title,
      description: d.description,
      priceCents: Math.round(Number(d.price) * 100),
      condition: d.odometerKm < 100 ? "NEW" : "USED",
      city: d.city,
      images: images.slice(0, MAX_PHOTOS),
      sellerId: userId,
      categoryId: category.id,
      vehicle: {
        create: {
          plate: d.plate, vin: d.vin, make, model: d.model, variant: d.variant, year: d.year, odometerKm: d.odometerKm,
          bodyType: d.bodyType, transmission: d.transmission, fuel: d.fuel, drive: d.drive, engineCc: d.engineCc,
          doors: d.doors, seats: d.seats, owners: d.owners, colour: d.colour,
          rangeKm: d.fuel === "ELECTRIC" || d.fuel === "PLUGIN_HYBRID" ? d.rangeKm : null,
          fuelEconomy: d.fuelEconomy, importHistory: d.importHistory, wofExpiry: d.wofExpiry, regoExpiry: d.regoExpiry,
          serviceHistory: d.serviceHistory, features, region: d.region, sellerType: d.sellerType, traderNumber, cinImages,
        },
      },
    },
  });
  redirect(`/listing/${ad.id}`);
}
