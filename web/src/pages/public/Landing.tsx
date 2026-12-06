import { Link } from "react-router-dom";
import { Gate, Logo } from "../../ui/Logo";

const STEPS = [
  ["Tell us what you need", "Pick the services — posts, reels, ads, order handling — and describe your business."],
  ["We review and price it", "Our team studies your request and sets one clear price. No bidding, no haggling."],
  ["Vetted freelancers deliver", "Your project is split into tasks and offered to approved freelancers matched by skill."],
  ["Reviewed before you see it", "Every delivery is checked by our team. You get finished work, not drafts."],
];

export default function Landing() {
  return (
    <div className="public">
      <header className="hero">
        <div className="pub-nav" style={{ position: "relative", zIndex: 2 }}>
          <Logo onDark sub="Your online presence, world-class" />
          <div className="row"><Link className="btn ghost" style={{ color: "#fff", borderColor: "rgba(255,255,255,.35)" }} to="/solutions">Solutions</Link><Link className="btn ghost" style={{ color: "#fff", borderColor: "rgba(255,255,255,.35)" }} to="/login">Sign in</Link><Link className="btn gold" to="/register">Get started</Link></div>
        </div>
        <div className="arch-pattern" style={{ position: "absolute", inset: 0, opacity: .9 }} aria-hidden="true" />
        <div className="inner">
          <div className="stack lg">
            <span className="badge gold" style={{ justifySelf: "start" }}>Managed online presence</span>
            <h1>Your business online, <em>without hiring a team.</em></h1>
            <p className="lead">Posts, reels, paid ads and order replies — handled by a reviewed network of freelancers, managed by us. You focus on running the business.</p>
            <div className="row"><Link className="btn gold" to="/register">Start your project</Link><Link className="btn ghost" style={{ color: "#fff", borderColor: "rgba(255,255,255,.35)" }} to="/register?role=Freelancer">Work as a freelancer</Link></div>
          </div>
          <div className="hero-art" aria-hidden="true"><div className="gate"><Gate /></div></div>
        </div>
      </header>

      <section className="section stack lg">
        <div><h2>The problem we remove</h2>
          <p className="muted" style={{ maxWidth: "70ch" }}>To look professional online, an owner needs someone to answer orders, someone to post, someone to shoot reels and someone to run ads. That is a payroll, plus the job of managing all of it. Al-Alamia replaces that with one request and one price.</p></div>
        <div className="steps">{STEPS.map(([t, d]) => <div key={t} className="step card"><h3>{t}</h3><p className="muted small">{d}</p></div>)}</div>
      </section>

      <section className="section">
        <div className="grid two">
          <div className="card"><h3>For business owners</h3><p className="muted">One request, one price, finished work. Subscribe to marketing packages for steady visibility and reach us through the built-in support desk.</p><Link className="btn" to="/register">Create a client account</Link></div>
          <div className="card"><h3>For freelancers</h3><p className="muted">Offers matched to your skills, clear rewards, fair reviews and transparent earnings. The first eligible freelancer to accept a task gets it.</p><Link className="btn ghost" to="/register?role=Freelancer">Join as a freelancer</Link></div>
        </div>
      </section>
      <footer className="footer"><span>© {new Date().getFullYear()} Al-Alamia</span><span>Built by Team 4</span></footer>
    </div>
  );
}
