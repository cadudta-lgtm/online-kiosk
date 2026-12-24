import { redirect } from "next/navigation";
import { CategoryView } from "@/components/CategoryView";

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === "vehicles") redirect("/vehicles");
  return <CategoryView slug={slug} />;
}
