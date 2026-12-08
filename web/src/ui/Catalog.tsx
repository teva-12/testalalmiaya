import type { ReactNode } from "react";
import { tr } from "../i18n";

export interface Category { key: string; title: string; blurb: string; icon: ReactNode }

const svg = (d: ReactNode) => <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;

/** The catalogue groups. Keys match the API (alealamia.Domain.Constants.SolutionCategories). */
export const CATEGORIES: Category[] = [
  { key: "store", title: "Online store", blurb: "A ready shop for clothes, shoes, medicine or anything you sell.", icon: svg(<><path d="M4 7h16l-1.2 12.2a1 1 0 0 1-1 .8H6.2a1 1 0 0 1-1-.8L4 7Z" /><path d="M9 7V6a3 3 0 0 1 6 0v1" /></>) },
  { key: "restaurant", title: "Restaurants and cafés", blurb: "Brand identity, digital menu, cashier, kitchen, full management and online ordering.", icon: svg(<><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10" /><path d="M17 21V3c-2.2 1.2-3 3.7-3 6.5 0 1.6.8 2.5 3 2.5" /></>) },
  { key: "website", title: "Business website", blurb: "A professional website for your company, clinic or service.", icon: svg(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9s1-6.3 3.5-9Z" /></>) },
  { key: "app", title: "Mobile app", blurb: "Your own app on Android and iPhone.", icon: svg(<><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>) },
  { key: "other", title: "Something else", blurb: "Systems for attendance, management or anything specific to you.", icon: svg(<><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /></>) },
];

export const categoryTitle = (key: string) => tr(CATEGORIES.find((c) => c.key === key)?.title ?? "Something else");

/** Big tappable tiles, one per catalogue group. `onPick` makes them buttons; with `hrefFor` they are links. */
export function CategoryTiles({ active, onPick, counts }: { active?: string | null; onPick: (key: string) => void; counts?: Record<string, number> }) {
  return (
    <div className="cat-grid" role="list">
      {CATEGORIES.map((c) => (
        <button key={c.key} type="button" role="listitem" className={`cat-tile${active === c.key ? " on" : ""}`} aria-pressed={active === c.key} onClick={() => onPick(c.key)}>
          <span className="cat-ico">{c.icon}</span>
          <span className="cat-txt"><strong>{tr(c.title)}</strong><span className="small muted">{tr(c.blurb)}</span></span>
          {counts && counts[c.key] != null && <span className="badge">{counts[c.key]}</span>}
        </button>))}
    </div>
  );
}

/** What the monthly maintenance subscription covers. The same for every solution. */
export const MAINTENANCE_INCLUDES = ["Hosting and domain", "Technical support and fixing faults", "Small edits every month"];
