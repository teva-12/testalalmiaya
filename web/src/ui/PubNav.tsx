import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useLang, tr } from "../i18n";
import { ThemeSwitch } from "./theme";

function Globe() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3z" /></svg>;
}

/** One consistent set of actions for every public page: a quiet language switch, two text links and one clear button. */
export function PubActions({ onDark = false, showSolutions = true, showHome = false, extra }: { onDark?: boolean; showSolutions?: boolean; showHome?: boolean; extra?: ReactNode }) {
  const { user, role } = useAuth();
  const { lang, setLang } = useLang();
  const home = role === "Admin" ? "/app/admin" : role === "Freelancer" ? "/app/freelancer" : "/app/client";
  return (
    <nav className={`pub-actions${onDark ? " on-dark" : ""}`} aria-label={tr("Main navigation")}>
      <button type="button" className="nav-lang" onClick={() => setLang(lang === "ar" ? "en" : "ar")}
        aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"} lang={lang === "ar" ? "en" : "ar"}>
        <Globe /><span>{lang === "ar" ? "EN" : "عربي"}</span>
      </button>
      <ThemeSwitch className="nav-lang" />
      {showHome && <Link className="nav-link hide-sm" to="/">{tr("Home")}</Link>}
      {showSolutions && <Link className="nav-link hide-sm" to="/solutions">{tr("Solutions")}</Link>}
      {extra}
      {user
        ? <Link className="btn gold sm" to={home}>{tr("My account")}</Link>
        : <><Link className="nav-link" to="/login">{tr("Sign in")}</Link><Link className="btn gold sm" to="/register">{tr("Get started")}</Link></>}
    </nav>
  );
}
