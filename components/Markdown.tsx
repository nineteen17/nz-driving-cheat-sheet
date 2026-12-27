import Link from "next/link";
import ReactMarkdown from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { DiagramGrid } from "./GiveWayDiagram";
import { DiagramButton } from "./DiagramButton";

/* Adds data-label to each table cell (from its column header) so tables can
   collapse into stacked cards on small screens. */
function textOf(n: any): string {
  if (n.type === "text") return n.value;
  return (n.children ?? []).map(textOf).join("");
}
function rehypeTableLabels() {
  const walk = (n: any) => {
    if (n.type === "element" && n.tagName === "table") {
      const kids = (n.children ?? []).filter((c: any) => c.type === "element");
      const thead = kids.find((c: any) => c.tagName === "thead");
      const headRow = thead?.children?.find((c: any) => c.tagName === "tr");
      const headers: string[] = (headRow?.children ?? [])
        .filter((c: any) => c.tagName === "th")
        .map((c: any) => textOf(c).trim());
      n.properties = { ...n.properties, className: [`cols-${headers.length}`] };
      for (const body of kids.filter((c: any) => c.tagName === "tbody")) {
        for (const tr of body.children ?? []) {
          let i = 0;
          for (const td of tr.children ?? []) {
            if (td.type === "element" && td.tagName === "td") {
              td.properties = { ...td.properties, dataLabel: headers[i++] ?? "" };
            }
          }
        }
      }
    }
    (n.children ?? []).forEach(walk);
  };
  return (tree: any) => walk(tree);
}

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug, rehypeTableLabels]}
        components={{
          pre: ({ node, ...props }) => {
            const code: any = node?.children?.[0];
            const cls: string[] = code?.properties?.className ?? [];
            if (cls.includes("language-diagram")) {
              const text = (code.children ?? []).map((c: any) => c.value ?? "").join("");
              return <DiagramGrid names={text.split(/\s+/).filter(Boolean)} />;
            }
            return <pre {...props} />;
          },
          table: ({ node, ...props }) => (
            <div className="table-wrap">
              <table {...props} />
            </div>
          ),
          a: ({ node, href, ...props }) => {
            if (href?.startsWith("#diagram:")) return <DiagramButton names={href.slice(9).split(",")} />;
            if (href?.startsWith("/")) return <Link href={href} {...props} />;
            const external = !!href && /^https?:/.test(href);
            return (
              <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...props} />
            );
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
