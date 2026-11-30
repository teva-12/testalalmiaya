import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import type { Paged, TaskItem } from "../../api/types";
import { Async, Badge, Empty, PageHead, useAsync } from "../../ui/Components";
import { fmtDate, fmtMoney, taskStatus } from "../../ui/format";
import { ITask } from "../../ui/Icons";

export default function Tasks() {
  const [page, setPage] = useState(1);
  const t = useAsync(() => api.get<Paged<TaskItem>>("/api/tasks/my-tasks", { PageNumber: page, PageSize: 10 }), [page]);
  return (
    <>
      <PageHead title="My tasks" sub="Everything you have accepted, with its deadline and status." />
      <Async state={t}>{(p) => p.items.length === 0 ? <div className="card"><Empty title="No tasks yet" icon={<ITask />}><Link className="btn gold" to="/app/freelancer/offers">See offers</Link></Empty></div> :
        <div className="card stack"><div className="table-wrap"><table className="table stackable"><thead><tr><th>Task</th><th>Status</th><th>Deadline</th><th className="num">Reward</th></tr></thead><tbody>
          {p.items.map((x) => <tr key={x.id}><td data-label="Task"><Link to={`/app/freelancer/tasks/${x.id}`}><strong className="break">{x.title}</strong></Link></td><td data-label="Status"><Badge label={taskStatus(x.status)} /></td><td data-label="Deadline">{fmtDate(x.extensionDeadline ?? x.publishedDeadline)}</td><td data-label="Reward" className="num">{fmtMoney(x.rewardAmount)}</td></tr>)}</tbody></table></div>
          {p.totalPages > 1 && <div className="row between"><button className="btn ghost sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span className="muted small">Page {p.pageNumber} of {p.totalPages}</span><button className="btn ghost sm" disabled={page >= p.totalPages} onClick={() => setPage(page + 1)}>Next</button></div>}</div>}
      </Async>
    </>
  );
}
