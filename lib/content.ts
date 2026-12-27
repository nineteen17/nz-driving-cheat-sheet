import fs from "node:fs";
import path from "node:path";
import GithubSlugger from "github-slugger";

export type IconName =
  | "key" | "yield" | "signpost" | "roundabout" | "lanes" | "road" | "car" | "school" | "people" | "bridge"
  | "siren" | "moon" | "parking" | "signs" | "gauge" | "book" | "id" | "sources" | "home" | "list";

export type Tone = "home" | "situations" | "signs" | "numbers" | "acronyms" | "licences" | "sources";
export type Group = "Start here" | "Situations" | "Reference";

export type Doc = {
  href: string;
  title: string;      // page H1
  navTitle: string;   // sidebar label
  description: string;
  group: Group;
  tone: Tone;
  icon: IconName;
  body: string;       // markdown
};

export type Essential = { title: string; text: string };
export type SearchEntry = { href: string; page: string; title: string; text: string };

const SITUATIONS: { match: string; slug: string; nav: string; description: string; icon: IconName }[] = [
  { match: "before you drive", slug: "starting", nav: "Before you drive", description: "Licence, seat belts, fitness to drive, then BIG HO and SMOG.", icon: "key" },
  { match: "intersection", slug: "intersections", nav: "Intersections", description: "SLOW, signs, lights and U-turns.", icon: "signpost" },
  { match: "give way rules", slug: "give-way", nav: "Give way rules", description: "Who goes first when signs and lights don’t decide it.", icon: "yield" },
  { match: "roundabout", slug: "roundabouts", nav: "Roundabouts", description: "Who goes first and how to signal.", icon: "roundabout" },
  { match: "changing lanes", slug: "changing-lanes", nav: "Changing lanes", description: "SMOG, merging and crossing lanes.", icon: "lanes" },
  { match: "medians", slug: "lanes-and-motorways", nav: "Lanes & motorways", description: "Flush medians, bus lanes and motorways.", icon: "road" },
  { match: "on the move", slug: "on-the-move", nav: "On the move", description: "Passing, cyclists, gravel, roadworks, phones.", icon: "car" },
  { match: "schools", slug: "schools-and-buses", nav: "Schools & buses", description: "School buses, school zones and patrols.", icon: "school" },
  { match: "people", slug: "people-and-crossings", nav: "People & crossings", description: "Pedestrian crossings and driveways.", icon: "people" },
  { match: "bridges", slug: "bridges-and-railways", nav: "Bridges & railways", description: "One-lane bridges and railway crossings.", icon: "bridge" },
  { match: "emergencies", slug: "emergencies-and-crashes", nav: "Emergencies & crashes", description: "Sirens, breakdowns and crash duties.", icon: "siren" },
  { match: "night", slug: "night-and-weather", nav: "Night & weather", description: "Headlights, rain, fog, ice and glare.", icon: "moon" },
  { match: "parking", slug: "parking", nav: "Parking", description: "Distances to keep clear and where not to park.", icon: "parking" },
];

type Block = { title: string; lines: string[] };

function splitBy(lines: string[], prefix: string) {
  const before: string[] = [];
  const sections: Block[] = [];
  let cur: Block | null = null;
  for (const line of lines) {
    if (line.startsWith(prefix)) {
      cur = { title: line.slice(prefix.length).trim(), lines: [] };
      sections.push(cur);
      continue;
    }
    (cur ? cur.lines : before).push(line);
  }
  return { before, sections };
}

function find(sections: Block[], keyword: string): Block {
  const s = sections.find((x) => x.title.toLowerCase().includes(keyword));
  if (!s) throw new Error(`cheat-sheet.md: no "## ..." section containing "${keyword}"`);
  return s;
}

