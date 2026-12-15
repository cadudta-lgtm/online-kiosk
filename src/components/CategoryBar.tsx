import Link from "next/link";
import {
  Backpack, Baby, CarFront, BookOpen, BriefcaseBusiness, Camera, Flower2, Gamepad2, Handbag, LayoutGrid, PawPrint,
  Printer, Puzzle, ChefHat, HeartPulse, PartyPopper, HardHat, SprayCan, Sprout, Building2, GraduationCap, Plane, Aperture, MonitorSmartphone, Car, Scissors, Shirt, Smartphone, Sofa, Tent, Volleyball, Wrench, type LucideIcon,
} from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { getI18n } from "@/lib/i18n/server";
import { catLabel } from "@/lib/i18n/translate";

// Ícones de linha fina (biblioteca Lucide, licença ISC) dentro de círculos em tons pastel.
const ICONS: Record<string, LucideIcon> = {
  vehicles: CarFront, services: BriefcaseBusiness, women: Handbag, men: Shirt, electronics: Smartphone, toys: Puzzle, gaming: Gamepad2,
  bags: Backpack, home: Sofa, vintage: Camera, beauty: Flower2, kids: Baby, sports: Volleyball, handmade: Scissors,
  office: Printer, pets: PawPrint, outdoor: Tent, tools: Wrench, books: BookOpen,
  food: ChefHat, health: HeartPulse, events: PartyPopper, trades: HardHat, cleaning: SprayCan, garden: Sprout, realestate: Building2,
  education: GraduationCap, travel: Plane, photo: Aperture, digital: MonitorSmartphone, autoservice: Car,
};

function Item({ href, name, Icon }: { href: string; name: string; Icon: LucideIcon }) {
  return (
    <Link href={href}>
      <span className="cat-ico"><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></span>
      <span>{name}</span>
    </Link>
  );
}

export async function CategoryBar() {
  const { t } = await getI18n();
  return (
    <nav className="catbar" aria-label={t("cat.bar")}>
      {CATEGORIES.map((c) => <Item key={c.slug} href={c.slug === "vehicles" ? "/vehicles" : `/category/${c.slug}`} name={catLabel(t, c.slug, c.name)} Icon={ICONS[c.slug] ?? LayoutGrid} />)}
      <Item href="/search" name={t("cat.viewAll")} Icon={LayoutGrid} />
    </nav>
  );
}
