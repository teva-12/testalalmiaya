import { Link } from "react-router-dom";
import { ExamplesGallery } from "../../ui/Examples";
import { SiteFooter } from "../../ui/SiteFooter";
import { waLink } from "../../config/contact";
import { PLATFORMS, PlatformRow } from "../../ui/Social";
import { Logo } from "../../ui/Logo";
import { tr } from "../../i18n";
import { PubActions } from "../../ui/PubNav";

const STEPS = [
  ["Choose what you need", "Pick a ready system for your shop, restaurant or café, or describe something different."],
  ["See it first", "Open the live examples and the demo. If it suits you, order it as it is."],
  ["Want changes? Book a meeting", "We meet on Google Meet or Zoom and agree the changes and the price together."],
  ["We set it up and look after it", "Pay with Instapay or Vodafone Cash. Monthly maintenance covers hosting, support and small edits."],
];

interface Row { img: string; kicker: string; title: string; text: string; points: string[]; to: string; cta: string }
const ROWS: Row[] = [
  { img: "restaurant-management", kicker: "Restaurants and cafés", title: "Run the whole restaurant from one place", text: "Cashier, kitchen screen, digital menu and online orders talk to each other, so nothing is typed twice.",
    points: ["Cashier and kitchen screen", "Digital menu with a QR code", "Online orders land on the cashier", "Reports on your phone"], to: "/solutions?c=restaurant", cta: "See restaurant systems" },
  { img: "online-store", kicker: "Online store", title: "A ready shop for anything you sell", text: "Clothes, shoes, medicine or jewellery. Products with photos and options, a cart, orders for you to manage.",
    points: ["Product pages with photos and prices", "Simple cart and checkout", "Orders and their status for you", "Your colours and your domain"], to: "/solutions?c=store", cta: "See online stores" },
  { img: "mobile-app", kicker: "Mobile app", title: "Your own app on Android and iPhone", text: "Customers browse, order and follow their order. You send offers straight to their phones.",
    points: ["Browse the menu and order", "Order status updates", "Offers and notifications", "Android and iPhone"], to: "/solutions?c=app", cta: "See mobile apps" },
  { img: "brand-identity", kicker: "Brand identity", title: "A look people remember", text: "Logo, colours and type, applied to your menu, cups, signs and social pages so everything feels like one brand.",
    points: ["Logo and colour palette", "Menu and packaging", "Social media starter kit", "Files ready for print"], to: "/solutions/brand-identity", cta: "See brand identity" },
];

