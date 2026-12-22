import type { Metadata } from "next";
import { DocPage } from "@/components/Doc";
import { getSheet } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getSheet().situations.map((d) => ({ slug: d.href.split("/").pop()! }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = getSheet().situations.find((x) => x.href === `/situations/${slug}`);
  return { title: d?.navTitle ?? "Situation" };
}

export default async function SituationPage({ params }: Props) {
  const { slug } = await params;
  return <DocPage href={`/situations/${slug}`} />;
}
