import { useState, type FormEvent } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { api } from "../../api/client";
import { intParam } from "../../api/safe";
import { TaskStatus, type Paged, type Offer, type Skill, type TaskDetails } from "../../api/types";
import { Async, Badge, CheckGroup, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDate, fmtDateTime, fmtMoney, offerStatus, taskStatus } from "../../ui/format";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

function BlockForm({ freelancerId, taskId, onClose }: { freelancerId: number; taskId: number; onClose: () => void }) {
  const [reason, setReason] = useState(""); const [days, setDays] = useState("7");
  const a = useAction(); const toast = useToast();
  const submit = (e: FormEvent) => { e.preventDefault(); a.run(async () => {
    const start = new Date(); const end = new Date(start.getTime() + Number(days) * 86400000);
    await api.post("/api/admin/freelancer-blocks", { freelancerProfileId: freelancerId, taskId, reason: reason.trim(), startedAt: start.toISOString(), endsAt: end.toISOString() });
    toast("Freelancer blocked."); onClose();
  }); };
  return (<Modal title={tr("Block this freelancer")} onClose={onClose}><form className="stack" onSubmit={submit}>
    <Field id="bl1" label={tr("Reason")}><textarea id="bl1" className="input" required maxLength={1000} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
    <Field id="bl2" label={tr("Days blocked")}><input id="bl2" className="input" type="number" min={1} max={365} required value={days} onChange={(e) => setDays(e.target.value)} /></Field>
    <ErrorBox error={a.error} /><button className="btn danger" disabled={a.busy || !reason.trim()}>{tr("Block")}</button></form></Modal>);
}

interface Eligible { freelancerProfileId: number; userId: string; acceptedThisMonth: number; remainingThisMonth: number }
interface Assignment { freelancerProfileId: number; status: number; assignedAt: string | null }

export default function TaskView() {
  const id = intParam(useParams().id);
  if (!id) return <Navigate to="/app/admin/tasks" replace />;
  return <Inner id={id} />;
}

