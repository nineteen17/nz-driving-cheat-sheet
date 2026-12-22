"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { TABS } from "@/lib/nav";

function useActive() {
  const raw = usePathname() || "/";
  const path = raw.length > 1 ? raw.replace(/\/$/, "") : raw;
  return (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
}

export function Sidebar() {
  const isActive = useActive();
  return (
    <aside className="sidebar">
      <Link href="/" className="brand">
        <span className="brand-mark">NZ</span>
        <span className="brand-text">
          Driving
          <small>cheat sheet</small>
        </span>
      </Link>
      <nav className="side-links" aria-label="Main">
        {TABS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={`side-link tone-${t.tone}`}
            aria-current={isActive(t.href) ? "page" : undefined}
          >
            <span className="side-icon">
              <Icon name={t.icon} size={18} strokeWidth={2.1} />
            </span>
            {t.label}
          </Link>
        ))}
      </nav>
      <p className="side-note">
        A memory aid, not the full road code. <Link href="/sources">Sources</Link>
      </p>
    </aside>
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
