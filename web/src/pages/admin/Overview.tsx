import { Link } from "react-router-dom";
import { api } from "../../api/client";
import type { Meeting, PendingFreelancer, Project, Submission, Ticket } from "../../api/types";
import { Async, PageHead, Stat, useAsync } from "../../ui/Components";
import { ICal, IChat, IFolder, IShield, IUsers } from "../../ui/Icons";
import { tr } from "../../i18n";

export default function Overview() {
  const s = useAsync(async () => {
    const [pr, fr, sub, me, ti] = await Promise.all([
      api.get<Project[]>("/api/admin/projects", { status: 0 }).catch(() => []),
      api.get<PendingFreelancer[]>("/api/admin/freelancers/pending").catch(() => []),
      api.get<Submission[]>("/api/admin/submissions").catch(() => []),
      api.get<Meeting[]>("/api/admin/meetings", { status: 0 }).catch(() => []),
      api.get<Ticket[]>("/api/admin/support/tickets", { status: 0 }).catch(() => []),
    ]);
    return { projects: pr.length, freelancers: fr.length, reviews: sub.filter((x) => x.status === 0).length, meetings: me.length, tickets: ti.length };
  });
  return (
    <>
      <PageHead title={tr("Overview")} sub={tr("What needs your attention right now.")} />
      <Async state={s}>{(x) => (
        <div className="grid kpis">
          <Link to="/app/admin/projects" style={{ textDecoration: "none", color: "inherit" }}><Stat label={tr("Projects awaiting review")} value={x.projects} icon={<IFolder />} /></Link>
          <Link to="/app/admin/freelancers" style={{ textDecoration: "none", color: "inherit" }}><Stat label={tr("Freelancers to approve")} value={x.freelancers} icon={<IUsers />} /></Link>
          <Link to="/app/admin/submissions" style={{ textDecoration: "none", color: "inherit" }}><Stat label={tr("Deliveries to review")} value={x.reviews} icon={<IShield />} /></Link>
          <Link to="/app/admin/meetings" style={{ textDecoration: "none", color: "inherit" }}><Stat label={tr("Meeting requests")} value={x.meetings} icon={<ICal />} /></Link>
          <Link to="/app/support" style={{ textDecoration: "none", color: "inherit" }}><Stat label={tr("Open support tickets")} value={x.tickets} icon={<IChat />} /></Link>
        </div>)}</Async>
    </>
  );
}
