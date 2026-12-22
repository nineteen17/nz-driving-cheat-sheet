"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import type { IconName, Tone } from "@/lib/content";

const TABS: { href: string; label: string; icon: IconName; tone: Tone }[] = [
  { href: "/", label: "Home", icon: "home", tone: "home" },
  { href: "/situations", label: "Situations", icon: "car", tone: "situations" },
  { href: "/numbers", label: "Numbers", icon: "gauge", tone: "numbers" },
  { href: "/acronyms", label: "Acronyms", icon: "book", tone: "acronyms" },
  { href: "/licences", label: "Licences", icon: "id", tone: "licences" },
];

function useActive() {
  const raw = usePathname() || "/";
  const path = raw.length > 1 ? raw.replace(/\/$/, "") : raw;
  return (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
}

export function TopNav() {
  const isActive = useActive();
  return (
    <header className="topnav">
      <div className="topnav-inner">
        <Link href="/" className="brand">
          <span className="brand-mark">NZ</span>
          <span>Driving cheat sheet</span>
        </Link>
        <nav className="topnav-links" aria-label="Main">
          {TABS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className={`topnav-link tone-${t.tone}`}
              aria-current={isActive(t.href) ? "page" : undefined}
            >
              <Icon name={t.icon} size={16} strokeWidth={2.2} />
              {t.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function BottomTabs() {
  const isActive = useActive();
  return (
    <nav className="tabbar" aria-label="Main">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={`tab tone-${t.tone}`}
          aria-current={isActive(t.href) ? "page" : undefined}
        >
          <span className="tab-icon">
            <Icon name={t.icon} size={20} strokeWidth={2.1} />
          </span>
          <span className="tab-label">{t.label}</span>
        </Link>
      ))}
    </nav>
  );
}
