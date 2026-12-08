import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { TaskStatus, type Paged, type Project, type Skill, type TaskItem, type Track } from "../../api/types";
import { Async, Badge, CheckGroup, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDate, fmtMoney, taskStatus } from "../../ui/format";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

export default function Tasks() {
  const [page, setPage] = useState(1); const [status, setStatus] = useState<number | "">("");
  const [create, setCreate] = useState(false);
  const t = useAsync(() => api.get<Paged<TaskItem>>("/api/admin/tasks", { Page: page, PageSize: 12, Status: status }), [page, status]);
  return (
    <>
      <PageHead title={tr("Tasks")} sub={tr("Split projects into tasks, publish them, and follow each one to completion.")} actions={<button className="btn gold" onClick={() => setCreate(true)}>{tr("New task")}</button>} />
      <div className="tabs" style={{ marginBottom: "1rem" }}>
        <button className="tab" aria-pressed={status === ""} onClick={() => { setStatus(""); setPage(1); }}>{tr("All")}</button>
        {Object.entries(TaskStatus).map(([k, v]) => <button key={k} className="tab" aria-pressed={status === v} onClick={() => { setStatus(v); setPage(1); }}>{taskStatus(v).text}</button>)}
      </div>
      <Async state={t}>{(p) => p.items.length === 0 ? <div className="card muted">{tr("No tasks here.")}</div> :
        <div className="card stack"><div className="table-wrap"><table className="table stackable"><thead><tr><th>#</th><th>{tr("Task")}</th><th>{tr("Status")}</th><th>{tr("Deadline")}</th><th className="num">{tr("Reward")}</th></tr></thead><tbody>
          {p.items.map((x) => <tr key={x.id}><td data-label="#">{x.id}</td><td data-label={tr("Task")} className="break"><Link to={`/app/admin/tasks/${x.id}`}><strong>{x.title}</strong></Link></td><td data-label={tr("Status")}><Badge label={taskStatus(x.status)} /></td><td data-label={tr("Deadline")}>{fmtDate(x.extensionDeadline ?? x.publishedDeadline)}</td><td data-label={tr("Reward")} className="num">{fmtMoney(x.rewardAmount)}</td></tr>)}</tbody></table></div>
          {p.totalPages > 1 && <div className="row between"><button className="btn ghost sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>{tr("Previous")}</button><span className="muted small">Page {p.pageNumber} of {p.totalPages}</span><button className="btn ghost sm" disabled={page >= p.totalPages} onClick={() => setPage(page + 1)}>{tr("Next")}</button></div>}</div>}</Async>
      {create && <Create onClose={() => setCreate(false)} onDone={() => { setCreate(false); t.reload(); }} />}
    </>
  );
}

function Create({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const projects = useAsync(() => api.get<Project[]>("/api/admin/projects"));
  const tracks = useAsync(() => api.get<Track[]>("/api/Track/admin"));
  const [f, setF] = useState({ projectId: "", trackId: "", title: "", description: "", rewardAmount: "", deadline: "" });
  const [skills, setSkills] = useState<number[]>([]);
  const sk = useAsync(() => (f.trackId ? api.get<Skill[]>(`/api/Skill/admin/track/${f.trackId}`) : Promise.resolve([] as Skill[])), [f.trackId]);
  const a = useAction(); const toast = useToast();
  const submit = (e: FormEvent) => { e.preventDefault(); a.run(async () => {
    await api.post("/api/admin/tasks", { projectId: Number(f.projectId), trackId: Number(f.trackId), title: f.title.trim(), description: f.description.trim(), rewardAmount: Number(f.rewardAmount), publishedDeadline: new Date(f.deadline).toISOString(), requiredSkillIds: skills });
    toast("Task created as a draft."); onDone(); }); };
  const min = new Date(Date.now() + 3600_000).toISOString().slice(0, 16);
  return (
    <Modal title={tr("New task")} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <Field id="p" label={tr("Project")}><Async state={projects}>{(l) => <select id="p" className="input" required value={f.projectId} onChange={(e) => setF({ ...f, projectId: e.target.value })}><option value="">{tr("Select")}</option>{l.filter((p) => p.status === 3 || p.status === 2).map((p) => <option key={p.id} value={p.id}>#{p.id} {p.title}</option>)}</select>}</Async></Field>
        <Field id="tr" label={tr("Track")}><Async state={tracks}>{(l) => <select id="tr" className="input" required value={f.trackId} onChange={(e) => { setF({ ...f, trackId: e.target.value }); setSkills([]); }}><option value="">{tr("Select")}</option>{l.filter((t) => t.isActive).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>}</Async></Field>
        <Field id="ti" label={tr("Title")}><input id="ti" className="input" required maxLength={200} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field id="de" label={tr("Description")}><textarea id="de" className="input" required maxLength={4000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <Field id="rw" label={tr("Freelancer reward (EGP)")}><input id="rw" className="input" type="number" min={1} step="0.01" required value={f.rewardAmount} onChange={(e) => setF({ ...f, rewardAmount: e.target.value })} /></Field>
          <Field id="dl" label={tr("Deadline")}><input id="dl" className="input" type="datetime-local" min={min} required value={f.deadline} onChange={(e) => setF({ ...f, deadline: e.target.value })} /></Field>
        </div>
        <div className="field"><label>{tr("Required skills")}</label><Async state={sk}>{(s) => s.length === 0 ? <p className="muted small">{tr("Pick a track to see its skills.")}</p> : <CheckGroup options={s.filter((x) => x.isActive).map((x) => ({ id: x.id, name: x.name }))} value={skills} onChange={setSkills} />}</Async></div>
        <ErrorBox error={a.error} />
        <button className="btn gold" disabled={a.busy || !f.projectId || !f.trackId || !f.title || !f.description || !(Number(f.rewardAmount) > 0) || !f.deadline || skills.length === 0}>{tr("Create task")}</button>
      </form>
    </Modal>
  );
}
