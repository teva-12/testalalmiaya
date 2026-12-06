import { Link } from "react-router-dom";
import { tr } from "../i18n";

export function SiteFooter() {
  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} Al-Alamia. {tr("All rights reserved.")}</span>
      <nav className="row" aria-label={tr("Legal")} style={{ gap: "1.25rem" }}>
        <Link to="/solutions">{tr("Solutions")}</Link>
        <Link to="/privacy">{tr("Privacy")}</Link>
        <Link to="/terms">{tr("Terms")}</Link>
      </nav>
    </footer>
  );
}
