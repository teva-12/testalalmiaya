import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { tr, useLang } from "../i18n";

const BRAND = "Al-Alamia";

const EXACT: Record<string, string> = {
  "/": "Your online presence, world-class",
  "/solutions": "Solutions",
  "/login": "Sign in",
  "/register": "Create account",
  "/forgot-password": "Forgot password",
  "/reset-password": "Reset password",
  "/privacy": "Privacy Policy",
  "/terms": "Terms of Service",
  "/about": "About us",
  "/faq": "Questions and answers",
  "/contact": "Contact us",
  "/app/client": "My projects",
  "/app/client/new": "New project",
  "/app/client/marketing": "Marketing packages",
  "/app/client/meetings": "Meetings",
  "/app/freelancer": "Overview",
  "/app/freelancer/offers": "Offers",
  "/app/freelancer/tasks": "My tasks",
  "/app/freelancer/earnings": "Earnings",
  "/app/freelancer/profile": "Profile",
  "/app/freelancer/skills-test": "Skills test",
  "/app/freelancer/portfolio": "Portfolio",
  "/app/admin": "Overview",
  "/app/admin/projects": "Projects",
  "/app/admin/tasks": "Tasks",
  "/app/admin/submissions": "Freelancer deliveries",
  "/app/admin/meetings": "Meetings",
  "/app/admin/freelancers": "Freelancers",
  "/app/admin/users": "Users",
  "/app/admin/blocks": "Blocked freelancers",
  "/app/admin/activity": "Activity",
  "/app/admin/services": "Services",
  "/app/admin/solutions": "Solutions",
  "/app/admin/marketing": "Marketing packages",
  "/app/admin/tracks": "Tracks and skills",
  "/app/support": "Support",
  "/app/notifications": "Notifications",
  "/app/account": "Account",
};

const PREFIX: [string, string][] = [
  ["/solutions/", "Solutions"],
  ["/app/client/projects/", "Project"],
  ["/app/freelancer/tasks/", "Task"],
  ["/app/admin/tasks/", "Task"],
  ["/app/support/", "Support ticket"],
];

/** English title key for a path, or null when the page is unknown (404). */
export function titleKeyFor(path: string): string | null {
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path;
  if (EXACT[clean]) return EXACT[clean];
  const hit = PREFIX.find(([p]) => clean.startsWith(p));
  return hit ? hit[1] : null;
}

export function pageTitle(path: string): string {
  const key = titleKeyFor(path);
  if (!key) return `${tr("Page not found")} · ${BRAND}`;
  return path === "/" ? `${BRAND} · ${tr(key)}` : `${tr(key)} · ${BRAND}`;
}

/** Keeps document.title (and the page language) in step with the route and the selected language. */
export function PageTitle() {
  const { pathname } = useLocation();
  const { lang } = useLang();
  useEffect(() => { document.title = pageTitle(pathname); }, [pathname, lang]);
  return null;
}
