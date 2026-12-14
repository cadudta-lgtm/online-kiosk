import type { Metadata } from "next";
import Link from "next/link";
import { LegalHeader } from "@/components/Legal";

export const metadata: Metadata = { title: "Policies & legal – Kiosk" };

const CARDS = [
  { href: "/terms", title: "Terms of use", text: "The agreement for using Kiosk. Kiosk connects people and is not part of any deal." },
  { href: "/privacy", title: "Privacy policy", text: "What we collect, why, and your rights under the Privacy Act 2020." },
  { href: "/cookies", title: "Cookie policy", text: "Only the cookies the site needs. No tracking or ad cookies." },
  { href: "/guidelines", title: "Community guidelines", text: "Posting rules for listings, stores, chat and reviews." },
  { href: "/prohibited-items", title: "Prohibited & restricted items", text: "What cannot be sold on Kiosk, and what needs a licence or ID check." },
  { href: "/seller-policy", title: "Seller verification", text: "How the 18+ identity check works and what the badge means." },
  { href: "/advertising-policy", title: "Advertising, boosts & deals", text: "How sponsored banners, boosts, flash deals and coupons work." },
  { href: "/safety", title: "Safety tips", text: "Avoid scams and meet safely in person." },
  { href: "/report", title: "Report & takedown", text: "Report scams, rule breaks, copyright, trade mark and harmful content." },
  { href: "/contact", title: "Contact & disputes", text: "How to reach us and what to do if a deal goes wrong." },
];

export default function LegalIndex() {
  return (
    <>
      <LegalHeader title="Policies & legal" intro={<>Everything about how Kiosk works, your rights and the rules that keep the marketplace safe.</>} />
      <div className="legal-cards">
        {CARDS.map((c) => (
          <Link key={c.href} href={c.href}><b>{c.title}</b><span>{c.text}</span></Link>
        ))}
      </div>
    </>
  );
}
