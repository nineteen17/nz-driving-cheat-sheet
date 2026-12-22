import fs from "node:fs";
import path from "node:path";
import GithubSlugger from "github-slugger";

export type IconName =
  | "key" | "signpost" | "roundabout" | "lanes" | "car" | "alert" | "siren" | "parking"
  | "gauge" | "book" | "id" | "sources" | "home" | "list";

export type Tone =
  | "blue" | "amber" | "violet" | "cyan" | "emerald" | "rose" | "orange" | "indigo" | "pink" | "teal" | "slate";

export type Situation = {
  slug: string;
  title: string;
  short: string;
  blurb: string;
  icon: IconName;
  tone: Tone;
  body: string;
};

export type Essential = { title: string; text: string; tone: Tone };

const SITUATIONS: { match: string; slug: string; short: string; blurb: string; icon: IconName; tone: Tone }[] = [
  { match: "starting", slug: "starting", short: "Starting the car", blurb: "BINGO, then SMOG to pull out", icon: "key", tone: "blue" },
  { match: "intersection", slug: "intersections", short: "Intersections", blurb: "SLOW, signs, lights, give way", icon: "signpost", tone: "amber" },
  { match: "roundabout", slug: "roundabouts", short: "Roundabouts", blurb: "Who goes first, how to signal", icon: "roundabout", tone: "violet" },
  { match: "changing lanes", slug: "changing-lanes", short: "Changing lanes", blurb: "SMOG, merging, crossing lanes", icon: "lanes", tone: "cyan" },
  { match: "on the move", slug: "on-the-move", short: "On the move", blurb: "Passing, cyclists, lights, phones", icon: "car", tone: "emerald" },
  { match: "bridges", slug: "buses-bridges-crashes", short: "Bridges & crashes", blurb: "One-lane bridges, crash duties, drugs", icon: "alert", tone: "rose" },
  { match: "around people", slug: "people-emergencies", short: "People & emergencies", blurb: "Crossings, school buses, sirens", icon: "siren", tone: "orange" },
  { match: "parking", slug: "parking", short: "Parking", blurb: "Distances to keep clear", icon: "parking", tone: "indigo" },
];

const ESSENTIAL_TONES: Tone[] = ["blue", "cyan", "amber", "violet", "rose"];

export const SECTION_TONES = {
  situations: "emerald",
  numbers: "pink",
  acronyms: "violet",
  licences: "amber",
  sources: "slate",
} as const satisfies Record<string, Tone>;

type Block = { title: string; lines: string[] };

function splitBy(lines: string[], prefix: string) {
  const before: string[] = [];
  const sections: Block[] = [];
  let cur: Block | null = null;
  let inFence = false;
  for (const line of lines) {
    if (line.startsWith("```")) inFence = !inFence;
    if (!inFence && line.startsWith(prefix)) {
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

const text = (lines: string[]) => lines.join("\n").trim();

function parse() {
  const raw = fs.readFileSync(path.join(process.cwd(), "content", "cheat-sheet.md"), "utf8");
  const lines = raw.replace(/\r\n/g, "\n").split("\n");

  const { before, sections } = splitBy(lines, "## ");

  // Header: "# Title", then an optional date line, then intro paragraphs.
  const titleLine = before.find((l) => l.startsWith("# "));
  const title = titleLine ? titleLine.slice(2).trim() : "NZ driving cheat sheet";
  const rest = before.filter((l) => l !== titleLine);
  let updated = "";
  const firstIdx = rest.findIndex((l) => l.trim() !== "");
  if (firstIdx >= 0 && /\b\d{4}\b/.test(rest[firstIdx]) && rest[firstIdx].length < 60) {
    updated = rest[firstIdx].split("·")[0].replace(/@\S+/g, "").trim();
    rest.splice(firstIdx, 1);
  }
  const intro = text(rest);

  // Essentials: "1. **Bold.** Text"
  const ess = find(sections, "memorise");
  const essentials: Essential[] = [];
  for (const l of ess.lines) {
    const m = /^\d+\.\s+\*\*(.+?)\*\*\s*(.*)$/.exec(l.trim());
    if (m) essentials.push({ title: m[1].trim(), text: m[2].trim(), tone: ESSENTIAL_TONES[essentials.length % ESSENTIAL_TONES.length] });
  }

  // Situations: every "### ..." under "When this happens".
  const sit = find(sections, "when this happens");
  const slugger = new GithubSlugger();
  const situations: Situation[] = splitBy(sit.lines, "### ").sections.map((b) => {
    const cfg = SITUATIONS.find((c) => b.title.toLowerCase().includes(c.match));
    return {
      slug: cfg?.slug ?? slugger.slug(b.title),
      title: b.title,
      short: cfg?.short ?? b.title,
      blurb: cfg?.blurb ?? "",
      icon: cfg?.icon ?? "list",
      tone: cfg?.tone ?? "slate",
      body: text(b.lines),
    };
  });

  const page = (b: Block) => ({ title: b.title, body: text(b.lines) });

  return {
    title,
    updated,
    intro,
    essentialsTitle: ess.title,
    essentials,
    situationsTitle: sit.title,
    situations,
    numbers: page(find(sections, "numbers")),
    acronyms: page(find(sections, "acronym")),
    licences: page(find(sections, "licence")),
    sources: page(find(sections, "sources")),
  };
}

let cache: ReturnType<typeof parse> | null = null;
export function getSheet() {
  return (cache ??= parse());
}
