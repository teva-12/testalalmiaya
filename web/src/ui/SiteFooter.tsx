import { Link } from "react-router-dom";

export function SiteFooter() {
  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} Al-Alamia. All rights reserved.</span>
      <nav className="row" aria-label="Legal" style={{ gap: "1.25rem" }}>
        <Link to="/solutions">Solutions</Link>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
      </nav>
    </footer>
  );
}
