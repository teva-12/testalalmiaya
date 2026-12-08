import { useState } from "react";
import { EXAMPLES, type LiveExample } from "../pages/public/examples";
import { tr } from "../i18n";

function Shot({ e }: { e: LiveExample }) {
  const [broken, setBroken] = useState(false);
  const host = e.url.replace(/^https?:\/\//, "");
  return (
    <div className="shot" aria-hidden={broken ? undefined : true}>
      <div className="shot-bar"><i /><i /><i /><span className="shot-url">{host}</span></div>
      {broken
        ? <div className="shot-fallback"><strong>{e.name}</strong><span>{host}</span></div>
        : <img src={`/examples/${e.key}.jpg`} alt="" loading="lazy" onError={() => setBroken(true)} />}
    </div>
  );
}

/** Real sites we built. Each card opens the live site in a new tab so a visitor can judge the quality first-hand. */
export function ExamplesGallery({ title, sub }: { title?: string; sub?: string }) {
  return (
    <section className="stack">
      <div><h2>{title ?? tr("See our work live")}</h2><p className="muted" style={{ maxWidth: "70ch" }}>{sub ?? tr("Real websites we built. Open one and try it. If it is what you need, order it as it is. If you want changes, ask us for a meeting.")}</p></div>
      <div className="grid two">{EXAMPLES.map((e) => (
        <a key={e.key} className="card example" href={e.url} target="_blank" rel="noopener noreferrer">
          <Shot e={e} />
          <div className="row between" style={{ flexWrap: "nowrap" }}>
            <div><strong>{e.name}</strong><div className="small muted">{tr(e.kind)}</div></div>
            <span className="btn ghost sm" aria-hidden="true">{tr("Open live site")} ↗</span>
          </div>
          <p className="small muted" style={{ margin: 0 }}>{tr(e.blurb)}</p>
          <span className="sr-only">{tr("Opens in a new tab")}</span>
        </a>))}</div>
    </section>
  );
}
