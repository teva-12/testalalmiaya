import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { api } from "../../api/client";
import { intParam } from "../../api/safe";
import { SupportStatus, type TicketDetails } from "../../api/types";
import { useAuth } from "../../auth/AuthContext";
import { Async, Badge, ErrorBox, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDateTime, priorityLabel, supportStatus } from "../../ui/format";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

export default function Ticket() {
  const id = intParam(useParams().id);
  if (!id) return <Navigate to="/app/support" replace />;
  return <Inner id={id} />;
}
function Inner({ id }: { id: number }) {
  const { user, role } = useAuth(); const admin = role === "Admin";
  const t = useAsync(() => api.get<TicketDetails>(`/api/support/tickets/${id}`), [id]);
  const [text, setText] = useState(""); const a = useAction(); const toast = useToast();
  const send = () => a.run(async () => { await api.post(`/api/support/tickets/${id}/messages`, { messageText: text.trim(), fileIds: [] }); setText(""); t.reload(); });
  const close = () => a.run(async () => { await api.post(`/api/support/tickets/${id}/close`); toast("Ticket closed."); t.reload(); });
  const setStatus = (s: number) => a.run(async () => { await api.patch(`/api/admin/support/tickets/${id}/status`, { status: s }); t.reload(); });
  return (
    <Async state={t}>{(d) => (
      <>
        <PageHead title={d.subject} sub={tr("Opened {date}", { date: fmtDateTime(d.createdAt) })} actions={<><Badge label={supportStatus(d.status)} /><Badge label={priorityLabel(d.priority)} /><Link className="btn ghost sm" to="/app/support">{tr("All tickets")}</Link></>} />
        <div className="card stack" style={{ maxWidth: 820 }}>
          <div className="chat">{d.messages.map((m) => <div key={m.id} className={`msg${m.senderUserId === user?.userId ? " mine" : ""}`}>{m.messageText}<div className="meta">{m.senderUserId === user?.userId ? "You" : admin ? "User" : tr("Support")} · {fmtDateTime(m.sentAt)}</div></div>)}</div>
          <ErrorBox error={a.error} />
          {d.status !== SupportStatus.Closed ? <>
            <label className="sr-only" htmlFor="reply">{tr("Your reply")}</label>
            <textarea id="reply" className="input" placeholder={tr("Write a reply…")} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} />
            <div className="row"><button className="btn gold" disabled={a.busy || !text.trim()} onClick={send}>{tr("Send reply")}</button><button className="btn ghost" disabled={a.busy} onClick={close}>{tr("Close ticket")}</button>
              {admin && d.status === SupportStatus.Open && <button className="btn ghost" disabled={a.busy} onClick={() => setStatus(SupportStatus.InProgress)}>{tr("Mark in progress")}</button>}</div></> : <div className="alert ok">{tr("This ticket is closed.")}</div>}
        </div>
      </>)}</Async>
  );
}
