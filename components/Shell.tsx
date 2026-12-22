"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Menu, Search as SearchIcon, X } from "lucide-react";
import { Icon } from "./Icon";
import type { NavGroup, SearchEntry } from "@/lib/content";

function usePath() {
  const raw = usePathname() || "/";
  return raw.length > 1 ? raw.replace(/\/$/, "") : raw;
}

/* ---------------- Search ---------------- */

function useResults(entries: SearchEntry[], q: string) {
  return useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const scored: { e: SearchEntry; s: number }[] = [];
    for (const e of entries) {
      const title = e.title.toLowerCase();
      const hay = `${title} ${e.text.toLowerCase()} ${e.page.toLowerCase()}`;
      if (!words.every((w) => hay.includes(w))) continue;
      let s = 0;
      for (const w of words) if (title.includes(w)) s += 2;
      if (title.startsWith(words[0])) s += 1;
      scored.push({ e, s });
    }
    return scored.sort((a, b) => b.s - a.s).slice(0, 10).map((x) => x.e);
  }, [entries, q]);
}

function SearchBox({
  entries, onPick, autoFocus, hotkey,
}: { entries: SearchEntry[]; onPick?: () => void; autoFocus?: boolean; hotkey?: boolean }) {
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const results = useResults(entries, q);

  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && t.tagName !== "INPUT" && t.tagName !== "TEXTAREA") {
        e.preventDefault();
        ref.current?.focus();
      }
      if (e.key === "Escape") { setQ(""); ref.current?.blur(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey]);

  const pick = () => { setQ(""); onPick?.(); };

  return (
    <div className="search">
      <label className="search-field">
        <SearchIcon size={16} aria-hidden />
        <input
          ref={ref}
          type="search"
          placeholder="Search rules…"
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search the cheat sheet"
        />
        {hotkey && !q && <kbd>/</kbd>}
      </label>
      {q && (
        <div className="search-results" role="listbox">
          {results.length === 0 ? (
            <p className="search-empty">No matches for “{q}”.</p>
          ) : (
            results.map((r, i) => (
              <Link key={i} href={r.href} className="search-hit" onClick={pick}>
                <span className="search-page">{r.page}</span>
                <span className="search-title">{r.title}</span>
                {r.text && <span className="search-text">{r.text}</span>}
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------- Navigation tree ---------------- */

function NavTree({ nav, onPick }: { nav: NavGroup[]; onPick?: () => void }) {
  const path = usePath();
  return (
    <nav className="tree" aria-label="Pages">
      {nav.map((g) => (
        <div key={g.name} className="tree-group">
          <p className="tree-heading">{g.name}</p>
          <ul>
            {g.items.map((it) => (
              <li key={it.href}>
                <Link
                  href={it.href}
                  className={`tree-link tone-${it.tone}`}
                  aria-current={path === it.href ? "page" : undefined}
                  onClick={onPick}
                >
                  <Icon name={it.icon} size={16} strokeWidth={2} />
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" className="brand" onClick={onClick}>
      <span className="brand-mark">NZ</span>
      <span className="brand-text">Driving cheat sheet</span>
    </Link>
  );
}

/* ---------------- Shell ---------------- */

const TABS = [
  { href: "/", label: "Home", icon: "home", tone: "home" },
  { href: "/situations", label: "Situations", icon: "car", tone: "situations" },
  { href: "/signs", label: "Signs", icon: "signs", tone: "signs" },
  { href: "/numbers", label: "Numbers", icon: "gauge", tone: "numbers" },
] as const;

export function Shell({ nav, search }: { nav: NavGroup[]; search: SearchEntry[] }) {
  const path = usePath();
  const [menu, setMenu] = useState(false);
  const [finding, setFinding] = useState(false);

  useEffect(() => { setMenu(false); setFinding(false); }, [path]);
  useEffect(() => {
    document.body.style.overflow = menu || finding ? "hidden" : "";
  }, [menu, finding]);

  const tabActive = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sidebar">
        <Brand />
        <SearchBox entries={search} hotkey />
        <NavTree nav={nav} />
      </aside>

      {/* Mobile top bar */}
      <header className="mbar">
        <Brand />
        <button className="icon-btn" onClick={() => setFinding(true)} aria-label="Search">
          <SearchIcon size={20} />
        </button>
      </header>

      {/* Mobile search sheet */}
      {finding && (
        <div className="sheet" role="dialog" aria-label="Search">
          <div className="sheet-top">
            <SearchBox entries={search} autoFocus onPick={() => setFinding(false)} />
            <button className="icon-btn" onClick={() => setFinding(false)} aria-label="Close search">
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Mobile menu drawer */}
      <div className={`drawer-backdrop${menu ? " open" : ""}`} onClick={() => setMenu(false)} />
      <aside className={`drawer${menu ? " open" : ""}`} aria-hidden={!menu}>
        <div className="drawer-top">
          <Brand onClick={() => setMenu(false)} />
          <button className="icon-btn" onClick={() => setMenu(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <NavTree nav={nav} onPick={() => setMenu(false)} />
      </aside>

      {/* Mobile bottom tabs */}
      <nav className="tabbar" aria-label="Main">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className={`tab tone-${t.tone}`} aria-current={tabActive(t.href) ? "page" : undefined}>
            <span className="tab-icon"><Icon name={t.icon} size={20} strokeWidth={2.1} /></span>
            <span className="tab-label">{t.label}</span>
          </Link>
        ))}
        <button className={`tab tone-sources`} onClick={() => setMenu(true)} aria-expanded={menu}>
          <span className="tab-icon"><Menu size={20} strokeWidth={2.1} /></span>
          <span className="tab-label">All pages</span>
        </button>
      </nav>
    </>
  );
}