function Inner({ id }: { id: number }) {
  const t = useAsync(() => api.get<TaskDetails>(`/api/admin/tasks/${id}`), [id]);
  const elig = useAsync(() => api.get<Eligible[]>(`/api/admin/tasks/${id}/eligible-freelancers`).catch(() => [] as Eligible[]), [id]);
  const asg = useAsync(() => api.get<Assignment>(`/api/admin/tasks/${id}/assignment`).catch(() => null), [id]);
  const offers = useAsync(() => api.get<Paged<Offer>>("/api/task-offers", { TaskId: id, Page: 1, PageSize: 50 }).catch(() => null), [id]);
  const [edit, setEdit] = useState(false); const [extend, setExtend] = useState(false);
  const a = useAction(); const toast = useToast();
  const [blockOpen, setBlockOpen] = useState(false);
  const refresh = () => { t.reload(); asg.reload(); elig.reload(); offers.reload(); };
  const publish = () => a.run(async () => { await api.patch(`/api/admin/tasks/${id}/status`, { newStatus: TaskStatus.Published }); toast("Published. Offers were sent to eligible freelancers."); refresh(); });
  const assign = (fid: number) => { if (!confirm(tr("Assign this task directly to this freelancer?"))) return; a.run(async () => { await api.post(`/api/admin/tasks/${id}/assign`, { taskId: id, freelancerProfileId: fid, assignedByUserId: "" }); toast("Task assigned."); refresh(); }); };
  const cancel = () => { if (!confirm(tr("Cancel this task?"))) return; a.run(async () => { await api.del(`/api/admin/tasks/${id}`); toast("Task cancelled."); refresh(); }); };
  return (
    <Async state={t}>{(d) => (
      <>
        <PageHead title={d.title} sub={tr("Task #{id} · due {date}", { id: d.id, date: fmtDate(d.extensionDeadline ?? d.publishedDeadline) })} actions={<><Badge label={taskStatus(d.status)} /><Link className="btn ghost sm" to="/app/admin/tasks">{tr("All tasks")}</Link></>} />
        <ErrorBox error={a.error} />
        <div className="grid two">
          <div className="card stack"><h3>{tr("Brief")}</h3><p className="break" style={{ whiteSpace: "pre-wrap" }}>{d.description}</p><div><span className="muted small">{tr("Reward")}</span><div><strong style={{ fontSize: "1.3rem" }}>{fmtMoney(d.rewardAmount)}</strong></div></div>
            {d.requiredSkills.length > 0 && <div className="row">{d.requiredSkills.map((s) => <span key={s.skillId} className="badge">{s.skillName}</span>)}</div>}
            <div className="row">{(d.status === TaskStatus.Draft || d.status === TaskStatus.Published) && <button className="btn ghost" onClick={() => setEdit(true)}>{tr("Edit task")}</button>}{(d.status === TaskStatus.Assigned || d.status === TaskStatus.RevisionRequested) && <button className="btn ghost" onClick={() => setExtend(true)}>{tr("Extend deadline")}</button>}{d.status === TaskStatus.Draft && <button className="btn gold" disabled={a.busy} onClick={publish}>{tr("Publish and send offers")}</button>}{(d.status === TaskStatus.Draft || d.status === TaskStatus.Published) && <button className="btn ghost" disabled={a.busy} onClick={cancel}>{tr("Cancel task")}</button>}</div></div>
          <div className="card stack"><h3>{tr("Assignment")}</h3><Async state={asg}>{(x) => x ? <><p>{x.assignedAt ? tr("Assigned to freelancer #{id} on {date}.", { id: x.freelancerProfileId, date: fmtDateTime(x.assignedAt) }) : tr("Assigned to freelancer #{id}.", { id: x.freelancerProfileId })}</p><button className="btn ghost sm" onClick={() => setBlockOpen(true)}>{tr("Block this freelancer")}</button>{blockOpen && <BlockForm freelancerId={x.freelancerProfileId} taskId={id} onClose={() => setBlockOpen(false)} />}</> : <p className="muted">{tr("Nobody has accepted this task yet.")}</p>}</Async></div>
        </div>
        {d.status === TaskStatus.Published && <div className="card stack" style={{ marginTop: "1rem" }}><h3>{tr("Eligible freelancers")}</h3><Async state={elig}>{(l) => l.length === 0 ? <p className="muted">{tr("No eligible freelancers right now.")}</p> : <div className="table-wrap"><table className="table stackable"><thead><tr><th>{tr("Freelancer")}</th><th className="num">{tr("Accepted this month")}</th><th className="num">{tr("Remaining")}</th><th /></tr></thead><tbody>{l.map((e) => <tr key={e.freelancerProfileId}><td data-label={tr("Freelancer")}>#{e.freelancerProfileId}</td><td data-label={tr("Accepted")} className="num">{e.acceptedThisMonth}</td><td data-label={tr("Remaining")} className="num">{e.remainingThisMonth}</td><td className="right"><button className="btn ghost sm" onClick={() => assign(e.freelancerProfileId)}>{tr("Assign")}</button></td></tr>)}</tbody></table></div>}</Async></div>}
        <div className="card stack" style={{ marginTop: "1rem" }}><h3>{tr("Offers")}</h3><Async state={offers}>{(o) => !o || o.items.length === 0 ? <p className="muted">{tr("No offers have been sent for this task.")}</p> : <div className="table-wrap"><table className="table stackable"><thead><tr><th>{tr("Freelancer")}</th><th>{tr("Status")}</th><th>{tr("Sent")}</th><th>{tr("Responded")}</th></tr></thead><tbody>{o.items.map((x) => <tr key={x.id}><td data-label={tr("Freelancer")}>#{x.freelancerProfileId}</td><td data-label={tr("Status")}><Badge label={{ ...offerStatus(x.status), text: ["Pending", "Accepted", "Declined", "Expired", "Closed"][x.status] ?? "—" }} /></td><td data-label={tr("Sent")}>{fmtDateTime(x.sentAt)}</td><td data-label={tr("Responded")}>{x.respondedAt ? fmtDateTime(x.respondedAt) : "—"}</td></tr>)}</tbody></table></div>}</Async></div>
        {d.statusHistory && d.statusHistory.length > 0 && <div className="card" style={{ marginTop: "1rem" }}><h3>{tr("History")}</h3><ul className="timeline">{[...d.statusHistory].reverse().map((h) => <li key={h.id}><Badge label={taskStatus(h.newStatus)} /> <span className="muted small">{fmtDateTime(h.changedAt)}</span>{h.notes && <div className="small break">{h.notes}</div>}</li>)}</ul></div>}
        {edit && <EditTask task={d} onClose={() => setEdit(false)} onDone={() => { setEdit(false); refresh(); }} />}
        {extend && <ExtendDeadline id={id} current={d.extensionDeadline ?? d.publishedDeadline} onClose={() => setExtend(false)} onDone={() => { setExtend(false); refresh(); }} />}
      </>)}</Async>
  );
}

const localInput = (iso: string) => { const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };

function EditTask({ task, onClose, onDone }: { task: TaskDetails; onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState({ title: task.title, description: task.description, rewardAmount: String(task.rewardAmount), deadline: localInput(task.publishedDeadline) });
  const [skills, setSkills] = useState<number[]>(task.requiredSkills.map((x) => x.skillId));
  const sk = useAsync(() => api.get<Skill[]>(`/api/Skill/admin/track/${task.trackId}`).catch(() => [] as Skill[]), [task.trackId]);
  const a = useAction(); const toast = useToast();
  const submit = (e: FormEvent) => { e.preventDefault(); a.run(async () => {
    await api.put(`/api/admin/tasks/${task.id}`, { title: f.title.trim(), description: f.description.trim(), rewardAmount: Number(f.rewardAmount), publishedDeadline: new Date(f.deadline).toISOString() });
    await api.put(`/api/admin/tasks/${task.id}/required-skills`, { skillIds: skills });
    toast("Task updated."); onDone(); }); };
  return (
    <Modal title={tr("Edit task")} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <Field id="et" label={tr("Title")}><input id="et" className="input" required maxLength={200} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field id="ed" label={tr("Description")}><textarea id="ed" className="input" required maxLength={4000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <Field id="er" label={tr("Freelancer reward (EGP)")}><input id="er" className="input" type="number" min={1} step="0.01" required value={f.rewardAmount} onChange={(e) => setF({ ...f, rewardAmount: e.target.value })} /></Field>
          <Field id="el" label={tr("Deadline")}><input id="el" className="input" type="datetime-local" required value={f.deadline} onChange={(e) => setF({ ...f, deadline: e.target.value })} /></Field>
        </div>
        <div className="field"><label>{tr("Required skills")}</label><Async state={sk}>{(l) => <CheckGroup options={l.filter((x) => x.isActive).map((x) => ({ id: x.id, name: x.name }))} value={skills} onChange={setSkills} />}</Async></div>
        <ErrorBox error={a.error} />
        <button className="btn gold" disabled={a.busy || !f.title || !f.description || !(Number(f.rewardAmount) > 0) || !f.deadline || skills.length === 0}>{tr("Save changes")}</button>
      </form>
    </Modal>
  );
}

function ExtendDeadline({ id, current, onClose, onDone }: { id: number; current: string; onClose: () => void; onDone: () => void }) {
  const [when, setWhen] = useState(""); const [reason, setReason] = useState("");
  const a = useAction(); const toast = useToast();
  const submit = (e: FormEvent) => { e.preventDefault(); a.run(async () => { await api.post(`/api/admin/tasks/${id}/deadline/extend`, { newDeadline: new Date(when).toISOString(), reason: reason.trim() || null }); toast("Deadline extended."); onDone(); }); };
  return (
    <Modal title={tr("Extend deadline")} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <p className="muted small">Current deadline: {fmtDateTime(current)}</p>
        <Field id="nd" label={tr("New deadline")}><input id="nd" className="input" type="datetime-local" required min={localInput(current)} value={when} onChange={(e) => setWhen(e.target.value)} /></Field>
        <Field id="rs" label={tr("Reason (shown in the history)")}><input id="rs" className="input" maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
        <ErrorBox error={a.error} />
        <button className="btn gold" disabled={a.busy || !when}>{tr("Extend")}</button>
      </form>
    </Modal>
  );
}
