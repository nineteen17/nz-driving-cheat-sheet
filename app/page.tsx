import { LinkCard } from "@/components/ui";
import { getSheet } from "@/lib/content";
import { TABS } from "@/lib/nav";

export default function Home() {
  const s = getSheet();
  return (
    <div className="tone-home">
      <section className="hero">
        <p className="pill">Aotearoa New Zealand · Car drivers</p>
        <h1>{s.title}</h1>
        <div className="hero-lead">
          <p>
            The NZ road rules you actually need, in short tables you can read at a glance.
            Pick a section below, find the situation you are in, then do what the row says.
          </p>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Sections</h2>
        <ul className="card-grid">
          {TABS.filter((t) => t.href !== "/").map((t) => (
            <li key={t.href}>
              <LinkCard href={t.href} title={t.label} sub={t.blurb} icon={t.icon} tone={t.tone} />
            </li>
          ))}
          <li>
            <LinkCard href="/sources" title="Sources" sub="Where these rules come from." icon="sources" tone="sources" />
          </li>
        </ul>
      </section>
    </div>
  );
}
