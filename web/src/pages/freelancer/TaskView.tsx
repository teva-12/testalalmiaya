import { useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { api, checkUpload } from "../../api/client";
import { intParam } from "../../api/safe";
import { TaskStatus, type FileDto, type Revision, type Submission, type TaskDetails, type TaskFile } from "../../api/types";
import { Async, Badge, ErrorBox, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDate, fmtDateTime, fmtMoney, fmtSize, submissionStatus, taskStatus } from "../../ui/format";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";


export default function TaskView() {
  const id = intParam(useParams().id);
  if (!id) return <Navigate to="/app/freelancer/tasks" replace />;
  return <Inner id={id} />;
}

function Inner({ id }: { id: number }) {
  const t = useAsync(() => api.get<TaskDetails>(`/api/tasks/${id}`), [id]);
  const files = useAsync(() => api.get<TaskFile[]>(`/api/tasks/${id}/files`).catch(() => [] as TaskFile[]), [id]);
  const revs = useAsync(() => api.get<Revision[]>(`/api/tasks/${id}/revisions`).catch(() => [] as Revision[]), [id]);
  const subs = useAsync(() => api.get<Submission[]>("/api/submissions/mine").then((l) => l.filter((s) => s.taskId === id)), [id]);
  const [submit, setSubmit] = useState(false); const [withdraw, setWithdraw] = useState(false);
  const a = useAction();

  return (
    <Async state={t}>{(d) => {
      const canSubmit = d.status === TaskStatus.Assigned || d.status === TaskStatus.RevisionRequested;
      return (
        <>
          <PageHead title={d.title} sub={tr("Due {date}", { date: fmtDate(d.extensionDeadline ?? d.publishedDeadline) })} actions={<><Badge label={taskStatus(d.status)} /><Link className="btn ghost sm" to="/app/freelancer/tasks">{tr("All tasks")}</Link></>} />
          <div className="grid two">
            <div className="card stack"><h3>{tr("Brief")}</h3><p className="break" style={{ whiteSpace: "pre-wrap" }}>{d.description}</p>
              <div className="row between"><div><span className="muted small">{tr("Reward")}</span><div><strong style={{ fontSize: "1.3rem" }}>{fmtMoney(d.rewardAmount)}</strong></div></div></div>
              {d.requiredSkills?.length > 0 && <div className="row">{d.requiredSkills.map((s) => <span key={s.skillId} className="badge">{s.skillName}</span>)}</div>}
              <div className="hint">Delivering after the deadline (within one grace day) deducts 20% of the reward.</div>
            </div>
            <div className="card stack"><h3>{tr("Task files")}</h3>
              <Async state={files}>{(f) => f.length === 0 ? <p className="muted">{tr("No files attached.")}</p> : <ul className="stack sm" style={{ listStyle: "none", padding: 0, margin: 0 }}>{f.map((x) => <li key={x.fileId} className="row between"><span className="break">{x.originalFileName} <span className="muted small">({fmtSize(x.sizeInBytes)})</span></span><button className="btn ghost sm" onClick={() => a.run(() => api.download(`/api/tasks/${id}/files/${x.fileId}/download`, x.originalFileName))}>{tr("Download")}</button></li>)}</ul>}</Async>
            </div>
          </div>
          <ErrorBox error={a.error} />
          {(revs.data?.length ?? 0) > 0 && <div className="card stack" style={{ marginTop: "1rem" }}><h3>{tr("Revision requests")}</h3>{revs.data!.map((r) => <div key={r.id} className="card flat" style={{ background: "var(--warn-bg)" }}><div className="small muted">New deadline {fmtDate(r.newDeadline)}</div><p className="break" style={{ whiteSpace: "pre-wrap", margin: 0 }}>{r.revisionNotes}</p></div>)}</div>}
          <div className="card stack" style={{ marginTop: "1rem" }}>
            <div className="row between"><h3 style={{ margin: 0 }}>{tr("Your deliveries")}</h3>{canSubmit && <button className="btn gold" onClick={() => setSubmit(true)}>{d.status === TaskStatus.RevisionRequested ? "Submit corrected work" : "Submit work"}</button>}</div>
            <Async state={subs}>{(s) => s.length === 0 ? <p className="muted">{tr("Nothing submitted yet.")}</p> : <ul className="stack sm" style={{ listStyle: "none", padding: 0, margin: 0 }}>{s.map((x) => <li key={x.id} className="row between"><span>Submitted {fmtDateTime(x.submittedAt)}</span><Badge label={submissionStatus(x.status)} /></li>)}</ul>}</Async>
          </div>
          {d.status === TaskStatus.Assigned && <div style={{ marginTop: "1rem" }}><button className="btn ghost sm" onClick={() => setWithdraw(true)}>{tr("Withdraw from this task")}</button></div>}
          {submit && <SubmitModal taskId={id} onClose={() => setSubmit(false)} onDone={() => { setSubmit(false); t.reload(); subs.reload(); revs.reload(); }} />}
          {withdraw && <WithdrawModal taskId={id} onClose={() => setWithdraw(false)} onDone={() => { setWithdraw(false); t.reload(); }} />}
        </>);
    }}</Async>
  );
}

function SubmitModal({ taskId, onClose, onDone }: { taskId: number; onClose: () => void; onDone: () => void }) {
  const [notes, setNotes] = useState(""); const [files, setFiles] = useState<FileDto[]>([]); const [up, setUp] = useState(false);
  const inp = useRef<HTMLInputElement>(null); const a = useAction(); const u = useAction(); const toast = useToast();
  const pick = async (list: FileList | null) => {
    if (!list?.length) return;
    const f = list[0];
    try { checkUpload(f); } catch (e) { toast((e as Error).message, true); if (inp.current) inp.current.value = ""; return; }
    setUp(true);
    const res = await u.run(() => api.upload<FileDto>("/api/files", f));
    if (res) setFiles((x) => [...x, res]);
    setUp(false); if (inp.current) inp.current.value = "";
  };
  return (
    <Modal title={tr("Submit your work")} onClose={onClose}>
      <div className="stack">
        <div className="field"><label htmlFor="n">{tr("Notes for the reviewer")}</label><textarea id="n" className="input" maxLength={4000} value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
        <div className="stack sm"><label className="small" style={{ fontWeight: 600 }}>{tr("Files")}</label>
          {files.map((f) => <div key={f.id} className="row between small"><span className="break">{f.originalFileName}</span><button className="btn ghost sm" onClick={() => setFiles(files.filter((x) => x.id !== f.id))}>{tr("Remove")}</button></div>)}
          <input ref={inp} type="file" className="sr-only" id="file" onChange={(e) => pick(e.target.files)} />
          <label htmlFor="file" className="btn ghost sm" style={{ justifySelf: "start" }}>{up ? "Uploading…" : "Add a file"}</label>
          <ErrorBox error={u.error} />
        </div>
        <ErrorBox error={a.error} />
        <button className="btn gold" disabled={a.busy || up || (!notes.trim() && files.length === 0)} onClick={() => a.run(async () => { await api.post("/api/submissions", { taskId, submissionNotes: notes.trim() || null, fileIds: files.map((f) => f.id) }); toast("Work submitted for review."); onDone(); })}>{tr("Submit")}</button>
      </div>
    </Modal>
  );
}

function WithdrawModal({ taskId, onClose, onDone }: { taskId: number; onClose: () => void; onDone: () => void }) {
  const [reason, setReason] = useState(""); const a = useAction(); const toast = useToast();
  return (
    <Modal title={tr("Withdraw from this task?")} onClose={onClose}>
      <div className="stack"><div className="alert">{tr("Withdrawing blocks you from receiving new offers for 7 days.")}</div>
        <div className="field"><label htmlFor="r">{tr("Reason")}</label><textarea id="r" className="input" maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} /></div>
        <ErrorBox error={a.error} />
        <button className="btn danger" disabled={!reason.trim() || a.busy} onClick={() => a.run(async () => { await api.post(`/api/tasks/${taskId}/withdraw`, { taskId, freelancerProfileId: 0, reason: reason.trim() }); toast("You have withdrawn from the task."); onDone(); })}>{tr("Withdraw")}</button></div>
    </Modal>
  );
}
