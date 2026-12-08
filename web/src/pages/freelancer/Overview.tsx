import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { ApprovalStatus, type FinanceSummary, type FreelancerStatus, type Paged, type TaskItem, type TaskLimit } from "../../api/types";
import { useAuth } from "../../auth/AuthContext";
import { Async, Badge, PageHead, Stat, useAsync } from "../../ui/Components";
import { approvalLabel, fmtDate, fmtMoney, taskStatus } from "../../ui/format";
import { IMoney, IOffer, ITask } from "../../ui/Icons";
import { ApiError } from "../../api/client";
import { tr } from "../../i18n";

export default function Overview() {
  const { user } = useAuth();
  const status = useAsync(async () => { try { return await api.get<FreelancerStatus>("/api/FreelancerProfile/status"); } catch (e) { if (e instanceof ApiError && e.status === 404) return null; throw e; } });
  const fin = useAsync(() => api.get<FinanceSummary>("/api/finance/summary").catch(() => null));
  const limit = useAsync(() => api.get<TaskLimit>("/api/task-offers/my-limit").catch(() => null));
  const tasks = useAsync(() => api.get<Paged<TaskItem>>("/api/tasks/my-tasks", { PageNumber: 1, PageSize: 5 }).catch(() => null));

  return (
    <>
      <PageHead title={`Hello, ${user?.fullName.split(" ")[0] ?? ""}`} sub={tr("Here is where things stand.")} />
      <Async state={status}>{(s) => s === null
        ? <div className="card stack"><h3>Complete your profile to start receiving offers</h3><p className="muted">Choose your track and skills. Our team approves every freelancer before offers are sent.</p><Link className="btn gold" to="/app/freelancer/profile" style={{ justifySelf: "start" }}>Complete profile</Link></div>
        : s.approvalStatus !== ApprovalStatus.Approved
          ? <div className="alert info">Your profile status: <Badge label={approvalLabel(s.approvalStatus)} /> — you will start receiving offers once it is approved.</div>
          : <div className="grid">
              <Stat label={tr("Net balance")} value={fmtMoney(fin.data?.netBalance ?? 0)} icon={<IMoney />} />
              <Stat label={tr("Offers left this month")} value={limit.data ? `${limit.data.remaining} / ${limit.data.monthlyLimit}` : "—"} icon={<IOffer />} />
              <Stat label={tr("Availability")} value={s.isAvailable ? "Receiving offers" : "Paused"} icon={<ITask />} />
            </div>}
      </Async>
      <div className="card" style={{ marginTop: "1rem" }}>
        <div className="row between"><h3 style={{ margin: 0 }}>Current tasks</h3><Link to="/app/freelancer/tasks">View all</Link></div>
        <Async state={tasks}>{(t) => !t || t.items.length === 0 ? <p className="muted">No tasks yet. Accept an offer to get started.</p> :
          <div className="table-wrap"><table className="table stackable"><thead><tr><th>{tr("Task")}</th><th>{tr("Status")}</th><th>{tr("Deadline")}</th><th className="num">{tr("Reward")}</th></tr></thead><tbody>
            {t.items.map((x) => <tr key={x.id}><td data-label={tr("Task")}><Link to={`/app/freelancer/tasks/${x.id}`}>{x.title}</Link></td><td data-label={tr("Status")}><Badge label={taskStatus(x.status)} /></td><td data-label={tr("Deadline")}>{fmtDate(x.extensionDeadline ?? x.publishedDeadline)}</td><td data-label={tr("Reward")} className="num">{fmtMoney(x.rewardAmount)}</td></tr>)}</tbody></table></div>}</Async>
      </div>
    </>
  );
}
