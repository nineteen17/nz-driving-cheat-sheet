import type { Metadata } from "next";
import { Essentials, PageHeader, SituationGrid } from "@/components/ui";
import { getSheet } from "@/lib/content";

export const metadata: Metadata = { title: "Situations" };

export default function Situations() {
  const s = getSheet();
  return (
    <div className="tone-situations">
      <PageHeader title="Situations" lead="Learn the five rules first, then pick the situation you are in." icon="car" tone="situations" />
      <Essentials title={s.essentialsTitle} items={s.essentials} />
      <section className="section">
        <h2 className="section-title">{s.situationsTitle}</h2>
        <SituationGrid situations={s.situations} />
      </section>
    </div>
  );
}