export function Landing() {
  const wa = waLink("Hello Al-Alamia, I would like to know more.");
  return (
    <div className="public lp">
      <header className="lp-top">
        <div className="lp-bar"><Logo size={40} /><PubActions extra={<a className="nav-link hide-sm" href="#freelancers">{tr("For freelancers")}</a>} /></div>
      </header>

      <main id="main">
      <section className="lp-hero">
        <div className="lp-hero-in">
          <div className="lp-hero-txt stack lg">
            <span className="lp-eyebrow">{tr("Ready systems for your business")}</span>
            <h1>{tr("Everything your business runs on. ")}<em>{tr("Built, launched and looked after.")}</em></h1>
            <p className="lead">{tr("Online stores, restaurant systems, websites and apps. Ready to use, priced up front, with support included.")}</p>
            <div className="row">
              <Link className="btn gold lg" to="/solutions">{tr("Explore solutions")}</Link>
              {wa ? <a className="btn ghost lg" href={wa} target="_blank" rel="noopener noreferrer">{tr("Chat on WhatsApp")}</a> : <Link className="btn ghost lg" to="/register">{tr("Create an account")}</Link>}
            </div>
            <ul className="lp-facts">
              <li>{tr("Prices shown up front")}</li>
              <li>{tr("Instapay and Vodafone Cash")}</li>
              <li>{tr("Hosting and support included")}</li>
            </ul>
          </div>
          <div className="lp-hero-art" aria-hidden="true">
            <img className="lp-shot main" src="/solutions/restaurant-management.jpg" alt="" width={1200} height={560} />
            <img className="lp-shot phone" src="/solutions/digital-menu.jpg" alt="" width={1200} height={560} />
            <div className="lp-chip"><i />{tr("New order #1051")}<b>{tr("Preparing")}</b></div>
          </div>
        </div>
      </section>

      <section className="lp-sec lp-split">
        <Link to="/solutions" className="lp-panel biz">
          <span className="lp-eyebrow dark">{tr("For businesses")}</span>
          <h2>{tr("Get your business online")}</h2>
          <p>{tr("Choose a ready system, see it first, and order it as it is or ask for changes.")}</p>
          <span className="lp-link">{tr("Browse solutions")} <i aria-hidden="true">→</i></span>
        </Link>
        <a href="#freelancers" className="lp-panel free">
          <span className="lp-eyebrow dark">{tr("For freelancers")}</span>
          <h2>{tr("Work on real client projects")}</h2>
          <p>{tr("Offers matched to your skills, with the reward shown before you accept.")}</p>
          <span className="lp-link">{tr("How it works for you")} <i aria-hidden="true">→</i></span>
        </a>
      </section>

      <section className="lp-sec">
        <div className="lp-head"><h2>{tr("What we build")}</h2><p className="muted">{tr("Open any system to see it, then order it as it is or ask us for changes.")}</p></div>
        <div className="lp-rows">
          {ROWS.map((r, i) => (
            <article key={r.img} className={`lp-row${i % 2 ? " flip" : ""}`}>
              <div className="lp-row-pic"><img src={`/solutions/${r.img}.jpg`} alt={tr(r.title)} loading="lazy" width={1200} height={750} /></div>
              <div className="lp-row-txt stack">
                <span className="lp-eyebrow dark">{tr(r.kicker)}</span>
                <h3>{tr(r.title)}</h3>
                <p className="muted">{tr(r.text)}</p>
                <ul className="lp-points">{r.points.map((x) => <li key={x}>{tr(x)}</li>)}</ul>
                <Link className="btn ghost" style={{ justifySelf: "start" }} to={r.to}>{tr(r.cta)}</Link>
              </div>
            </article>))}
        </div>
      </section>

      <section className="lp-sec">
        <div className="lp-head"><h2>{tr("How it works")}</h2></div>
        <ol className="steps">{STEPS.map(([t, d]) => <li key={t} className="step"><h3>{tr(t)}</h3><p className="muted small">{tr(d)}</p></li>)}</ol>
      </section>

      <section className="lp-band">
        <div className="lp-band-in">
          <div className="lp-head light"><h2>{tr("Clear pricing, no surprises")}</h2><p>{tr("Every solution shows its price on its own page.")}</p></div>
          <div className="lp-price">
            <div><b>{tr("Ready to use")}</b><span>{tr("One payment for the system as it is.")}</span></div>
            <div><b>{tr("Your changes")}</b><span>{tr("Agreed with you in a meeting, then priced.")}</span></div>
            <div><b>{tr("Monthly maintenance")}</b><span>{tr("Hosting and domain, support and fixes, small monthly edits.")}</span></div>
          </div>
        </div>
      </section>

      <section id="freelancers" className="lp-sec lp-free">
        <div className="lp-free-txt stack lg">
          <span className="lp-eyebrow dark">{tr("For freelancers")}</span>
          <h2>{tr("Real projects, fair rules, clear pay")}</h2>
          <p className="muted">{tr("Al-Alamia sends tasks to the freelancers whose skills match. The first eligible freelancer to accept a task gets it.")}</p>
          <ul className="lp-points">
            <li>{tr("Offers matched to your skills")}</li>
            <li>{tr("The reward is shown before you accept")}</li>
            <li>{tr("Reviews and revisions handled in one place")}</li>
            <li>{tr("Your earnings are visible at all times")}</li>
          </ul>
          <div className="row"><Link className="btn gold lg" to="/register?role=Freelancer">{tr("Join as a freelancer")}</Link><Link className="btn ghost lg" to="/terms">{tr("Read the terms")}</Link></div>
        </div>
        <div className="lp-offer" aria-hidden="true">
          <div className="lp-offer-top"><span className="badge">{tr("New offer")}</span><span className="small muted">{tr("Example offer")}</span></div>
          <h3>{tr("Product pages for an online store")}</h3>
          <p className="small muted">{tr("Create 12 product pages with photos, options and prices.")}</p>
          <div className="lp-tags"><span>{tr("React")}</span><span>UI</span><span>E-commerce</span></div>
          <div className="lp-offer-bot"><div><small>{tr("Reward")}</small><strong>2,500 EGP</strong></div><div><small>{tr("Due")}</small><strong>5 {tr("days")}</strong></div><span className="btn gold sm">{tr("Accept")}</span></div>
        </div>
      </section>

      <section className="lp-sec">
        <div className="grid two">
          <div className="card stack"><h3>{tr("Need customers too?")}</h3><p className="muted">{tr("Add a marketing package and we manage your pages on the platforms you choose.")}</p><PlatformRow mono keys={PLATFORMS.map((p) => p.key)} size={32} /><Link className="btn gold" style={{ justifySelf: "start" }} to="/register?role=Client">{tr("Create a client account")}</Link></div>
          <div className="card stack"><h3>{tr("Talk to a person")}</h3><p className="muted">{tr("Not sure what fits? Tell us about your business and we will point you to the right system.")}</p>{wa ? <a className="btn ghost" style={{ justifySelf: "start" }} href={wa} target="_blank" rel="noopener noreferrer">{tr("Chat on WhatsApp")}</a> : <Link className="btn ghost" style={{ justifySelf: "start" }} to="/register">{tr("Create an account")}</Link>}</div>
        </div>
      </section>

      <section className="lp-sec"><ExamplesGallery title={tr("Stores and websites we built")} sub={tr("These are separate live websites we built for clients, shown as proof of our work. The ready systems above have their own pages.")} /></section>
      </main>
      <SiteFooter />
    </div>
  );
}
export default Landing;
