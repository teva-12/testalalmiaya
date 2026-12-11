import { ExamplesGallery } from "../../ui/Examples";
import { SiteFooter } from "../../ui/SiteFooter";
import { Link, useNavigate } from "react-router-dom";
import { CategoryTiles } from "../../ui/Catalog";
import { waLink } from "../../config/contact";
import { PLATFORMS, PlatformRow } from "../../ui/Social";
import { Gate, Logo } from "../../ui/Logo";
import { LangSwitch, tr } from "../../i18n";

const STEPS = [
  ["Choose what you need", "Pick a ready system for your shop, restaurant or café, or describe something different."],
  ["See it first", "Open the live examples and the demo. If it suits you, order it as it is."],
  ["Want changes? Book a meeting", "We meet on Google Meet or Zoom and agree the changes and the price together."],
  ["We set it up and look after it", "Pay with Instapay or Vodafone Cash. Monthly maintenance covers hosting, support and small edits."],
];

export default function Landing() {
  const nav = useNavigate();
  const wa = waLink("Hello Al-Alamia, I would like to know more.");
  return (
    <div className="public">
      <header className="hero">
        <div className="pub-nav" style={{ position: "relative", zIndex: 2 }}>
          <Logo onDark sub={tr("Your online presence, world-class")} />
          <div className="row"><LangSwitch /><Link className="btn ghost" style={{ color: "#fff", borderColor: "rgba(255,255,255,.35)" }} to="/solutions">{tr("Solutions")}</Link><Link className="btn ghost" style={{ color: "#fff", borderColor: "rgba(255,255,255,.35)" }} to="/login">{tr("Sign in")}</Link><Link className="btn gold" to="/register">{tr("Get started")}</Link></div>
        </div>
        <div className="arch-pattern" style={{ position: "absolute", inset: 0, opacity: .9 }} aria-hidden="true" />
        <div className="inner">
          <div className="stack lg">
            <span className="badge gold" style={{ justifySelf: "start" }}>{tr("Ready systems for your business")}</span>
            <h1>{tr("Take your business online, ")}<em>{tr("the easy way.")}</em></h1>
            <p className="lead">{tr("A ready online store, a digital menu, a cashier for your restaurant, a website or an app. Pick what you need, see it, and we set it up and look after it.")}</p>
            <div className="row"><Link className="btn gold" to="/solutions">{tr("Choose what you need")}</Link>{wa ? <a className="btn ghost" style={{ color: "#fff", borderColor: "rgba(255,255,255,.35)" }} href={wa} target="_blank" rel="noopener noreferrer">{tr("Chat on WhatsApp")}</a> : <Link className="btn ghost" style={{ color: "#fff", borderColor: "rgba(255,255,255,.35)" }} to="/register">{tr("Create an account")}</Link>}</div>
          </div>
          <div className="hero-art" aria-hidden="true"><div className="gate"><Gate /></div></div>
        </div>
      </header>

      <section className="section stack lg">
        <div><h2>{tr("What do you need?")}</h2>
          <p className="muted" style={{ maxWidth: "70ch" }}>{tr("Choose what fits your business. Open any solution to see it, order it as it is, or ask us for changes.")}</p></div>
        <CategoryTiles onPick={(k) => nav(`/solutions?c=${k}`)} />
      </section>

      <section className="section stack lg">
        <h2>{tr("How it works")}</h2>
        <div className="steps">{STEPS.map(([t, d]) => <div key={t} className="step card"><h3>{tr(t)}</h3><p className="muted small">{tr(d)}</p></div>)}</div>
      </section>

      <section className="section"><ExamplesGallery /></section>

      <section className="section">
        <div className="grid two">
          <div className="card stack"><h3>{tr("Need customers too?")}</h3><p className="muted">{tr("Add a marketing package and we manage your pages on the platforms you choose.")}</p><PlatformRow keys={PLATFORMS.map((p) => p.key)} size={32} /><Link className="btn gold" style={{ justifySelf: "start" }} to="/register?role=Client">{tr("Create a client account")}</Link></div>
          <div className="card"><h3>{tr("For freelancers")}</h3><p className="muted">{tr("Offers matched to your skills, clear rewards, fair reviews and transparent earnings. The first eligible freelancer to accept a task gets it.")}</p><Link className="btn ghost" to="/register?role=Freelancer">{tr("Join as a freelancer")}</Link></div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
