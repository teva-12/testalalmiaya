import { Link } from "react-router-dom";
// Inlined into the JS bundle (data URI) so the logo never depends on separate files being uploaded.
import markColor from "../assets/alamia-mark-color.svg?inline";
import markDark from "../assets/alamia-mark-dark.svg?inline";
import { tr } from "../i18n";

/** Official Al-Alamia mark (from /brand) + wordmark lockup, as in the design prototype. */
export function Mark({ size = 40, onDark = false }: { size?: number; onDark?: boolean }) {
  return <img src={onDark ? markDark : markColor} height={size} alt="" style={{ width: "auto" }} />;
}

export function Logo({ to = "/", onDark = false, sub, size = 44 }: { to?: string; onDark?: boolean; sub?: string; size?: number }) {
  return (
    <Link className={`logo${onDark ? " on-dark" : ""}`} to={to} aria-label="Al-Alamia — العالمية">
      <Mark size={size} onDark={onDark} />
      <span className="logo-text"><b>Al-Alamia</b>{sub && <small>{tr(sub)}</small>}</span>
    </Link>
  );
}

export function Gate() {
  return <img src={markDark} alt="" style={{ width: "46%", height: "auto" }} />;
}
