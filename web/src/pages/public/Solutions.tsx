import { SiteFooter } from "../../ui/SiteFooter";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { api, ApiError } from "../../api/client";
import { useAuth } from "../../auth/AuthContext";
import type { Solution } from "../../api/types";
import { Async, Empty, useAsync } from "../../ui/Components";
import { Logo } from "../../ui/Logo";
import { hasDemo, SolutionDemo } from "./SolutionDemos";
import { LangSwitch, tr } from "../../i18n";
import { ExamplesGallery } from "../../ui/Examples";
import { fmtMoney } from "../../ui/format";

function PublicPage({ children }: { children: ReactNode }) {
  const { user, role } = useAuth();
  return (
    <div className="public">
      <div className="topline">
        <Logo sub={tr("Your online presence, world-class")} />
        <div className="row"><LangSwitch /><Link className="btn ghost sm" to="/">{tr("Home")}</Link>{user ? <Link className="btn gold sm" to={role === "Admin" ? "/app/admin" : role === "Freelancer" ? "/app/freelancer" : "/app/client"}>{tr("My account")}</Link> : <Link className="btn gold sm" to="/login">{tr("Sign in")}</Link>}</div>
      </div>
      <main className="section stack lg">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function PriceCard({ s }: { s: Solution }) {
  if (s.price <= 0 && s.customizationPrice == null) return null;
  return (
    <div className="price-card">
      {s.price > 0 && <div className="price-row"><span>{tr("Ready to use")}</span><strong>{fmtMoney(s.price)}</strong></div>}
      {s.customizationPrice != null && <div className="price-row"><span>{tr("Changes to fit your business")}</span><strong>+ {fmtMoney(s.customizationPrice)}</strong></div>}
      {s.price > 0 && s.customizationPrice != null && <div className="price-row total"><span>{tr("With changes")}</span><strong>{fmtMoney(s.price + s.customizationPrice)}</strong></div>}
      <p className="small muted" style={{ margin: 0 }}>{tr("If it already suits you, order it as it is. If you want changes, book a meeting and we agree the details together.")}</p>
    </div>
  );
}

export function Solutions() {
  const list = useAsync(() => api.get<Solution[]>("/api/solutions"));
  return (
    <PublicPage>
      <div><h1>{tr("Solutions for your business")}</h1>
        <p className="muted" style={{ maxWidth: "70ch" }}>Ready-made systems for restaurants, cafés and shops. Open any solution, try the demo, then ask us for it.</p></div>
      <Async state={list}>{(items) => items.length === 0
        ? <Empty title={tr("No solutions yet")}>{tr("Please check back soon.")}</Empty>
        : <div className="grid two">{items.map((s) => (
          <div key={s.id} className="card stack">
            <h3 style={{ margin: 0 }} className="break">{s.name}</h3>
            <p className="muted break">{s.tagline}</p>
            {s.price > 0 && <div className="price-line"><strong>{fmtMoney(s.price)}</strong><span className="small muted">{tr("ready to use")}</span></div>}
            <Link className="btn gold" style={{ justifySelf: "start" }} to={`/solutions/${s.slug}`}>{tr("See the demo")}</Link>
          </div>))}</div>}
      </Async>
      <ExamplesGallery />
    </PublicPage>
  );
}

export function SolutionPage() {
  const { slug = "" } = useParams();
  const { user, role } = useAuth();
  const state = useAsync(() => api.get<Solution>(`/api/solutions/${encodeURIComponent(slug)}`), [slug]);
  const notFound = state.error instanceof ApiError && state.error.status === 404;
  return (
    <PublicPage>
      <p><Link to="/solutions">← All solutions</Link></p>
      {notFound ? <Empty title={tr("Solution not found")}>{tr("It may have been removed.")} <Link to="/solutions">{tr("See all solutions")}</Link>.</Empty> : (
        <Async state={state}>{(s) => {
          const target = `/app/client/new?solution=${encodeURIComponent(s.slug)}`;
          return (
            <div className="stack lg">
              <div><h1 className="break">{s.name}</h1><p className="lead muted break">{s.tagline}</p></div>
              <div className="grid two">
                <div className="stack">
                  {hasDemo(s.slug) ? <SolutionDemo slug={s.slug} /> : <div className="card"><p className="muted">{tr("A live demo for this solution is coming soon.")}</p></div>}
                  <p className="muted small">{tr("This is an interactive preview. Nothing you do here is saved.")}</p>
                </div>
                <div className="card stack sol-info">
                  <p className="break" style={{ whiteSpace: "pre-line" }}>{s.description}</p>
                  {s.features.length > 0 && <ul className="stack sm" style={{ paddingInlineStart: "1.2rem", margin: 0 }}>{s.features.map((f) => <li key={f} className="break">{f}</li>)}</ul>}
                  <PriceCard s={s} />
                  {role === "Client"
                    ? <div className="stack sm"><Link className="btn gold" to={target}>{tr("Order it as it is")}</Link><Link className="btn ghost" to={`${target}&customize=1`}>{tr("I want changes. Book a meeting")}</Link></div>
                    : user
                      ? <p className="muted small">{tr("Sign in with a business account to request this solution.")}</p>
                      : <div className="stack sm"><Link className="btn gold" to={`/register?role=Client&next=${encodeURIComponent(target)}`}>{tr("Order it as it is")}</Link><Link className="btn ghost" to={`/register?role=Client&next=${encodeURIComponent(`${target}&customize=1`)}`}>{tr("I want changes. Book a meeting")}</Link></div>}
                  {!user && <p className="muted small">{tr("Already registered?")} <Link to={`/login?next=${encodeURIComponent(target)}`}>{tr("Sign in")}</Link></p>}
                </div>
              </div>
              <ExamplesGallery />
            </div>);
        }}</Async>)}
    </PublicPage>
  );
}
