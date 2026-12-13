import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Instrument_Serif } from "next/font/google";
import { Header } from "@/components/Header";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const display = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: "Kiosk – Where the best deals meet",
  description: "Buy and sell directly with verified local sellers across New Zealand. Sort out the details in chat.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NZ" className={`${sans.variable} ${display.variable}`}>
      <body>
        <Header />
        <main className="container">{children}</main>
        <footer className="footer">
          <div className="footer-inner">
            <div className="footer-brand">
              <Link href="/" className="logo">kiosk<span>.</span></Link>
              <p>Where the best deals meet. Buy and sell directly with verified sellers across Aotearoa New Zealand.</p>
            </div>
            <nav className="footer-col" aria-label="Marketplace">
              <strong>Marketplace</strong>
              <Link href="/search">Browse all</Link>
              <Link href="/category/services">Services</Link>
              <Link href="/sell">Start selling</Link>
            </nav>
            <nav className="footer-col" aria-label="Trust and safety">
              <strong>Trust &amp; safety</strong>
              <Link href="/verify">Verify a receipt</Link>
              <Link href="/seller/verify">Become a verified seller</Link>
              <Link href="/messages">Messages</Link>
            </nav>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Kiosk · Made in New Zealand</span>
            <span>Kiosk connects buyers and sellers. It does not process payments.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
