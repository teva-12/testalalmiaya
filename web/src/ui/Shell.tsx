import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import type { Role } from "../api/types";
import { Logo } from "./Logo";
import { LangSwitch, tr } from "../i18n";
import { ThemeSwitch } from "./theme";
import { IBell, IBox, ICal, IChat, IFolder, IHome, IList, IMega, IMenu, IMoney, IOffer, IOut, IShield, ITask, IUser, IUsers } from "./Icons";

interface Item { to: string; label: string; short?: string; icon: ReactNode; end?: boolean }
interface Group { title?: string; items: Item[] }

const NAV: Record<Role, Group[]> = {
  Client: [{ items: [
    { to: "/app/client", label: "My projects", short: "Projects", icon: <IFolder />, end: true },
    { to: "/app/client/marketing", label: "Marketing packages", short: "Marketing", icon: <IMega /> },
    { to: "/app/client/meetings", label: "Meetings", icon: <ICal /> },
    { to: "/app/support", label: "Support", icon: <IChat /> },
  ] }],
  Freelancer: [{ items: [
    { to: "/app/freelancer", label: "Overview", icon: <IHome />, end: true },
    { to: "/app/freelancer/offers", label: "Offers", icon: <IOffer /> },
    { to: "/app/freelancer/tasks", label: "My tasks", short: "Tasks", icon: <ITask /> },
    { to: "/app/freelancer/earnings", label: "Earnings", icon: <IMoney /> },
    { to: "/app/freelancer/profile", label: "Profile", icon: <IUser /> },
    { to: "/app/freelancer/portfolio", label: "Portfolio", short: "Work", icon: <IBox /> },
    { to: "/app/support", label: "Support", icon: <IChat /> },
  ] }],
  Admin: [
    { items: [{ to: "/app/admin", label: "Overview", icon: <IHome />, end: true }] },
    { title: "Work", items: [
      { to: "/app/admin/projects", label: "Projects", icon: <IFolder /> },
      { to: "/app/admin/tasks", label: "Tasks", icon: <ITask /> },
      { to: "/app/admin/submissions", label: "Freelancer deliveries", short: "Deliveries", icon: <IShield /> },
      { to: "/app/admin/meetings", label: "Meetings", icon: <ICal /> },
    ] },
    { title: "People", items: [
      { to: "/app/admin/freelancers", label: "Freelancers", icon: <IUsers /> },
      { to: "/app/admin/blocks", label: "Blocked freelancers", short: "Blocked", icon: <IShield /> },
      { to: "/app/admin/users", label: "Users", icon: <IUser /> },
    ] },
    { title: "Catalog", items: [
      { to: "/app/admin/services", label: "Services", icon: <IBox /> },
      { to: "/app/admin/solutions", label: "Solutions", icon: <IBox /> },
      { to: "/app/admin/tracks", label: "Tracks and skills", icon: <IList /> },
      { to: "/app/admin/marketing", label: "Marketing packages", icon: <IMega /> },
    ] },
    { title: "Help", items: [{ to: "/app/support", label: "Support queue", icon: <IChat /> }, { to: "/app/admin/activity", label: "Activity", icon: <IList /> }] },
  ],
};

export function Shell() {
  const { user, role, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const loc = useLocation();
  const nav = useNavigate();

  useEffect(() => { setOpen(false); }, [loc.pathname]);
  useEffect(() => {
    let alive = true;
    const load = () => api.get<{ count: number }>("/api/notifications/unread-count").then((r) => alive && setUnread(r.count)).catch(() => {});
    load();
    const t = setInterval(load, 60_000);
    return () => { alive = false; clearInterval(t); };
  }, [loc.pathname]);

  if (!role) return null;
  const initials = (user?.fullName ?? "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
  const bell = (
    <Link to="/app/notifications" className="icon-btn" aria-label={tr("Notifications")}>
      <IBell />{unread > 0 && <span className="count">{unread > 99 ? "99+" : unread}</span>}
    </Link>
  );
  const doLogout = async () => { await logout(); nav("/", { replace: true }); };

  if (role !== "Admin") {
    const sub = role === "Client" ? "Your online presence, world-class" : "Freelancer platform";
    return (
      <div className="has-bottom-nav">
        <header className="appbar">
          <Logo to="/app" sub={sub} />
          <nav className="tabs-nav" aria-label={tr("Main navigation")}>
            {NAV[role][0]!.items.map((it) => <NavLink key={it.to} to={it.to} end={it.end}>{tr(it.label)}</NavLink>)}
          </nav>
          <div className="appbar-actions">
            {bell}
            <LangSwitch />
            <ThemeSwitch />
            <button className="icon-btn" aria-label={tr("Sign out")} title={tr("Sign out")} onClick={doLogout}><IOut size={18} /></button>
            <Link className="avatar" to="/app/account" aria-label={`Account — ${user?.fullName ?? ""}`}>{initials}</Link>
          </div>
        </header>
        <main className="content wide" id="main"><Outlet /></main>
        {(
          <nav className="bottom-nav" style={{ ["--cols" as string]: NAV[role][0]!.items.length }} aria-label={tr("Main navigation")}>
            {NAV[role][0]!.items.map((it) => <NavLink key={it.to} to={it.to} end={it.end}>{it.icon}<span>{tr(it.short ?? it.label)}</span></NavLink>)}
          </nav>)}
      </div>
    );
  }

  return (
    <div className="shell">
      <aside className={`sidebar${open ? " open" : ""}`} aria-label={tr("Main navigation")}>
        <Logo to="/app" onDark sub="Admin console" />
        <nav className="nav">
          {NAV[role].map((g, i) => (
            <div key={i} style={{ display: "contents" }}>
              {g.title && <div className="group">{tr(g.title)}</div>}
              {g.items.map((it) => (
                <NavLink key={it.to} to={it.to} end={it.end} className={({ isActive }) => (isActive ? "active" : "")}>{it.icon}<span>{tr(it.label)}</span></NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div style={{ marginTop: "auto" }}>
          <NavLink to="/app/account" className="nav-link" style={{ display: "flex", gap: ".7rem", padding: ".65rem .8rem", color: "#c9d2ea", textDecoration: "none", alignItems: "center", minHeight: 44 }}><span>{tr("Account")}</span></NavLink>
          <button className="btn ghost sm" style={{ width: "100%", color: "#c9d2ea", borderColor: "rgba(255,255,255,.2)", marginTop: ".4rem" }} onClick={doLogout}><IOut size={16} /> {tr("Sign out")}</button>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" aria-label={tr("Open menu")} aria-expanded={open} onClick={() => setOpen((o) => !o)}><IMenu /></button>
          <div className="spacer" />
          <LangSwitch />
          <ThemeSwitch />
          {bell}
          <Link className="avatar" to="/app/account" aria-label={`Account — ${user?.fullName ?? ""}`}>{initials}</Link>
        </header>
        <main className="content" id="main"><Outlet /></main>
      </div>
      {open && <div className="scrim" style={{ display: "block", position: "fixed", inset: 0, zIndex: 40 }} onClick={() => setOpen(false)} />}
    </div>
  );
}
export { IList };
