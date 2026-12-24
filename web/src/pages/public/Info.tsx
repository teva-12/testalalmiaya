import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { Logo } from "../../ui/Logo";
import { SiteFooter } from "../../ui/SiteFooter";
import { PubActions } from "../../ui/PubNav";
import { SocialLinks } from "../../ui/Contact";
import { CONTACT, waLink } from "../../config/contact";
import { tr } from "../../i18n";

function Frame({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <div className="public">
      <div className="topline"><Logo sub={tr("Your online presence, world-class")} /><PubActions showHome /></div>
      <main className="section legal info" id="main">
        <h1>{tr(title)}</h1>
        <p className="lead">{tr(lead)}</p>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

export function About() {
  const steps: [string, string][] = [
    ["You tell us what you need", "Pick a ready solution or describe your own idea. We review it and reply with one clear price."],
    ["We split the work", "Our team breaks the project into tasks and offers each one to freelancers who have the right skills."],
    ["We check every delivery", "Nothing reaches you before our team has reviewed it. If something is off, it goes back for a revision."],
  ];
  return (
    <Frame title="About Al-Alamia" lead="Al-Alamia puts small businesses online and keeps the work organised from the first request to the final delivery.">
      <h2>{tr("Why we built it")}</h2>
      <p>{tr("Business owners want a serious online presence but do not know who to trust. Freelancers want steady work with clear rewards and fair rules. Al-Alamia sits in the middle: it manages the project so that both sides know what is expected.")}</p>
      <h2>{tr("How it works")}</h2>
      <ol className="steps">{steps.map(([h, p]) => <li key={h}><strong>{tr(h)}</strong><span>{tr(p)}</span></li>)}</ol>
      <h2>{tr("What you can count on")}</h2>
      <ul>
        <li>{tr("The price is set up front. There are no surprises.")}</li>
        <li>{tr("Freelancers are approved by our team before they receive any work.")}</li>
        <li>{tr("Every delivery is reviewed before it reaches you.")}</li>
        <li>{tr("The whole platform works in Arabic and English.")}</li>
      </ul>
      <h2>{tr("Who is behind it")}</h2>
      <p>{tr("Al-Alamia was built by Team 4: Menna Reda, Merna Abdelfattah, Mohamed Tawfik, Abdelrahman Khaled and Nahed Magdy, during Rowad Initiative Round 5 by ITC, under the supervision of Eng. Ibrahim and Dr. Raslan.")}</p>
      <div className="row" style={{ marginTop: "1.25rem" }}>
        <Link className="btn gold" to="/solutions">{tr("Browse solutions")}</Link>
        <Link className="btn ghost" to="/contact">{tr("Contact us")}</Link>
      </div>
    </Frame>
  );
}

export const FAQ_ITEMS: [string, string][] = [
  ["How much does a project cost?", "Every ready solution shows its price. For your own idea, our team reviews the request and replies with one clear price before anything starts."],
  ["How do I pay?", "Payment is by transfer with Instapay or Vodafone Cash. The project page shows the details once the price is set."],
  ["Can I choose the freelancer?", "No. Our team assigns each task to a freelancer who has the right skills, so the quality stays consistent."],
  ["What if I am not happy with the result?", "Every delivery is reviewed by our team first. If something is not right, it is sent back for a revision before it reaches you."],
  ["How long does it take?", "Each task has its own deadline. You can follow the progress of your project at any time from your account."],
  ["How do I become a freelancer on Al-Alamia?", "Create a freelancer account, complete your profile and take the skills test. Our team reviews every application and approves it before you receive offers."],
  ["How do freelancers get paid?", "The reward is recorded in the freelancer's ledger once their delivery is approved, and only once."],
  ["Which languages does the platform support?", "Arabic and English, with right-to-left layout in Arabic. You can switch at any time."],
  ["How do I reach you?", "By WhatsApp, e-mail or our social pages. See the contact page."],
];

export function Faq() {
  return (
    <Frame title="Questions and answers" lead="Short answers to what people ask us most.">
      <div className="faq">
        {FAQ_ITEMS.map(([q, a]) => (
          <details key={q} className="faq-item"><summary>{tr(q)}</summary><p>{tr(a)}</p></details>
        ))}
      </div>
      <p style={{ marginTop: "1.25rem" }}>{tr("Still have a question?")} <Link to="/contact">{tr("Contact us")}</Link></p>
    </Frame>
  );
}

export function ContactPage() {
  const wa = waLink(tr("Hello Al-Alamia, I have a question."));
  return (
    <Frame title="Contact us" lead="We reply to every message. WhatsApp is the fastest way.">
      <div className="contact-grid">
        {wa && <a className="card contact-card" href={wa} target="_blank" rel="noopener noreferrer"><strong>WhatsApp</strong><span className="muted small">{tr("Usually within a few hours")}</span></a>}
        <a className="card contact-card" href={`mailto:${CONTACT.email}`}><strong>{tr("E-mail")}</strong><span className="muted small break">{CONTACT.email}</span></a>
      </div>
      <h2>{tr("Follow us")}</h2>
      <SocialLinks />
      <p className="muted small" style={{ marginTop: "1.5rem" }}>{tr("Already a client or a freelancer? Sign in and open Support to follow your request with our team.")}</p>
      <div className="row" style={{ marginTop: ".75rem" }}><Link className="btn ghost" to="/login">{tr("Sign in")}</Link><Link className="btn ghost" to="/faq">{tr("Questions and answers")}</Link></div>
    </Frame>
  );
}
