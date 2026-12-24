import { SearchView, type SearchParams } from "@/components/SearchView";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <SearchView sp={await searchParams} />;
}
