import type { Metadata } from "next";
import Link from "next/link";
import { Camera, Type, FileText, DollarSign, MessageCircle, Rocket, ShieldCheck, Store } from "lucide-react";
import { GOOD_PHOTOS } from "@/lib/sellerTips";

export const metadata: Metadata = { title: "Seller tips – Kiosk" };

const SECTIONS = [
  { icon: Camera, title: "Photos", tips: [
    `Add ${GOOD_PHOTOS} or more photos. Show the front, back, sides, labels, serial numbers and any marks or damage.`,
    "Use daylight near a window and a plain background. Avoid flash and clutter.",
    "Make the first photo the best one: it's the one people see in search.",
    "Take real photos of the actual item, never pictures from the internet.",
  ] },
  { icon: Type, title: "Title", tips: [
    "Say exactly what it is: brand, model, size, colour and condition. E.g. \"iPhone 13, 128 GB, blue, like new\".",
    "Use the words a buyer would type in the search bar. Skip \"wow\", \"look!!!\" and capital letters.",
  ] },
  { icon: FileText, title: "Description", tips: [
    "Answer questions before they're asked: age, condition, what's included, measurements, why you're selling.",
    "Be honest about flaws. It builds trust and avoids disputes later.",
    "Say how the buyer gets it: pickup suburb, delivery or courier, and who pays.",
  ] },
  { icon: DollarSign, title: "Price", tips: [
    "Search Kiosk for similar items and price in line with them.",
    "If you're open to offers, say so. If the price is firm, say that too.",
    "Item not moving after a week? Try a flash deal or lower the price a little.",
  ] },
  { icon: MessageCircle, title: "Replies", tips: [
    "Reply quickly, ideally within an hour. Fast replies close more deals.",
    "Keep the conversation in the Kiosk chat. It protects you and is needed for receipts and reviews.",
    "After the deal, answer the Kiosk Assistant in the chat (\"Did the deal happen?\"). When the buyer confirms too, the deal earns reviews and pushes you up the rankings.",
  ] },
  { icon: Rocket, title: "Kiosk tools", tips: [
    "Boost: your listing shows first in search and in Featured picks for 7 days (free during launch).",
    "Flash deal: a 24 to 72 hour discount with a countdown on the home page.",
    "Store coupon: a code buyers mention in the chat to get a discount.",
    "Invite friends: 3 sign-ups with your link earns the Kiosk Ambassador badge.",
  ] },
  { icon: Store, title: "Your store", tips: [
    "Add a logo, a short description and your social links. Complete stores look more professional.",
    "Share your store's business card and QR code on social media, at your counter or on flyers.",
  ] },
  { icon: ShieldCheck, title: "Stay safe", tips: [
    "Meet in a public place during the day, or bring someone with you.",
    "Only hand over the item once the money is actually in your account. Payment screenshots can be fake.",
    "Never share codes sent to your phone or email.",
  ] },
];

export default function SellerTipsPage() {
  return (
    <div className="narrow wide-narrow tips-page">
      <span className="kicker">Seller tips</span>
      <h1>How to sell faster on Kiosk</h1>
      <p className="muted">Simple habits that help your listings get found, get messages and close deals. Your <Link href="/dashboard">seller dashboard</Link> also shows tips based on your own listings.</p>
      <div className="tips-grid">
        {SECTIONS.map((s) => (
          <section key={s.title} className="box tips-card">
            <h2><s.icon size={20} aria-hidden="true" /> {s.title}</h2>
            <ul>{s.tips.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        ))}
      </div>
      <p className="muted">More on staying safe: <Link href="/safety">Safety tips</Link> · <Link href="/guidelines">Community guidelines</Link></p>
    </div>
  );
}
