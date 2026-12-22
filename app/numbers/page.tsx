import type { Metadata } from "next";
import { DocPage } from "@/components/Doc";
import { getDoc } from "@/lib/content";

export function generateMetadata(): Metadata {
  return { title: getDoc("/numbers").doc.navTitle };
}

export default function Page() {
  return <DocPage href="/numbers" />;
}
