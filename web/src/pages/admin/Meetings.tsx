import { useState } from "react";
import { api } from "../../api/client";
import { MeetingStatus, type Meeting } from "../../api/types";
import { Async, Badge, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDateTime, meetingStatus } from "../../ui/format";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

export default function Meetings() {
  const [status, setStatus] = useState<number>(MeetingStatus.Pending);
  const l = useAsync(() => api.get<Meeting[]>("/api/admin/meetings", { status }), [status]);
  const [open, setOpen] = useState<Meeting | null>(null);
  return (
    <>
      <PageHead title={tr("Meetings")} sub={tr("Reply to meeting requests. The client is notified when you review.")} />
      <div className="tabs" style={{ marginBottom: "1rem" }}>{Object.entries(MeetingStatus).map(([k, v]) => <button key={k} className="tab" aria-pressed={status === v} onClick={() => setStatus(v)}>{meetingStatus(v).text}</button>)}</div>
      <Async state={l}>{(list) => list.length === 0 ? <div className="card muted">{tr("No meetings here.")}</div> :
        <div className="card"><div className="table-wrap"><table className="table stackable"><thead><tr><th>{tr("Project")}</th><th>{tr("Proposed")}</th><th>{tr("Status")}</th><th>{tr("Note")}</th><th /></tr></thead><tbody>
          {list.map((m) => <tr key={m.id}><td data-label={tr("Project")}>#{m.projectId}</td><td data-label={tr("Proposed")}>{fmtDateTime(m.proposedAt)}</td><td data-label={tr("Status")}><Badge label={meetingStatus(m.status)} /></td><td data-label={tr("Note")} className="break">{m.adminNotes ?? "—"}</td><td className="right">{m.status === MeetingStatus.Pending && <button className="btn sm" onClick={() => setOpen(m)}>{tr("Reply")}</button>}</td></tr>)}</tbody></table></div></div>}</Async>
      {open && <Reply m={open} onClose={() => setOpen(null)} onDone={() => { setOpen(null); l.reload(); }} />}
    </>
  );
}
function Reply({ m, onClose, onDone }: { m: Meeting; onClose: () => void; onDone: () => void }) {
  const [note, setNote] = useState(""); const a = useAction(); const toast = useToast();
  const send = (status: number) => a.run(async () => { await api.patch(`/api/admin/meetings/${m.id}/review`, { status, adminNotes: note.trim() || null }); toast("Reply sent."); onDone(); });
  return (
    <Modal title={tr("Meeting request")} onClose={onClose}><div className="stack"><p>{tr("Proposed for")} <strong>{fmtDateTime(m.proposedAt)}</strong></p>
      <Field id="mn" label={tr("Note to the client")}><textarea id="mn" className="input" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      <ErrorBox error={a.error} /><div className="row"><button className="btn gold" disabled={a.busy} onClick={() => send(MeetingStatus.Accepted)}>{tr("Accept")}</button><button className="btn ghost" disabled={a.busy} onClick={() => send(MeetingStatus.Rejected)}>{tr("Decline")}</button></div></div></Modal>
  );
}
