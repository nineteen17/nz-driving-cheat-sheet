import { DocList, DocPage } from "@/components/Doc";
import { Markdown } from "@/components/Markdown";
import { getSheet } from "@/lib/content";

export default function Home() {
  const s = getSheet();
  const situations = s.docs.filter((d) => d.group === "Situations");
  const reference = s.docs.filter((d) => d.group === "Reference");
  return (
    <DocPage
      href="/"
      toc={[
        { text: "How to use it", id: "how-to-use-it" },
        { text: "Situations", id: "situations" },
        { text: "Reference", id: "reference" },
      ]}
    >
      <div className="prose">
        <Markdown>{s.intro}</Markdown>
        <p>
          It covers the rules that matter most day to day, written as short, plain instructions.
          It isn’t the whole road code.
        </p>

        <h2 id="how-to-use-it">How to use it</h2>
        <ul>
          <li>Start with <strong>Key rules</strong> and learn them by heart.</li>
          <li>Out on the road, open the <strong>situation</strong> you are in and do what the row says.</li>
          <li>Use <strong>search</strong> to jump straight to something, like “school bus” or “flush median”.</li>
        </ul>

        <h2 id="situations">Situations</h2>
      </div>
      <DocList docs={situations} />
      <div className="prose">
        <h2 id="reference">Reference</h2>
      </div>
      <DocList docs={reference} />
    </DocPage>
  );
}
