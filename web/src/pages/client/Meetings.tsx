import { api } from "../../api/client";
import type { Meeting, Project } from "../../api/types";
import { Async, Badge, Empty, PageHead, useAsync } from "../../ui/Components";
import { fmtDateTime, meetingStatus } from "../../ui/format";
import { ICal } from "../../ui/Icons";

export default function Meetings() {
  const m = useAsync(() => api.get<Meeting[]>("/api/meetings"));
  const p = useAsync(() => api.get<Project[]>("/api/projects"));
  const title = (id: number) => p.data?.find((x) => x.id === id)?.title ?? `Project #${id}`;
  return (
    <>
      <PageHead title="Meetings" sub="Request a meeting from any project page. Replies appear here." />
      <Async state={m}>{(list) => list.length === 0 ? <div className="card"><Empty title="No meetings yet" icon={<ICal />} /></div> :
        <div className="card"><div className="table-wrap"><table className="table stackable"><thead><tr><th>Project</th><th>When</th><th>Status</th><th>Note from our team</th></tr></thead><tbody>
          {list.map((x) => <tr key={x.id}><td data-label="Project" className="break">{title(x.projectId)}</td><td data-label="When">{fmtDateTime(x.proposedAt)}</td><td data-label="Status"><Badge label={meetingStatus(x.status)} /></td><td data-label="Note" className="break">{x.adminNotes ?? "—"}</td></tr>)}</tbody></table></div></div>}
      </Async>
    </>
  );
}
