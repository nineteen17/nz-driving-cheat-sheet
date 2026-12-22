import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Shell } from "@/components/Shell";
import { getNav, getSheet } from "@/lib/content";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "NZ Driving Cheat Sheet", template: "%s · NZ Driving Cheat Sheet" },
  description:
    "Quick reference for car drivers in New Zealand: give way rules, school buses, roundabouts, signs, speed limits and memory aids.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#110f0c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { search, updated } = getSheet();
  return (
    <html lang="en-NZ">
      <body className={inter.className}>
        <Shell nav={getNav()} search={search} />
        <div className="content-col">
          <main className="main">{children}</main>
          <footer className="site-foot">
            A memory aid, not the full road code.{updated && <> Updated {updated}.</>}
          </footer>
        </div>
      </body>
    </html>
  );
}
