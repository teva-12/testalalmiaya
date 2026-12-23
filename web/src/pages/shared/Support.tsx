import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import { SupportPriority, SupportStatus, type Ticket } from "../../api/types";
import { useAuth } from "../../auth/AuthContext";
import { Async, Badge, Empty, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDateTime, priorityLabel, supportStatus } from "../../ui/format";
import { IChat } from "../../ui/Icons";
import { tr } from "../../i18n";

export default function Support() {
  const { role } = useAuth(); const admin = role === "Admin";
  const [status, setStatus] = useState<number | "">(admin ? SupportStatus.Open : "");
  const l = useAsync(() => (admin ? api.get<Ticket[]>("/api/admin/support/tickets", { status }) : api.get<Ticket[]>("/api/support/tickets")), [admin, status]);
  const [open, setOpen] = useState(false);
  return (
    <>
      <PageHead title={admin ? tr("Support queue") : tr("Support")} sub={admin ? tr("Answer clients and freelancers.") : tr("Ask us anything. We reply here.")} actions={!admin && <button className="btn gold" onClick={() => setOpen(true)}>{tr("New ticket")}</button>} />
      {admin && <div className="tabs" style={{ marginBottom: "1rem" }}><button className="tab" aria-pressed={status === ""} onClick={() => setStatus("")}>{tr("All")}</button>{Object.entries(SupportStatus).map(([k, v]) => <button key={k} className="tab" aria-pressed={status === v} onClick={() => setStatus(v)}>{supportStatus(v).text}</button>)}</div>}
      <Async state={l}>{(list) => list.length === 0 ? <div className="card"><Empty title={tr("No tickets")} icon={<IChat />} /></div> :
        <div className="card"><div className="table-wrap"><table className="table stackable"><thead><tr><th>{tr("Subject")}</th><th>{tr("Status")}</th><th>{tr("Priority")}</th><th>{tr("Opened")}</th></tr></thead><tbody>
          {list.map((t) => <tr key={t.id}><td data-label={tr("Subject")}><Link to={`/app/support/${t.id}`}><strong className="break">{t.subject}</strong></Link></td><td data-label={tr("Status")}><Badge label={supportStatus(t.status)} /></td><td data-label={tr("Priority")}><Badge label={priorityLabel(t.priority)} /></td><td data-label={tr("Opened")}>{fmtDateTime(t.createdAt)}</td></tr>)}</tbody></table></div></div>}</Async>
      {open && <NewTicket onClose={() => setOpen(false)} />}
    </>
  );
}
function NewTicket({ onClose }: { onClose: () => void }) {
  const [f, setF] = useState({ subject: "", initialMessage: "", priority: SupportPriority.Medium as number });
  const a = useAction(); const nav = useNavigate();
  const submit = (e: FormEvent) => { e.preventDefault(); a.run(async () => { const t = await api.post<Ticket>("/api/support/tickets", { subject: f.subject.trim(), initialMessage: f.initialMessage.trim(), priority: f.priority }); nav(`/app/support/${t.id}`); }); };
  return (
    <Modal title={tr("New support ticket")} onClose={onClose}><form className="stack" onSubmit={submit}>
      <Field id="su" label={tr("Subject")}><input id="su" className="input" required maxLength={200} value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></Field>
      <Field id="pr" label={tr("Priority")}><select id="pr" className="input" value={f.priority} onChange={(e) => setF({ ...f, priority: Number(e.target.value) })}>{Object.entries(SupportPriority).map(([k, v]) => <option key={k} value={v}>{k}</option>)}</select></Field>
      <Field id="ms" label={tr("How can we help?")}><textarea id="ms" className="input" required maxLength={4000} value={f.initialMessage} onChange={(e) => setF({ ...f, initialMessage: e.target.value })} /></Field>
      <ErrorBox error={a.error} /><button className="btn gold" disabled={a.busy || !f.subject.trim() || !f.initialMessage.trim()}>{tr("Open ticket")}</button></form></Modal>
  );
}
