import { useState } from "react";
import { api } from "../../api/client";
import type { FreelancerDetails, PendingFreelancer } from "../../api/types";
import { Async, Empty, ErrorBox, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDate } from "../../ui/format";
import { IUsers } from "../../ui/Icons";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

export default function Freelancers() {
  const l = useAsync(() => api.get<PendingFreelancer[]>("/api/admin/freelancers/pending"));
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <PageHead title={tr("Freelancers")} sub={tr("Approve who may receive offers.")} />
      <Async state={l}>{(list) => list.length === 0 ? <div className="card"><Empty title={tr("Nobody is waiting")} icon={<IUsers />} /></div> :
        <div className="card"><div className="table-wrap"><table className="table stackable"><thead><tr><th>{tr("Name")}</th><th>{tr("Title")}</th><th>{tr("Track")}</th><th>{tr("Applied")}</th><th /></tr></thead><tbody>
          {list.map((f) => <tr key={f.id}><td data-label={tr("Name")}><strong className="break">{f.fullName}</strong><div className="muted small break">{f.email}</div></td><td data-label={tr("Title")} className="break">{f.title}</td><td data-label={tr("Track")}>{f.trackName}</td><td data-label={tr("Applied")}>{fmtDate(f.createdAt)}</td><td className="right"><button className="btn sm" onClick={() => setOpen(f.id)}>{tr("Review")}</button></td></tr>)}</tbody></table></div></div>}</Async>
      {open && <Detail id={open} onClose={() => setOpen(null)} onDone={() => { setOpen(null); l.reload(); }} />}
    </>
  );
}
function Detail({ id, onClose, onDone }: { id: number; onClose: () => void; onDone: () => void }) {
  const d = useAsync(() => api.get<FreelancerDetails & { fullName?: string }>(`/api/admin/freelancers/${id}`), [id]);
  const a = useAction(); const toast = useToast();
  const act = (what: "approve" | "reject") => a.run(async () => { await api.patch(`/api/admin/freelancers/${id}/${what}`); toast(what === "approve" ? "Freelancer approved." : "Freelancer rejected."); onDone(); });
  return (
    <Modal title={tr("Freelancer")} onClose={onClose}>
      <Async state={d}>{(f) => (
        <div className="stack"><div><h3 className="break">{f.firstName ? `${f.firstName} ${f.lastName}` : f.fullName}</h3><span className="muted small break">{f.email}</span></div>
          <div><strong className="break">{f.title}</strong> · {f.trackName}</div><p className="break" style={{ whiteSpace: "pre-wrap" }}>{f.about}</p>
          <div className="row">{f.skills.map((s) => <span key={s.skillId} className="badge">{s.skillName}</span>)}</div>
          <ErrorBox error={a.error} /><div className="row"><button className="btn gold" disabled={a.busy} onClick={() => act("approve")}>{tr("Approve")}</button><button className="btn danger" disabled={a.busy} onClick={() => act("reject")}>{tr("Reject")}</button></div></div>)}</Async>
    </Modal>
  );
}
