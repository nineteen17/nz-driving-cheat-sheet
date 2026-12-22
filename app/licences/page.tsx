import type { Metadata } from "next";
import { Markdown } from "@/components/Markdown";
import { PageHeader } from "@/components/ui";
import { getSheet, SECTION_TONES } from "@/lib/content";

export function generateMetadata(): Metadata {
  return { title: getSheet().licences.title };
}

export default function Page() {
  const p = getSheet().licences;
  return (
    <div className={`tone-${SECTION_TONES.licences}`}>
      <PageHeader title={p.title} icon="id" tone={SECTION_TONES.licences} />
      <article className="panel">
        <Markdown>{p.body}</Markdown>
      </article>
    </div>
  );
}
