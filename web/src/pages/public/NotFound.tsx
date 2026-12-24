import { Link } from "react-router-dom";
import { Logo } from "../../ui/Logo";
import { SiteFooter } from "../../ui/SiteFooter";
import { PubActions } from "../../ui/PubNav";
import { tr } from "../../i18n";

function Body() {
  return (
    <>
      <p className="muted small">404</p>
      <h1>{tr("Page not found")}</h1>
      <p>{tr("The page you are looking for does not exist or has moved.")}</p>
      <div className="row" style={{ marginTop: "1.25rem" }}>
        <Link className="btn gold" to="/">{tr("Back to home")}</Link>
        <Link className="btn ghost" to="/solutions">{tr("Browse solutions")}</Link>
        <Link className="btn ghost" to="/contact">{tr("Contact us")}</Link>
      </div>
    </>
  );
}

/** Inside the signed-in app: just the message, the Shell around it stays. */
export function NotFoundInApp() { return <div className="card notfound"><Body /></div>; }

export default function NotFound() {
  return (
    <div className="public">
      <div className="topline"><Logo sub={tr("Your online presence, world-class")} /><PubActions /></div>
      <main className="section legal notfound" id="main"><Body /></main>
      <SiteFooter />
    </div>
  );
}
