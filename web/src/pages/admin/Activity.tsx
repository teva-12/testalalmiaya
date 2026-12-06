import { useState } from "react";
import { api } from "../../api/client";
import type { AuditEntry, Paged } from "../../api/types";
import { Async, PageHead, useAsync } from "../../ui/Components";
import { fmtDateTime } from "../../ui/format";
import { tr } from "../../i18n";

/** Who changed what and when: the read-only audit trail of every successful change on the platform. */
export default function Activity() {
  const [method, setMethod] = useState(""); const [page, setPage] = useState(1);
  const l = useAsync(() => api.get<Paged<AuditEntry>>("/api/admin/audit-logs", { Method: method || undefined, Page: page, PageSize: 25 }), [method, page]);
  return (
    <>
      <PageHead title="Activity" sub="A read-only record of every change made on the platform. Entries are kept for 180 days." />
      <div className="row" style={{ marginBottom: "1rem" }}>
        <select className="input" style={{ maxWidth: 220 }} aria-label={tr("Type")} value={method} onChange={(e) => { setMethod(e.target.value); setPage(1); }}>
          <option value="">{tr("All changes")}</option><option value="POST">{tr("Created")}</option><option value="PUT">{tr("Edited")}</option><option value="PATCH">{tr("Status changes")}</option><option value="DELETE">{tr("Deleted")}</option>
        </select>
      </div>
      <Async state={l}>{(p) => p.items.length === 0 ? <div className="card muted">{tr("No activity yet.")}</div> :
        <div className="card stack"><div className="table-wrap"><table className="table stackable"><thead><tr><th>{tr("When")}</th><th>{tr("Who")}</th><th>{tr("Action")}</th><th>{tr("Request")}</th></tr></thead><tbody>
          {p.items.map((x) => <tr key={x.id}>
            <td data-label={tr("When")}>{fmtDateTime(x.createdAt)}</td>
            <td data-label={tr("Who")}><strong className="break">{x.userEmail ?? "—"}</strong><div className="muted small">{x.role ?? ""}</div></td>
            <td data-label={tr("Action")}><span className="badge">{x.method}</span> <span className="small">{x.action}</span></td>
            <td data-label={tr("Request")} className="small break">{x.path}</td></tr>)}
        </tbody></table></div>
        {p.totalPages > 1 && <div className="row between"><button className="btn ghost sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>{tr("Previous")}</button><span className="muted small">{tr("Page")} {p.pageNumber} {tr("of")} {p.totalPages}</span><button className="btn ghost sm" disabled={page >= p.totalPages} onClick={() => setPage(page + 1)}>{tr("Next")}</button></div>}</div>}
      </Async>
    </>
  );
}
