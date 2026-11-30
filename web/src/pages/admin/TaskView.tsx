import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { api } from "../../api/client";
import { intParam } from "../../api/safe";
import { TaskStatus, type TaskDetails } from "../../api/types";
import { Async, Badge, ErrorBox, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDate, fmtDateTime, fmtMoney, taskStatus } from "../../ui/format";
import { useToast } from "../../ui/toast";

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
  const a = useAction(); const toast = useToast();
  const refresh = () => { t.reload(); asg.reload(); elig.reload(); };
  const publish = () => a.run(async () => { await api.patch(`/api/admin/tasks/${id}/status`, { newStatus: TaskStatus.Published }); toast("Published. Offers were sent to eligible freelancers."); refresh(); });
  const assign = (fid: number) => { if (!confirm("Assign this task directly to this freelancer?")) return; a.run(async () => { await api.post(`/api/admin/tasks/${id}/assign`, { taskId: id, freelancerProfileId: fid, assignedByUserId: "" }); toast("Task assigned."); refresh(); }); };
  const cancel = () => { if (!confirm("Cancel this task?")) return; a.run(async () => { await api.del(`/api/admin/tasks/${id}`); toast("Task cancelled."); refresh(); }); };
  return (
    <Async state={t}>{(d) => (
      <>
        <PageHead title={d.title} sub={`Task #${d.id} · due ${fmtDate(d.extensionDeadline ?? d.publishedDeadline)}`} actions={<><Badge label={taskStatus(d.status)} /><Link className="btn ghost sm" to="/app/admin/tasks">All tasks</Link></>} />
        <ErrorBox error={a.error} />
        <div className="grid two">
          <div className="card stack"><h3>Brief</h3><p className="break" style={{ whiteSpace: "pre-wrap" }}>{d.description}</p><div><span className="muted small">Reward</span><div><strong style={{ fontSize: "1.3rem" }}>{fmtMoney(d.rewardAmount)}</strong></div></div>
            {d.requiredSkills.length > 0 && <div className="row">{d.requiredSkills.map((s) => <span key={s.skillId} className="badge">{s.skillName}</span>)}</div>}
            <div className="row">{d.status === TaskStatus.Draft && <button className="btn gold" disabled={a.busy} onClick={publish}>Publish and send offers</button>}{(d.status === TaskStatus.Draft || d.status === TaskStatus.Published) && <button className="btn ghost" disabled={a.busy} onClick={cancel}>Cancel task</button>}</div></div>
          <div className="card stack"><h3>Assignment</h3><Async state={asg}>{(x) => x ? <p>Assigned to freelancer #{x.freelancerProfileId}{x.assignedAt ? ` on ${fmtDateTime(x.assignedAt)}` : ""}.</p> : <p className="muted">Nobody has accepted this task yet.</p>}</Async></div>
        </div>
        {d.status === TaskStatus.Published && <div className="card stack" style={{ marginTop: "1rem" }}><h3>Eligible freelancers</h3><Async state={elig}>{(l) => l.length === 0 ? <p className="muted">No eligible freelancers right now.</p> : <div className="table-wrap"><table className="table stackable"><thead><tr><th>Freelancer</th><th className="num">Accepted this month</th><th className="num">Remaining</th><th /></tr></thead><tbody>{l.map((e) => <tr key={e.freelancerProfileId}><td data-label="Freelancer">#{e.freelancerProfileId}</td><td data-label="Accepted" className="num">{e.acceptedThisMonth}</td><td data-label="Remaining" className="num">{e.remainingThisMonth}</td><td className="right"><button className="btn ghost sm" onClick={() => assign(e.freelancerProfileId)}>Assign</button></td></tr>)}</tbody></table></div>}</Async></div>}
        {d.statusHistory && d.statusHistory.length > 0 && <div className="card" style={{ marginTop: "1rem" }}><h3>History</h3><ul className="timeline">{[...d.statusHistory].reverse().map((h) => <li key={h.id}><Badge label={taskStatus(h.newStatus)} /> <span className="muted small">{fmtDateTime(h.changedAt)}</span>{h.notes && <div className="small break">{h.notes}</div>}</li>)}</ul></div>}
      </>)}</Async>
  );
}
