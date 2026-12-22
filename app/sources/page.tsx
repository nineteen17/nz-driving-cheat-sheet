import type { Metadata } from "next";
import { Markdown } from "@/components/Markdown";
import { PageHeader } from "@/components/ui";
import { getSheet, SECTION_TONES } from "@/lib/content";

export function generateMetadata(): Metadata {
  return { title: getSheet().sources.title };
}

export default function Page() {
  const p = getSheet().sources;
  return (
    <div className={`tone-${SECTION_TONES.sources}`}>
      <PageHeader title={p.title} icon="sources" tone={SECTION_TONES.sources} />
      <article className="panel">
        <Markdown>{p.body}</Markdown>
      </article>
    </div>
  );
}
