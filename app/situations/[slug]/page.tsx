import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Markdown } from "@/components/Markdown";
import { PageHeader } from "@/components/ui";
import { getSheet } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getSheet().situations.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = getSheet().situations.find((x) => x.slug === slug);
  return { title: s?.short ?? "Situation" };
}

export default async function SituationPage({ params }: Props) {
  const { slug } = await params;
  const all = getSheet().situations;
  const i = all.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const s = all[i];
  const prev = all[i - 1];
  const next = all[i + 1];

  return (
    <div className={`tone-${s.tone}`}>
      <nav className="chips" aria-label="Situations">
        {all.map((x) => (
          <Link
            key={x.slug}
            href={`/situations/${x.slug}`}
            className={`chip tone-${x.tone}`}
            aria-current={x.slug === s.slug ? "page" : undefined}
          >
            {x.short}
          </Link>
        ))}
      </nav>

      <PageHeader
        back={{ href: "/situations", label: "All situations" }}
        title={s.title}
        icon={s.icon}
        tone={s.tone}
      />

      <article className="panel">
        <Markdown>{s.body}</Markdown>
      </article>

      <nav className="pager" aria-label="Next and previous">
        {prev ? (
          <Link href={`/situations/${prev.slug}`} className={`pager-link tone-${prev.tone}`}>
            <ChevronLeft size={18} aria-hidden />
            <span><small>Previous</small>{prev.short}</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link href={`/situations/${next.slug}`} className={`pager-link next tone-${next.tone}`}>
            <span><small>Next</small>{next.short}</span>
            <ChevronRight size={18} aria-hidden />
          </Link>
        ) : <span />}
      </nav>
    </div>
  );
}
