import { Link } from "react-router-dom";
import { Logo } from "../../ui/Logo";
import { SiteFooter } from "../../ui/SiteFooter";
import { LangSwitch, tr } from "../../i18n";
import { ThemeSwitch } from "../../ui/theme";

const CONTACT = "alalamia.platform@gmail.com";
const UPDATED = "6 December 2026";

function LegalFrame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="public">
      <div className="topline"><Logo sub={tr("Your online presence, world-class")} /><div className="row"><LangSwitch /><ThemeSwitch /><Link className="btn ghost sm" to="/">{tr("Home")}</Link></div></div>
      <main className="section legal" id="main">
        <h1>{title}</h1>
        <p className="muted small">Last updated {UPDATED}</p>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

export function Privacy() {
  return (
    <LegalFrame title={tr("Privacy Policy")}>
      <p>Al-Alamia ("we", "us") runs a platform that connects business owners with vetted freelancers and manages their online presence. This policy explains what we collect, why, and the choices you have.</p>
      <h2>{tr("What we collect")}</h2>
      <ul>
        <li><b>{tr("Account details:")}</b> name, e-mail address and a password (stored only as a salted hash). If you sign in with Google we receive your name and verified e-mail address from Google; we never see your Google password.</li>
        <li><b>{tr("Business and profile details:")}</b> what you enter in your business profile, freelancer profile, portfolio and project requests.</li>
        <li><b>{tr("Work content:")}</b> files, messages, task deliveries and support tickets you submit through the platform.</li>
        <li><b>{tr("Technical data:")}</b> sign-in sessions, security logs and the e-mail notifications we send you.</li>
      </ul>
      <h2>{tr("How we use it")}</h2>
      <ul>
        <li>{tr("To run the service: create your account, match work, show progress and send notifications about your projects and tasks.")}</li>
        <li>{tr("To keep the platform secure and prevent abuse.")}</li>
        <li>{tr("To support you and to reply to your requests.")}</li>
      </ul>
      <p>{tr("We do not sell your personal data and we do not use it for third-party advertising.")}</p>
      <h2>{tr("Who can see it")}</h2>
      <p>{tr("Administrators of the platform can see account, project and task information needed to manage the service. Clients and freelancers see only what is needed to work together on a shared project. Service providers that host our infrastructure and send e-mail process data on our behalf.")}</p>
      <h2>{tr("Retention and your choices")}</h2>
      <p>{tr("We keep your data while your account is active and as long as the law requires. You can ask us to correct or delete your account and personal data, or to export it, by writing to")} <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. You can reset your password at any time from the sign-in page.</p>
      <h2>{tr("Security")}</h2>
      <p>{tr("Connections are encrypted, passwords are hashed, sessions expire, and access is limited by role. No system is perfectly secure; if we learn of a breach affecting you we will tell you.")}</p>
      <h2>{tr("Contact")}</h2>
      <p>{tr("Questions about this policy:")} <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
    </LegalFrame>
  );
}

export function Terms() {
  return (
    <LegalFrame title={tr("Terms of Service")}>
      <p>{tr("By creating an account or using Al-Alamia you agree to these terms.")}</p>
      <h2>{tr("The service")}</h2>
      <p>{tr("Al-Alamia lets business owners request managed online-presence services and lets approved freelancers deliver tasks on those projects. We review projects, set prices and manage delivery.")}</p>
      <h2>{tr("Accounts")}</h2>
      <ul>
        <li>{tr("You must give accurate information and keep your sign-in details secure. You are responsible for activity under your account.")}</li>
        <li>{tr("Freelancer accounts are subject to approval and may be paused or removed if work or conduct does not meet our standards.")}</li>
      </ul>
      <h2>{tr("Clients")}</h2>
      <p>{tr("A project begins when we confirm its scope and price. You agree to provide the material and approvals needed to deliver it, and to pay the agreed price.")}</p>
      <h2>{tr("Freelancers")}</h2>
      <p>{tr("You agree to deliver accepted tasks on time and to the agreed quality, to submit only work you have the right to use, and to keep client information confidential. Payments follow the task terms shown to you before you accept.")}</p>
      <h2>{tr("Acceptable use")}</h2>
      <p>{tr("Do not misuse the platform: no unlawful, misleading or infringing content, no attempts to break its security, and no sharing of other people's data.")}</p>
      <h2>{tr("Content and intellectual property")}</h2>
      <p>{tr("You keep ownership of the material you provide. Delivered work belongs to the client once the project is paid for, unless the project terms say otherwise. You allow us to host and process your content to run the service.")}</p>
      <h2>{tr("Availability and liability")}</h2>
      <p>{tr("We work to keep the service available but do not guarantee it will be uninterrupted. To the extent the law allows, our liability is limited to the amount paid for the affected project.")}</p>
      <h2>{tr("Changes and contact")}</h2>
      <p>{tr("We may update these terms and will post the new date above. Questions:")} <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
    </LegalFrame>
  );
}
