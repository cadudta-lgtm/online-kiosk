import type { Metadata } from "next";
import { Header } from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kiosk – Where the best deals meet",
  description: "Buy and sell directly with local sellers across New Zealand. Sort out the details in chat.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NZ">
      <body>
        <Header />
        <main className="container">{children}</main>
        <footer className="footer">
          <span>kiosk. · Where the best deals meet</span>
          <a href="/verify">Verify a receipt</a>
          <a href="/seller/verify">Become a seller</a>
        </footer>
      </body>
    </html>
  );
}
