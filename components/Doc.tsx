import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { Icon } from "./Icon";
import { Markdown } from "./Markdown";
import { getDoc, headingsOf, type Doc } from "@/lib/content";

type TocItem = { text: string; id: string };

export function DocPage({
  href, children, toc, lead,
}: { href: string; children?: React.ReactNode; toc?: TocItem[]; lead?: string }) {
  const { doc, prev, next } = getDoc(href);
  const items = toc ?? headingsOf(doc.body);

  return (
    <div className={`doc tone-${doc.tone}`}>
      <article className="doc-main">
        <p className="crumbs">
          <span>{doc.group}</span>
          {doc.href !== "/" && (
            <>
              <ChevronRight size={14} aria-hidden />
              <span className="crumb-here">{doc.navTitle}</span>
            </>
          )}
        </p>
        <h1 className="doc-title">{doc.title}</h1>
        {(lead ?? (doc.href !== "/" ? doc.description : "")) && (
          <p className="doc-lead">{lead ?? doc.description}</p>
        )}

        {children ?? <Markdown>{doc.body}</Markdown>}

        <nav className="pager" aria-label="Previous and next page">
          {prev ? (
            <Link href={prev.href} className="pager-link">
              <small><ArrowLeft size={14} aria-hidden /> Previous</small>
              <span>{prev.navTitle}</span>
            </Link>
          ) : <span />}
          {next ? (
            <Link href={next.href} className="pager-link next">
              <small>Next <ArrowRight size={14} aria-hidden /></small>
              <span>{next.navTitle}</span>
            </Link>
          ) : <span />}
        </nav>
      </article>

      {items.length > 1 && (
        <aside className="doc-toc" aria-label="On this page">
          <p>On this page</p>
          <ul>
            {items.map((h) => (
              <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}

export function DocList({ docs }: { docs: Doc[] }) {
  return (
    <ul className="doc-list">
      {docs.map((d) => (
        <li key={d.href}>
          <Link href={d.href}>
            <Icon name={d.icon} size={18} strokeWidth={2} />
            <span className="doc-list-text">
              <span className="doc-list-title">{d.navTitle}</span>
              {d.description && <span className="doc-list-desc">{d.description}</span>}
            </span>
            <ChevronRight size={16} aria-hidden className="doc-list-chev" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
