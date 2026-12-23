import { useEffect, useState } from "react";
import { tr } from "../i18n";

export type Theme = "light" | "dark";
const KEY = "alalamia.theme";

export function currentTheme(): Theme {
  try { const s = localStorage.getItem(KEY); if (s === "light" || s === "dark") return s; } catch { /* storage blocked */ }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
export function applyTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "dark" ? "#0e1121" : "#242944");
}

const Sun = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>;
const Moon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" /></svg>;

/** Day / night switch. The choice is remembered; the first visit follows the device setting. */
export function ThemeSwitch({ className = "icon-btn" }: { className?: string }) {
  const [t, setT] = useState<Theme>(currentTheme);
  useEffect(() => { applyTheme(t); }, [t]);
  const next: Theme = t === "dark" ? "light" : "dark";
  const label = t === "dark" ? tr("Switch to day mode") : tr("Switch to night mode");
  return (
    <button type="button" className={className} aria-label={label} title={label}
      onClick={() => { try { localStorage.setItem(KEY, next); } catch { /* storage blocked */ } setT(next); }}>
      {t === "dark" ? <Sun /> : <Moon />}
    </button>
  );
}
