import type { Metadata } from "next";
import { PageHeader, SituationGrid } from "@/components/ui";
import { getSheet } from "@/lib/content";

export const metadata: Metadata = { title: "Situations" };

export default function Situations() {
  const s = getSheet();
  return (
    <div className="tone-situations">
      <PageHeader title={s.situationsTitle} lead="Pick the situation you are in." icon="car" tone="situations" />
      <SituationGrid situations={s.situations} />
    </div>
  );
}
