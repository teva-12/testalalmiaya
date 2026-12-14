import { SiteFooter } from "../../ui/SiteFooter";
import { PubActions } from "../../ui/PubNav";
import { SolutionCover, SolutionGallery } from "../../ui/SolutionImages";
import type { ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api, ApiError } from "../../api/client";
import { useAuth } from "../../auth/AuthContext";
import type { Solution } from "../../api/types";
import { Async, Empty, useAsync } from "../../ui/Components";
import { Logo } from "../../ui/Logo";
import { hasDemo, SolutionDemo } from "./SolutionDemos";
import { tr } from "../../i18n";
import { ExamplesGallery } from "../../ui/Examples";
import { fmtMoney } from "../../ui/format";
import { solutionText } from "../../ui/solutionText";
import { categoryTitle, CategoryTiles, MAINTENANCE_INCLUDES } from "../../ui/Catalog";
import { HelpBox } from "../../ui/Contact";

function PublicPage({ children, head }: { children: ReactNode; head?: ReactNode }) {
  const { user, role } = useAuth();
  return (
    <div className="public">
      <div className="topline">
        <Logo sub={tr("Your online presence, world-class")} />
        <PubActions showHome />
      </div>
      {head && <header className="pg-head"><div className="pg-head-in">{head}</div></header>}
      <main className="section stack lg">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function PriceCard({ s }: { s: Solution }) {
  if (s.price <= 0 && s.customizationPrice == null && s.monthlyFee <= 0) return null;
  return (
    <div className="price-card">
      {s.price > 0 && <div className="price-row"><span>{tr("Ready to use")}</span><strong>{fmtMoney(s.price)}</strong></div>}
      {s.customizationPrice != null && <div className="price-row"><span>{tr("Changes to fit your business")}</span><strong>+ {fmtMoney(s.customizationPrice)}</strong></div>}
      {s.price > 0 && s.customizationPrice != null && <div className="price-row total"><span>{tr("With changes")}</span><strong>{fmtMoney(s.price + s.customizationPrice)}</strong></div>}
      {s.monthlyFee > 0 && (
        <div className="stack sm" style={{ borderTop: "1px solid var(--border)", paddingTop: ".6rem" }}>
          <div className="price-row"><span>{tr("Monthly maintenance")}</span><strong>{fmtMoney(s.monthlyFee)} / {tr("month")}</strong></div>
          <ul className="includes small muted">{MAINTENANCE_INCLUDES.map((i) => <li key={i}>{tr(i)}</li>)}</ul>
        </div>)}
      <p className="small muted" style={{ margin: 0 }}>{tr("If it already suits you, order it as it is. If you want changes, book a meeting and we agree the details together.")}</p>
    </div>
  );
}

export function Solutions() {
  const list = useAsync(() => api.get<Solution[]>("/api/solutions"));
  const [sp, setSp] = useSearchParams();
  const cat = sp.get("c");
  const pick = (k: string) => setSp(cat === k ? {} : { c: k }, { replace: true });
  return (
    <PublicPage head={<><h1>{tr("What do you need?")}</h1>
      <p className="pg-sub">{tr("Choose what fits your business. Open any solution to see it, order it as it is, or ask us for changes.")}</p></>}>
      <Async state={list}>{(items) => {
        const counts: Record<string, number> = {};
        for (const s of items) counts[s.category] = (counts[s.category] ?? 0) + 1;
        const shown = cat ? items.filter((s) => s.category === cat) : items;
        return (
          <div className="stack lg">
            <CategoryTiles active={cat} onPick={pick} counts={counts} />
            {shown.length === 0
              ? <Empty title={tr("Nothing here yet")}>{tr("Tell us what you need and we will build it for you.")}</Empty>
              : <div className="grid two">{shown.map((s) => (
                <div key={s.id} className="card stack">
                  <SolutionCover slug={s.slug} alt={solutionText(s).name} />
                  <div><span className="badge">{categoryTitle(s.category)}</span><h3 style={{ margin: ".5rem 0 0" }} className="break">{solutionText(s).name}</h3></div>
                  <p className="muted break">{solutionText(s).tagline}</p>
                  {s.price > 0 && <div className="price-line"><strong>{fmtMoney(s.price)}</strong>{s.monthlyFee > 0 && <span className="small muted">+ {fmtMoney(s.monthlyFee)} / {tr("month")}</span>}</div>}
                  <Link className="btn gold" style={{ justifySelf: "start" }} to={`/solutions/${s.slug}`}>{tr("See details")}</Link>
                </div>))}</div>}
            <div className="card stack">
              <h3 style={{ margin: 0 }}>{tr("Need something different?")}</h3>
              <p className="muted" style={{ margin: 0 }}>{tr("Describe it in your own words. We reply with a price and a plan.")}</p>
              <Link className="btn ghost" style={{ justifySelf: "start" }} to={`/register?role=Client&next=${encodeURIComponent("/app/client/new?custom=1")}`}>{tr("Describe what you need")}</Link>
            </div>
          </div>);
      }}
      </Async>
      {(cat === "store" || cat === "website") && <ExamplesGallery title={tr("Stores and websites we built")} sub={tr("These are separate live websites we built for clients, shown as proof of our work. The ready systems above have their own pages.")} />}
    </PublicPage>
  );
}

export function SolutionPage() {
  const { slug = "" } = useParams();
  const { user, role } = useAuth();
  const state = useAsync(() => api.get<Solution>(`/api/solutions/${encodeURIComponent(slug)}`), [slug]);
  const notFound = state.error instanceof ApiError && state.error.status === 404;
  return (
    <PublicPage head={state.data ? <>
      <Link className="pg-back" to="/solutions">← {tr("All solutions")}</Link>
      <span className="pillbadge">{categoryTitle(state.data.category)}</span>
      <h1 className="break">{solutionText(state.data).name}</h1>
      <p className="pg-sub break">{solutionText(state.data).tagline}</p>
      {state.data.price > 0 && <p className="pg-price"><strong>{fmtMoney(state.data.price)}</strong>{state.data.monthlyFee > 0 && <span> + {fmtMoney(state.data.monthlyFee)} / {tr("month")}</span>}</p>}
    </> : <Link className="pg-back" to="/solutions">← {tr("All solutions")}</Link>}>
      {notFound ? <Empty title={tr("Solution not found")}>{tr("It may have been removed.")} <Link to="/solutions">{tr("See all solutions")}</Link>.</Empty> : (
        <Async state={state}>{(s) => {
          const target = `/app/client/new?solution=${encodeURIComponent(s.slug)}`;
          return (
            <div className="stack lg">
              <div className="grid two">
                <div className="stack">
                  <SolutionCover slug={s.slug} alt={solutionText(s).name} />
                  <SolutionGallery slug={s.slug} alt={solutionText(s).name} />
                  {hasDemo(s.slug) ? <SolutionDemo slug={s.slug} /> : <div className="card"><p className="muted">{tr("A live demo for this solution is coming soon.")}</p></div>}
                  <p className="muted small">{tr("This is an interactive preview. Nothing you do here is saved.")}</p>
                </div>
                <div className="card stack sol-info">
                  <p className="break" style={{ whiteSpace: "pre-line" }}>{solutionText(s).description}</p>
                  {solutionText(s).features.length > 0 && <ul className="stack sm" style={{ paddingInlineStart: "1.2rem", margin: 0 }}>{solutionText(s).features.map((f) => <li key={f} className="break">{f}</li>)}</ul>}
                  <PriceCard s={s} />
                  {role === "Client"
                    ? <div className="stack sm"><Link className="btn gold" to={target}>{tr("Order it as it is")}</Link><Link className="btn ghost" to={`${target}&customize=1`}>{tr("I want changes. Book a meeting")}</Link></div>
                    : user
                      ? <p className="muted small">{tr("Sign in with a business account to request this solution.")}</p>
                      : <div className="stack sm"><Link className="btn gold" to={`/register?role=Client&next=${encodeURIComponent(target)}`}>{tr("Order it as it is")}</Link><Link className="btn ghost" to={`/register?role=Client&next=${encodeURIComponent(`${target}&customize=1`)}`}>{tr("I want changes. Book a meeting")}</Link></div>}
                  <HelpBox message={`Hello Al-Alamia, I have a question about: ${solutionText(s).name}`} />
                  {!user && <p className="muted small">{tr("Already registered?")} <Link to={`/login?next=${encodeURIComponent(target)}`}>{tr("Sign in")}</Link></p>}
                </div>
              </div>
              {(s.category === "store" || s.category === "website") && <ExamplesGallery title={tr("Stores and websites we built")} sub={tr("These are separate live websites we built for clients, shown as proof of our work. The ready systems above have their own pages.")} />}
            </div>);
        }}</Async>)}
    </PublicPage>
  );
}