const join = (lines: string[]) => lines.join("\n").trim();
const plain = (s: string) => s.replace(/\s*\[[^\]]*\]\(#diagram:[^)]*\)/g, "").replace(/\*\*|__|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim();

function parse() {
  const raw = fs.readFileSync(path.join(process.cwd(), "content", "cheat-sheet.md"), "utf8");
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const { before, sections } = splitBy(lines, "## ");

  const titleLine = before.find((l) => l.startsWith("# "));
  const title = titleLine ? titleLine.slice(2).trim() : "NZ driving cheat sheet";
  const rest = before.filter((l) => l !== titleLine);
  let updated = "";
  const firstIdx = rest.findIndex((l) => l.trim() !== "");
  if (firstIdx >= 0 && /\b\d{4}\b/.test(rest[firstIdx]) && rest[firstIdx].length < 60) {
    updated = rest[firstIdx].split("·")[0].replace(/@\S+/g, "").trim();
    rest.splice(firstIdx, 1);
  }
  const intro = join(rest);

  const ess = find(sections, "memorise");
  const essentials: Essential[] = [];
  for (const l of ess.lines) {
    const m = /^\d+\.\s+\*\*(.+?)\*\*\s*(.*)$/.exec(l.trim());
    if (m) essentials.push({ title: m[1].trim().replace(/\.$/, ""), text: m[2].trim() });
  }

  const sit = find(sections, "when this happens");
  const slugger = new GithubSlugger();
  const situations: Doc[] = splitBy(sit.lines, "### ").sections.map((b) => {
    const cfg = SITUATIONS.find((c) => b.title.toLowerCase().includes(c.match));
    return {
      href: `/situations/${cfg?.slug ?? slugger.slug(b.title)}`,
      title: b.title,
      navTitle: cfg?.nav ?? b.title,
      description: cfg?.description ?? "",
      group: "Situations",
      tone: "situations",
      icon: cfg?.icon ?? "list",
      body: join(b.lines),
    };
  });

  const ref = (keyword: string, href: string, navTitle: string, tone: Tone, icon: IconName, description: string): Doc => {
    const b = find(sections, keyword);
    return { href, title: b.title, navTitle, description, group: "Reference", tone, icon, body: join(b.lines) };
  };

  const docs: Doc[] = [
    { href: "/", title, navTitle: "Overview", description: "What this is and how to use it.", group: "Start here", tone: "home", icon: "home", body: intro },
    { href: "/situations", title: ess.title, navTitle: "Key rules", description: "The rules to memorise first.", group: "Situations", tone: "situations", icon: "list", body: "" },
    ...situations,
    ref("signs", "/signs", "Signs & markings", "signs", "signs", "Sign shapes and colours, and lines on the road."),
    ref("numbers", "/numbers", "Numbers", "numbers", "gauge", "Speed limits, alcohol, child seats, distances."),
    ref("acronym", "/acronyms", "Acronyms", "acronyms", "book", "Memory aids like BIG HO and SMOG, and terms like WoF."),
    ref("licence", "/licences", "Licences", "licences", "id", "Learner and restricted conditions, and 2027 changes."),
    ref("sources", "/sources", "Sources", "sources", "sources", "Where these rules come from."),
  ];

  return { title, updated, intro, essentials, docs, situations, search: buildSearch(docs, essentials) };
}

function buildSearch(docs: Doc[], essentials: Essential[]): SearchEntry[] {
  const out: SearchEntry[] = [];
  for (const d of docs) {
    if (d.href === "/sources") continue;
    out.push({ href: d.href, page: d.navTitle, title: d.title, text: d.description });
    const lines = d.body.split("\n");
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i].trim();
      if (l.startsWith("|")) {
        if (/^\|[\s:|-]+\|$/.test(l)) continue;                         // separator row
        if (/^\|[\s:|-]+\|$/.test((lines[i + 1] ?? "").trim())) continue; // header row
        const cells = l.slice(1, -1).split("|").map((c) => plain(c));
        out.push({ href: d.href, page: d.navTitle, title: cells[0], text: cells.slice(1).join(" — ") });
      } else if (/^(\d+\.|-)\s+/.test(l)) {
        const t = plain(l.replace(/^(\d+\.|-)\s+/, ""));
        out.push({ href: d.href, page: d.navTitle, title: t.length > 70 ? t.slice(0, 70) + "…" : t, text: t });
      }
    }
  }
  for (const e of essentials) out.push({ href: "/situations", page: "Key rules", title: e.title, text: e.text });
  return out;
}

let cache: ReturnType<typeof parse> | null = null;
export function getSheet() {
  return (cache ??= parse());
}

export function getDoc(href: string) {
  const { docs } = getSheet();
  const i = docs.findIndex((d) => d.href === href);
  if (i < 0) throw new Error(`No doc for ${href}`);
  return { doc: docs[i], prev: docs[i - 1], next: docs[i + 1] };
}

/** "### " headings inside a page body, for the "On this page" list. */
export function headingsOf(body: string) {
  const slugger = new GithubSlugger();
  return body
    .split("\n")
    .filter((l) => l.startsWith("### "))
    .map((l) => {
      const text = plain(l.slice(4));
      return { text, id: slugger.slug(text) };
    });
}

export type NavGroup = { name: Group; items: { href: string; label: string; tone: Tone; icon: IconName }[] };

export function getNav(): NavGroup[] {
  const groups: Group[] = ["Start here", "Situations", "Reference"];
  return groups.map((name) => ({
    name,
    items: getSheet().docs.filter((d) => d.group === name).map((d) => ({ href: d.href, label: d.navTitle, tone: d.tone, icon: d.icon })),
  }));
}
