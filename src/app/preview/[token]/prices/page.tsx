import { loadPreview } from "../loadPreview";

export { generateMetadata } from "../page";

export const dynamic = "force-dynamic";

/** Prévia da página de preços. */
export default async function PricesPreview({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return loadPreview((await params).token, await searchParams, "prices");
}
