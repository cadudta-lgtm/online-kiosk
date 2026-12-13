import type { Metadata } from "next";
import { Header } from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kiosk – Where the best deals meet",
  description: "Compre e venda direto com quem anuncia. Combine tudo pelo chat.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <Header />
        <main className="container">{children}</main>
        <footer className="footer">
          <span>kiosk. · Where the best deals meet</span>
          <a href="/verificar">Verificar um recibo</a>
          <a href="/vender/verificacao">Quero vender</a>
        </footer>
      </body>
    </html>
  );
}
