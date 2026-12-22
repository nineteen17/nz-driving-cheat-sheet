import type { Metadata } from "next";
import { PageHeader, SituationGrid } from "@/components/ui";
import { getSheet } from "@/lib/content";

export const metadata: Metadata = { title: "Situations" };

export default function Situations() {
  const s = getSheet();
  return (
    <>
      <PageHeader title={s.situationsTitle} lead="Pick the situation you are in." icon="car" tone="emerald" />
      <SituationGrid situations={s.situations} />
    </>
  );
}
