import type { Metadata } from "next";
import { DocList, DocPage } from "@/components/Doc";
import { getSheet } from "@/lib/content";

export const metadata: Metadata = { title: "Key rules" };

export default function KeyRules() {
  const s = getSheet();
  return (
    <DocPage
      href="/situations"
      lead="Learn these by heart. Then pick the situation you are in."
      toc={[
        { text: "The rules", id: "the-rules" },
        { text: "All situations", id: "all-situations" },
      ]}
    >
      <h2 id="the-rules" className="sr-only">The rules</h2>
      <ol className="rules">
        {s.essentials.map((e, i) => (
          <li key={i}>
            <span className="rule-num">{i + 1}</span>
            <span>
              <strong className="rule-title">{e.title}</strong>
              <span className="rule-text">{e.text}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="prose">
        <h2 id="all-situations">All situations</h2>
      </div>
      <DocList docs={s.situations} />
    </DocPage>
  );
}
