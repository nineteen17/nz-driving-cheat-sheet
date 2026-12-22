import type { Metadata } from "next";
import { Markdown } from "@/components/Markdown";
import { PageHeader } from "@/components/ui";
import { getSheet, SECTION_TONES } from "@/lib/content";

export function generateMetadata(): Metadata {
  return { title: getSheet().numbers.title };
}

export default function Page() {
  const p = getSheet().numbers;
  return (
    <div className={`tone-${SECTION_TONES.numbers}`}>
      <PageHeader title={p.title} icon="gauge" tone={SECTION_TONES.numbers} />
      <article className="panel">
        <Markdown>{p.body}</Markdown>
      </article>
    </div>
  );
}
