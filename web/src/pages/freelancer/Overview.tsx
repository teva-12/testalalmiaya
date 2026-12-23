import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { ApprovalStatus, type PortfolioItem, type SkillTest, type FinanceSummary, type FreelancerStatus, type Paged, type TaskItem, type TaskLimit } from "../../api/types";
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
  const test = useAsync(() => api.get<SkillTest>("/api/FreelancerProfile/skill-test").catch(() => null));
  const portfolio = useAsync(() => api.get<PortfolioItem[]>("/api/freelancer/portfolio").catch(() => null));
  const tasks = useAsync(() => api.get<Paged<TaskItem>>("/api/tasks/my-tasks", { PageNumber: 1, PageSize: 5 }).catch(() => null));

  return (
    <>
      <PageHead title={tr("Hello, {name}", { name: user?.fullName.split(" ")[0] ?? "" })} sub={tr("Here is where things stand.")} />
      <Async state={status}>{(s) => s === null || s.approvalStatus !== ApprovalStatus.Approved
        ? <Onboarding hasProfile={s !== null} status={s} test={test.data} portfolio={portfolio.data} />
        : <div className="grid">
              <Stat label={tr("Net balance")} value={fmtMoney(fin.data?.netBalance ?? 0)} icon={<IMoney />} />
              <Stat label={tr("Offers left this month")} value={limit.data ? `${limit.data.remaining} / ${limit.data.monthlyLimit}` : "—"} icon={<IOffer />} />
              <Stat label={tr("Availability")} value={s.isAvailable ? tr("Receiving offers") : tr("Paused")} icon={<ITask />} />
            </div>}
      </Async>
      <div className="card" style={{ marginTop: "1rem" }}>
        <div className="row between"><h3 style={{ margin: 0 }}>{tr("Current tasks")}</h3><Link to="/app/freelancer/tasks">{tr("View all")}</Link></div>
        <Async state={tasks}>{(t) => !t || t.items.length === 0 ? <p className="muted">{tr("No tasks yet. Accept an offer to get started.")}</p> :
          <div className="table-wrap"><table className="table stackable"><thead><tr><th>{tr("Task")}</th><th>{tr("Status")}</th><th>{tr("Deadline")}</th><th className="num">{tr("Reward")}</th></tr></thead><tbody>
            {t.items.map((x) => <tr key={x.id}><td data-label={tr("Task")}><Link to={`/app/freelancer/tasks/${x.id}`}>{x.title}</Link></td><td data-label={tr("Status")}><Badge label={taskStatus(x.status)} /></td><td data-label={tr("Deadline")}>{fmtDate(x.extensionDeadline ?? x.publishedDeadline)}</td><td data-label={tr("Reward")} className="num">{fmtMoney(x.rewardAmount)}</td></tr>)}</tbody></table></div>}</Async>
      </div>
    </>
  );
}

function Onboarding({ hasProfile, status, test, portfolio }: { hasProfile: boolean; status: FreelancerStatus | null; test: SkillTest | null; portfolio: PortfolioItem[] | null }) {
  const tested = test?.lastScore != null;
  const hasWork = (portfolio?.length ?? 0) > 0;
  const rejected = status?.approvalStatus === ApprovalStatus.Rejected;
  const steps = [
    { done: hasProfile, title: tr("Your profile"), text: tr("Choose your track, title and skills."), to: "/app/freelancer/profile", cta: tr("Complete profile"), locked: false },
    { done: tested, title: tr("Basic skills check"), text: tr("Ten short questions, about five minutes."), to: "/app/freelancer/skills-test", cta: tr("Start the check"), locked: !hasProfile },
    { done: hasWork, title: tr("Your portfolio"), text: tr("Add at least one piece of work you are proud of."), to: "/app/freelancer/portfolio", cta: tr("Add your work"), locked: !hasProfile },
    { done: false, title: tr("Team approval"), text: rejected ? tr("Your profile was not approved. Update it and contact us.") : hasProfile ? tr("We review your profile, check and portfolio, then offers start arriving.") : tr("Comes after the steps above."), to: "", cta: "", locked: true },
  ];
  const done = steps.filter((x) => x.done).length;
  return (
    <div className="card stack" style={{ maxWidth: 760 }}>
      <div><h3 style={{ margin: 0 }}>{tr("Get ready to receive offers")}</h3><p className="muted" style={{ margin: ".25rem 0 0" }}>{tr("Finish these steps. Our team approves every freelancer before offers are sent.")}</p></div>
      <div className="meter" aria-hidden="true"><span style={{ width: `${(done / 3) * 100}%` }} /></div>
      <ol className="check-steps">
        {steps.map((x, i) => (
          <li key={i} className={x.done ? "done" : ""}>
            <span className="check-dot" aria-hidden="true">{x.done ? "✓" : i + 1}</span>
            <div className="stack sm" style={{ flex: 1, minWidth: 0 }}>
              <strong>{x.title}{x.done && <span className="sr-only"> ({tr("done")})</span>}</strong>
              <span className="muted small">{x.text}</span>
              {!x.done && x.to && !x.locked && <Link className="btn ghost sm" style={{ justifySelf: "start" }} to={x.to}>{x.cta}</Link>}
              {i === 1 && x.done && test?.lastScore != null && <span className="small">{tr("Your score")}: <strong>{test.lastScore}%</strong></span>}
            </div>
          </li>))}
      </ol>
    </div>
  );
}
