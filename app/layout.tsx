import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import { BottomTabs, TopNav } from "@/components/Nav";
import { getSheet } from "@/lib/content";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "NZ Driving Cheat Sheet", template: "%s · NZ Driving Cheat Sheet" },
  description:
    "Quick reference for car drivers in New Zealand: give way rules, roundabouts, speed limits, parking distances and memory aids.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d12" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { updated } = getSheet();
  return (
    <html lang="en-NZ">
      <body className={inter.className}>
        <TopNav />
        <main className="main">{children}</main>
        <footer className="site-foot">
          <p>
            A memory aid, not the full road code. <Link href="/sources">Sources</Link>
            {updated && <> · Updated {updated}</>}
          </p>
        </footer>
        <BottomTabs />
      </body>
    </html>
  );
}
