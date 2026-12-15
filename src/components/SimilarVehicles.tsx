import Link from "next/link";
import { searchVehicles } from "@/lib/vehicleCatalog";
import { priceGuidesFor } from "@/lib/vehicleData";
import { VTile } from "./VehicleCard";

/** "Similar vehicles": mesma marca primeiro, depois a mesma carroceria. */
export async function SimilarVehicles({ exclude, make, body }: { exclude: string; make: string; body: string }) {
  const [byMake, byBody] = await Promise.all([searchVehicles({ make }), searchVehicles({ body: [body] })]);
  const list = [...new Map([...byMake, ...byBody].filter((v) => v.id !== exclude).map((v) => [v.id, v])).values()].slice(0, 8);
  if (list.length === 0) return null;
  const guides = await priceGuidesFor(list);
  return (
    <section className="mblock">
      <div className="mhead"><h2>Similar vehicles</h2><Link href={`/vehicles?make=${encodeURIComponent(make)}`} className="see-more">More {make} <span>→</span></Link></div>
      <div className="mrail">{list.map((v) => <VTile key={v.id} v={v} guide={guides.get(v.id) ?? null} />)}</div>
    </section>
  );
}
