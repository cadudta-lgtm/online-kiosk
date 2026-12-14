import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { VehicleForm } from "./VehicleForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sell your vehicle · Kiosk Motors" };

export default async function SellVehiclePage() {
  const userId = await currentUserId();
  if (!userId) redirect("/login?next=/vehicles/sell");
  const v = await db.sellerVerification.findUnique({ where: { userId } });
  if (v?.status !== "APPROVED") redirect("/seller/verify");
  return (
    <div className="narrow wide-form">
      <nav className="muted crumbs"><Link href="/">Home</Link> › <Link href="/vehicles">Vehicles</Link> › Sell</nav>
      <h1>Sell your vehicle</h1>
      <p className="muted">Free to list. Buyers message you through the Kiosk chat. Have your number plate handy.</p>
      <VehicleForm />
    </div>
  );
}
