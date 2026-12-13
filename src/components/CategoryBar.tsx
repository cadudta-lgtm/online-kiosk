import Link from "next/link";
import { CATEGORIES, VIEW_ALL_ICON } from "@/lib/categories";

function Icon({ d }: { d: string }) {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function CategoryBar() {
  return (
    <nav className="catbar" aria-label="Categories">
      {CATEGORIES.map((c) => (
        <Link key={c.slug} href={`/category/${c.slug}`}><Icon d={c.d} /><span>{c.name}</span></Link>
      ))}
      <Link href="/search"><Icon d={VIEW_ALL_ICON} /><span>View all</span></Link>
    </nav>
  );
}
