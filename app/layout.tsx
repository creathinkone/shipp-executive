import type { Metadata } from "next";
import Naglowek from "@/components/Naglowek";
import Stopka from "@/components/Stopka";
import "./globals.css";

export const metadata: Metadata = {
  title: "KadraPraca — oferty pracy dla kadry menedżerskiej",
  description:
    "Portal ogłoszeniowy pracy wyłącznie dla kierowników, dyrektorów, C-level, zarządów i founderów. Szukaj po dziale i poziomie stanowiska.",
  openGraph: {
    title: "KadraPraca — oferty pracy dla kadry menedżerskiej",
    description:
      "Oferty pracy dopasowane do poziomu stanowiska: kierownik, dyrektor, C-level, zarząd, właściciel/founder.",
  },
};

export default function GlownyUklad({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body className="flex min-h-screen flex-col antialiased">
        <Naglowek />
        <main className="flex-1">{children}</main>
        <Stopka />
      </body>
    </html>
  );
}
