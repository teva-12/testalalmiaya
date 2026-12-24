import { useState } from "react";
import { api } from "../../api/client";
import { ReviewDecision, SubmissionStatus, type Submission } from "../../api/types";
import { Async, Badge, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDateTime, submissionStatus } from "../../ui/format";
import { useToast } from "../../ui/toast";
import { Link } from "react-router-dom";
import { tr } from "../../i18n";

interface SFile { fileId: number; fileName: string; sizeInBytes: number }

export default function Reviews() {
  const [only, setOnly] = useState(true);
  const l = useAsync(() => api.get<Submission[]>("/api/admin/submissions"));
  const [open, setOpen] = useState<Submission | null>(null);
  return (
    <>
      <PageHead title={tr("Freelancer deliveries")} sub={tr("Approve, ask for a revision, or reject. Approval records the freelancer's reward once.")} />
      <div className="tabs" style={{ marginBottom: "1rem" }}><button className="tab" aria-pressed={only} onClick={() => setOnly(true)}>{tr("Awaiting review")}</button><button className="tab" aria-pressed={!only} onClick={() => setOnly(false)}>{tr("All")}</button></div>
      <Async state={l}>{(all) => { const list = only ? all.filter((x) => x.status === SubmissionStatus.Submitted) : all; return list.length === 0 ? <div className="card muted">{tr("Nothing here.")}</div> :
        <div className="card"><div className="table-wrap"><table className="table stackable"><thead><tr><th>#</th><th>{tr("Task")}</th><th>{tr("Submitted")}</th><th>{tr("Status")}</th><th /></tr></thead><tbody>
          {list.map((s) => <tr key={s.id}><td data-label="#">{s.id}</td><td data-label={tr("Task")}><Link to={`/app/admin/tasks/${s.taskId}`}>{tr("Task")} #{s.taskId}</Link></td><td data-label={tr("Submitted")}>{fmtDateTime(s.submittedAt)}</td><td data-label={tr("Status")}><Badge label={submissionStatus(s.status)} /></td><td className="right">{s.status === SubmissionStatus.Submitted && <button className="btn sm" onClick={() => setOpen(s)}>{tr("Review")}</button>}</td></tr>)}</tbody></table></div></div>; }}</Async>
      {open && <ReviewModal s={open} onClose={() => setOpen(null)} onDone={() => { setOpen(null); l.reload(); }} />}
    </>
  );
}

function ReviewModal({ s, onClose, onDone }: { s: Submission; onClose: () => void; onDone: () => void }) {
  const files = useAsync(() => api.get<SFile[]>(`/api/admin/submissions/${s.id}/files`).catch(() => [] as SFile[]));
  const [decision, setDecision] = useState<number>(ReviewDecision.Approved); const [feedback, setFeedback] = useState(""); const [deadline, setDeadline] = useState("");
  const a = useAction(); const d = useAction(); const toast = useToast();
  const min = new Date(Date.now() + 3600_000).toISOString().slice(0, 16);
  const revision = decision === ReviewDecision.RevisionRequested;
  return (
    <Modal title={`Review delivery #${s.id}`} onClose={onClose}>
      <div className="stack">
        <Async state={files}>{(f) => f.length === 0 ? <p className="muted small">{tr("No files attached.")}</p> : <ul className="stack sm" style={{ listStyle: "none", padding: 0, margin: 0 }}>{f.map((x) => <li key={x.fileId} className="row between"><span className="break">{x.fileName}</span><button className="btn ghost sm" onClick={() => d.run(() => api.download(`/api/admin/submissions/${s.id}/files/${x.fileId}/download`, x.fileName))}>{tr("Download")}</button></li>)}</ul>}</Async>
        <div className="tabs" role="group" aria-label={tr("Decision")}>{([["Approve", ReviewDecision.Approved], ["Request revision", ReviewDecision.RevisionRequested], ["Reject", ReviewDecision.Rejected]] as const).map(([t, v]) => <button key={v} type="button" className="tab" aria-pressed={decision === v} onClick={() => setDecision(v)}>{t}</button>)}</div>
        {decision !== ReviewDecision.Approved && <Field id="fb" label={tr("Feedback for the freelancer")}><textarea id="fb" className="input" maxLength={4000} value={feedback} onChange={(e) => setFeedback(e.target.value)} /></Field>}
        {revision && <Field id="nd" label={tr("New deadline")}><input id="nd" className="input" type="datetime-local" min={min} value={deadline} onChange={(e) => setDeadline(e.target.value)} /></Field>}
        <ErrorBox error={a.error || d.error} />
        <button className="btn gold" disabled={a.busy || (decision !== ReviewDecision.Approved && !feedback.trim()) || (revision && !deadline)} onClick={() => a.run(async () => {
          await api.post(`/api/admin/submissions/${s.id}/review`, { decision, feedback: feedback.trim() || null, newDeadline: revision ? new Date(deadline).toISOString() : null });
          toast("Review saved."); onDone(); })}>{tr("Save decision")}</button>
      </div>
    </Modal>
  );
}
