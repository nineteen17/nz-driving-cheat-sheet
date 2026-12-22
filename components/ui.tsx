import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Icon } from "./Icon";
import type { IconName, Situation, Tone } from "@/lib/content";

export function PageHeader({
  title, eyebrow, lead, icon, tone = "slate", back,
}: {
  title: string; eyebrow?: string; lead?: string; icon?: IconName; tone?: Tone;
  back?: { href: string; label: string };
}) {
  return (
    <div className={`page-header tone-${tone}`}>
      {back && (
        <Link href={back.href} className="back">
          <ChevronLeft size={18} aria-hidden /> {back.label}
        </Link>
      )}
      <div className="page-header-row">
        {icon && (
          <span className="badge-icon lg">
            <Icon name={icon} size={26} strokeWidth={2} />
          </span>
        )}
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1>{title}</h1>
        </div>
      </div>
      {lead && <p className="lead">{lead}</p>}
    </div>
  );
}

export function SituationGrid({ situations }: { situations: Situation[] }) {
  return (
    <ul className="card-grid">
      {situations.map((s) => (
        <li key={s.slug}>
          <Link href={`/situations/${s.slug}`} className={`nav-card tone-${s.tone}`}>
            <span className="badge-icon">
              <Icon name={s.icon} size={22} strokeWidth={2} />
            </span>
            <span className="nav-card-text">
              <span className="nav-card-title">{s.short}</span>
              {s.blurb && <span className="nav-card-sub">{s.blurb}</span>}
            </span>
            <ChevronRight className="chev" size={18} aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function LinkCard({
  href, title, sub, icon, tone,
}: { href: string; title: string; sub: string; icon: IconName; tone: Tone }) {
  return (
    <Link href={href} className={`nav-card tone-${tone}`}>
      <span className="badge-icon">
        <Icon name={icon} size={22} strokeWidth={2} />
      </span>
      <span className="nav-card-text">
        <span className="nav-card-title">{title}</span>
        <span className="nav-card-sub">{sub}</span>
      </span>
      <ChevronRight className="chev" size={18} aria-hidden />
    </Link>
  );
}
