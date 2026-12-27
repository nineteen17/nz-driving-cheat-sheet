import type { Metadata } from "next";
import { DocPage } from "@/components/Doc";
import { GiveWayDiagram } from "@/components/GiveWayDiagram";
import { getSheet } from "@/lib/content";

export const metadata: Metadata = { title: "Key rules" };

export default function KeyRules() {
  const s = getSheet();
  return (
    <DocPage href="/situations" lead="Learn these by heart." toc={[]}>
      <ol className="rules">
        {s.essentials.map((e, i) => (
          <li key={i}>
            <span className="rule-num">{i + 1}</span>
            <span>
              <strong className="rule-title">{e.title}</strong>
              <span className="rule-text">{e.text}</span>
              {/turning/i.test(e.title) && <span className="rule-fig"><GiveWayDiagram name="turning" /></span>}
              {/top of the t/i.test(e.title) && <span className="rule-fig"><GiveWayDiagram name="t-intersection" /></span>}
            </span>
          </li>
        ))}
      </ol>
    </DocPage>
  );
}
