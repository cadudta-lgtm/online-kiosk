import { HomeView } from "@/components/HomeView";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ seg?: string }> }) {
  return <HomeView seg={(await searchParams).seg} />;
}
