import fs from "node:fs";
import path from "node:path";
import GithubSlugger from "github-slugger";
import ReactMarkdown from "react-markdown";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

type Heading = { depth: 2 | 3; text: string; id: string };

function loadSheet() {
  const raw = fs.readFileSync(path.join(process.cwd(), "content", "cheat-sheet.md"), "utf8");
  const lines = raw.replace(/\r\n/g, "\n").split("\n");

  // Pull the H1 title and the "date · author" line out for the page header.
  const titleIdx = lines.findIndex((l) => l.startsWith("# "));
  const title = titleIdx >= 0 ? lines[titleIdx].slice(2).trim() : "NZ driving cheat sheet";
  let meta = "";
  let bodyStart = titleIdx + 1;
  while (bodyStart < lines.length && lines[bodyStart].trim() === "") bodyStart++;
  if (lines[bodyStart]?.includes("·")) {
    meta = lines[bodyStart].replace(/@/g, "").trim();
    bodyStart++;
  }
  const body = lines.slice(bodyStart).join("\n").trim();

  // Build the table of contents with the same slugger rehype-slug uses.
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  let inFence = false;
  for (const line of body.split("\n")) {
    if (line.startsWith("```")) inFence = !inFence;
    if (inFence) continue;
    const m = /^(#{2,6})\s+(.*)$/.exec(line);
    if (!m) continue;
    const text = m[2].replace(/\*\*|__|`/g, "").trim();
    const id = slugger.slug(text);
    if (m[1].length <= 3) headings.push({ depth: m[1].length as 2 | 3, text, id });
  }

  return { title, meta, body, headings };
}

function Toc({ headings }: { headings: Heading[] }) {
  return (
    <ul className="toc-list">
      {headings.map((h) => (
        <li key={h.id} className={h.depth === 3 ? "toc-sub" : undefined}>
          <a href={`#${h.id}`}>{h.text}</a>
        </li>
      ))}
    </ul>
  );
}

export default function Page() {
  const { title, meta, body, headings } = loadSheet();

  return (
    <>
      <header className="hero" id="top">
        <div className="hero-inner">
          <p className="eyebrow">Aotearoa · Road code quick reference</p>
          <h1>{title}</h1>
          {meta && <p className="meta">{meta}</p>}
        </div>
      </header>

      <details className="toc-mobile">
        <summary>Contents</summary>
        <Toc headings={headings} />
      </details>

      <div className="layout">
        <nav className="toc" aria-label="Contents">
          <p className="toc-title">Contents</p>
          <Toc headings={headings} />
        </nav>

        <main className="sheet">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeSlug]}
            components={{
              table: ({ node, ...props }) => (
                <div className="table-wrap">
                  <table {...props} />
                </div>
              ),
              a: ({ node, href, ...props }) => {
                const external = !!href && /^https?:/.test(href);
                return (
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    {...props}
                  />
                );
              },
            }}
          >
            {body}
          </ReactMarkdown>

          <footer className="foot">
            <a href="#top">Back to top ↑</a>
          </footer>
        </main>
      </div>
    </>
  );
}
