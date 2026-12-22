import { Markdown } from "@/components/Markdown";
import { LinkCard, SituationGrid } from "@/components/ui";
import { getSheet, SECTION_TONES } from "@/lib/content";

export default function Home() {
  const s = getSheet();
  return (
    <>
      <section className="hero">
        <p className="pill">Aotearoa New Zealand · Car drivers</p>
        <h1>{s.title}</h1>
        {s.intro && (
          <div className="hero-lead">
            <Markdown>{s.intro}</Markdown>
          </div>
        )}
      </section>

      <section className="section">
        <h2 className="section-title">{s.essentialsTitle}</h2>
        <ol className="essentials">
          {s.essentials.map((e, i) => (
            <li key={i} className={`essential tone-${e.tone}`}>
              <span className="essential-num">{i + 1}</span>
              <p className="essential-title">{e.title.replace(/\.$/, "")}</p>
              <p className="essential-text">{e.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section">
        <h2 className="section-title">{s.situationsTitle}</h2>
        <SituationGrid situations={s.situations} />
      </section>

      <section className="section">
        <h2 className="section-title">Quick reference</h2>
        <ul className="card-grid">
          <li><LinkCard href="/numbers" title={s.numbers.title} sub="Speed limits, alcohol, child seats" icon="gauge" tone={SECTION_TONES.numbers} /></li>
          <li><LinkCard href="/acronyms" title={s.acronyms.title} sub="BINGO, SMOG, SLOW, WoF, RUC…" icon="book" tone={SECTION_TONES.acronyms} /></li>
          <li><LinkCard href="/licences" title={s.licences.title} sub="Conditions and 2027 changes" icon="id" tone={SECTION_TONES.licences} /></li>
          <li><LinkCard href="/sources" title={s.sources.title} sub="Where these rules come from" icon="sources" tone={SECTION_TONES.sources} /></li>
        </ul>
      </section>
    </>
  );
}
