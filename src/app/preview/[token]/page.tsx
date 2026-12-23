import type { Metadata } from "next";
import { findPreview } from "@/lib/storeDrafts";
import { loadPreview } from "./loadPreview";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await findPreview((await params).token);
  return { title: d ? `${d.name} – preview` : "Preview", description: "Private preview", robots: { index: false, follow: false }, referrer: "no-referrer" };
}

export default async function StorePreview({ params, searchParams }: Props) {
  return loadPreview((await params).token, await searchParams);
}
