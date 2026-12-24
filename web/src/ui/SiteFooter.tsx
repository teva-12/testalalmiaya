import { Link } from "react-router-dom";
import { CONTACT } from "../config/contact";
import { SocialLinks } from "./Contact";
import { tr } from "../i18n";

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="stack sm">
          <strong>Al-Alamia</strong>
          <a href={`mailto:${CONTACT.email}`} className="small">{CONTACT.email}</a>
          <SocialLinks />
        </div>
        <nav className="stack sm" aria-label={tr("Legal")}>
          <Link to="/solutions">{tr("Solutions")}</Link>
          <Link to="/about">{tr("About us")}</Link>
          <Link to="/faq">{tr("Questions and answers")}</Link>
          <Link to="/contact">{tr("Contact us")}</Link>
          <Link to="/privacy">{tr("Privacy")}</Link>
          <Link to="/terms">{tr("Terms")}</Link>
        </nav>
      </div>
      <span className="small">© {new Date().getFullYear()} Al-Alamia. {tr("All rights reserved.")}</span>
    </footer>
  );
}
