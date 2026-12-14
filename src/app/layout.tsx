import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Bricolage_Grotesque } from "next/font/google";
import { Header } from "@/components/Header";
import { Logo } from "@/components/Logo";
import { Effects } from "@/components/Effects";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: "Kiosk – Where the best deals meet",
  description: "Buy and sell directly with verified local sellers across New Zealand. Sort out the details in chat.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NZ" className={`${sans.variable} ${display.variable}`}>
      <body>
        <Effects />
        <Header />
        <main className="container">{children}</main>
        <footer className="footer">
          <div className="footer-inner footer-inner-4">
            <div className="footer-brand">
              <Link href="/" aria-label="Kiosk home"><Logo /></Link>
              <p>Where the best deals meet. New Zealand&apos;s local market for buying and selling with verified people.</p>
              <Link href="/sell" className="btn-accent">Sell it this weekend</Link>
            </div>
            <nav className="footer-col" aria-label="Marketplace">
              <strong>Marketplace</strong>
              <Link href="/search">Browse everything</Link>
              <Link href="/category/services">Local services</Link>
              <Link href="/sell">Start selling</Link>
              <Link href="/advertise">Advertise</Link>
            </nav>
            <nav className="footer-col" aria-label="Trust and safety">
              <strong>Trust &amp; safety</strong>
              <Link href="/safety">Safety tips</Link>
              <Link href="/seller-policy">Seller verification</Link>
              <Link href="/verify">Check a receipt</Link>
              <Link href="/guidelines">Community guidelines</Link>
              <Link href="/prohibited-items">Prohibited items</Link>
              <Link href="/report">Report a listing</Link>
            </nav>
            <nav className="footer-col" aria-label="Legal">
              <strong>Legal</strong>
              <Link href="/terms">Terms of use</Link>
              <Link href="/privacy">Privacy policy</Link>
              <Link href="/cookies">Cookie policy</Link>
              <Link href="/advertising-policy">Ads, boosts &amp; deals</Link>
              <Link href="/contact">Contact &amp; disputes</Link>
              <Link href="/legal">All policies</Link>
            </nav>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Kiosk · Made in Aotearoa New Zealand</span>
            <span>Kiosk connects buyers and sellers. It is not a party to any deal and does not process payments.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
