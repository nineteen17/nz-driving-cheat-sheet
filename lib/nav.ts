import type { IconName, Tone } from "./content";

export type Tab = { href: string; label: string; icon: IconName; tone: Tone; blurb: string };

export const TABS: Tab[] = [
  { href: "/", label: "Home", icon: "home", tone: "home", blurb: "" },
  { href: "/situations", label: "Situations", icon: "car", tone: "situations",
    blurb: "The five rules to memorise, then what to do at intersections, roundabouts, crashes and more." },
  { href: "/numbers", label: "Numbers", icon: "gauge", tone: "numbers",
    blurb: "Speed limits, alcohol limits and child restraints." },
  { href: "/acronyms", label: "Acronyms", icon: "book", tone: "acronyms",
    blurb: "Memory aids like BINGO and SMOG, and terms like WoF and RUC." },
  { href: "/licences", label: "Licences", icon: "id", tone: "licences",
    blurb: "Learner and restricted conditions, and the January 2027 changes." },
];
