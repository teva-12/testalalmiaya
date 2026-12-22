import { useState } from "react";
import { api } from "../../api/client";
import type { BlockItem, FreelancerDetails } from "../../api/types";
import { Async, Empty, ErrorBox, PageHead, useAsync } from "../../ui/Components";
import { fmtDateTime } from "../../ui/format";
import { IShield } from "../../ui/Icons";
import { tr } from "../../i18n";

function Who({ id }: { id: number }) {
  const d = useAsync(() => api.get<FreelancerDetails>(`/api/admin/freelancers/${id}`).catch(() => null), [id]);
  const f = d.data;
  return <>{f ? <><strong className="break">{`${f.firstName} ${f.lastName}`.trim()}</strong><div className="muted small break">{f.email}</div></> : <span>#{id}</span>}</>;
}

function History({ id }: { id: number }) {
  const h = useAsync(() => api.get<BlockItem[]>(`/api/admin/freelancer-blocks/freelancers/${id}/history`), [id]);
  return <Async state={h}>{(l) => l.length === 0 ? <span className="muted small">{tr("No blocks yet")}</span> :
    <ul className="timeline">{l.map((b) => <li key={b.id}><span className="small">{fmtDateTime(b.startedAt)} → {fmtDateTime(b.endsAt)}</span><div className="small break">{b.reason}</div></li>)}</ul>}</Async>;
}

export default function Blocks() {
  const l = useAsync(() => api.get<BlockItem[]>("/api/admin/freelancer-blocks/active"));
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <PageHead title={tr("Blocked freelancers")} sub={tr("Freelancers who cannot receive offers right now. Blocks end on their own.")} />
      <ErrorBox error={l.error} />
      <Async state={l}>{(list) => list.length === 0 ? <div className="card"><Empty title={tr("Nobody is blocked")} icon={<IShield />} /></div> :
        <div className="card"><div className="table-wrap"><table className="table stackable"><thead><tr><th>{tr("Freelancer")}</th><th>{tr("Reason")}</th><th>{tr("Started")}</th><th>{tr("Ends")}</th><th /></tr></thead><tbody>
          {list.map((b) => <tr key={b.id}>
            <td data-label={tr("Freelancer")}><Who id={b.freelancerProfileId} /></td>
            <td data-label={tr("Reason")} className="break">{b.reason}</td>
            <td data-label={tr("Started")}>{fmtDateTime(b.startedAt)}</td>
            <td data-label={tr("Ends")}>{fmtDateTime(b.endsAt)}</td>
            <td><button className="btn ghost sm" onClick={() => setOpen(open === b.freelancerProfileId ? null : b.freelancerProfileId)}>{tr("History")}</button>{open === b.freelancerProfileId && <History id={b.freelancerProfileId} />}</td>
          </tr>)}
        </tbody></table></div></div>}</Async>
    </>
  );
}
