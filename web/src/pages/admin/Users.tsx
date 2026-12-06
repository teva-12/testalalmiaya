import { useState } from "react";
import { api } from "../../api/client";
import type { Paged, UserAccount } from "../../api/types";
import { Async, Badge, ErrorBox, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDate } from "../../ui/format";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

export default function Users() {
  const [q, setQ] = useState(""); const [role, setRole] = useState(""); const [page, setPage] = useState(1);
  const l = useAsync(async () => { const r = await api.get<Paged<UserAccount> | UserAccount[]>("/api/admin/users", { Search: q || undefined, Role: role || undefined, PageNumber: page, PageSize: 15 }); return Array.isArray(r) ? { items: r, totalCount: r.length, pageNumber: 1, pageSize: r.length, totalPages: 1 } as Paged<UserAccount> : r; }, [q, role, page]);
  const a = useAction(); const toast = useToast();
  const toggle = (u: UserAccount) => a.run(async () => { await api.patch(`/api/admin/users/${encodeURIComponent(u.id)}/status`, { isActive: !u.isActive }); toast(u.isActive ? "Account deactivated." : "Account activated."); l.reload(); });
  return (
    <>
      <PageHead title={tr("Users")} sub={tr("Search accounts and switch them on or off.")} />
      <div className="row" style={{ marginBottom: "1rem" }}>
        <input className="input" style={{ maxWidth: 320 }} placeholder={tr("Search name or email")} aria-label={tr("Search users")} maxLength={100} value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select className="input" style={{ maxWidth: 200 }} aria-label={tr("Role")} value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}><option value="">{tr("All roles")}</option><option>{tr("Client")}</option><option>{tr("Freelancer")}</option><option>{tr("Admin")}</option></select>
      </div>
      <ErrorBox error={a.error} />
      <Async state={l}>{(p) => p.items.length === 0 ? <div className="card muted">{tr("No users found.")}</div> :
        <div className="card stack"><div className="table-wrap"><table className="table stackable"><thead><tr><th>{tr("Name")}</th><th>{tr("Role")}</th><th>{tr("Joined")}</th><th>{tr("Status")}</th><th /></tr></thead><tbody>
          {p.items.map((u) => <tr key={u.id}><td data-label={tr("Name")}><strong className="break">{u.fullName}</strong><div className="muted small break">{u.email}</div></td><td data-label={tr("Role")}>{u.roles.join(", ")}</td><td data-label={tr("Joined")}>{fmtDate(u.createdAt)}</td><td data-label={tr("Status")}><Badge label={u.isActive ? { text: "Active", tone: "ok" } : { text: "Inactive", tone: "bad" }} /></td><td className="right">{!u.roles.includes("Admin") && <button className="btn ghost sm" disabled={a.busy} onClick={() => toggle(u)}>{u.isActive ? tr("Deactivate") : "Activate"}</button>}</td></tr>)}</tbody></table></div>
          {p.totalPages > 1 && <div className="row between"><button className="btn ghost sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>{tr("Previous")}</button><span className="muted small">Page {p.pageNumber} of {p.totalPages}</span><button className="btn ghost sm" disabled={page >= p.totalPages} onClick={() => setPage(page + 1)}>{tr("Next")}</button></div>}</div>}</Async>
    </>
  );
}
