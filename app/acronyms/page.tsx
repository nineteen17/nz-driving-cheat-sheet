import type { Metadata } from "next";
import { Markdown } from "@/components/Markdown";
import { PageHeader } from "@/components/ui";
import { getSheet, SECTION_TONES } from "@/lib/content";

export function generateMetadata(): Metadata {
  return { title: getSheet().acronyms.title };
}

export default function Page() {
  const p = getSheet().acronyms;
  return (
    <div className={`tone-${SECTION_TONES.acronyms}`}>
      <PageHeader title={p.title} icon="book" tone={SECTION_TONES.acronyms} />
      <article className="panel">
        <Markdown>{p.body}</Markdown>
      </article>
    </div>
  );
}
