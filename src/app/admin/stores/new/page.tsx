import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { STORE_SEGMENTS } from "@/lib/categories";
import { MAX_SERVICES } from "@/lib/storeDrafts";
import { AdminNav } from "../../AdminNav";
import { StoreDraftForm } from "../StoreDraftForm";

export const dynamic = "force-dynamic";

export default async function NewStoreDraft() {
  if (!(await isAdmin())) redirect("/");
  const categories = await db.category.findMany({ where: { slug: { not: "vehicles" } }, orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <div className="narrow">
      <AdminNav active="stores" />
      <h1>Create store for a business</h1>
      <p className="muted">Only do this after the business has said yes in writing. The store stays hidden until the owner accepts it.</p>
      <StoreDraftForm segments={STORE_SEGMENTS.filter((c) => c.slug !== "vehicles").map(({ slug, name }) => ({ slug, name }))} categories={categories} maxServices={MAX_SERVICES} servicesCategoryId={categories.find((c) => c.name === "Services")?.id} />
    </div>
  );
}
