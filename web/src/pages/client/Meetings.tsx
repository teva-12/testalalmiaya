import { api } from "../../api/client";
import type { Meeting, Project } from "../../api/types";
import { Async, Badge, Empty, PageHead, useAsync } from "../../ui/Components";
import { fmtDateTime, meetingStatus } from "../../ui/format";
import { ICal } from "../../ui/Icons";
import { safeHttpUrl } from "../../api/safe";
import { tr } from "../../i18n";

export default function Meetings() {
  const m = useAsync(() => api.get<Meeting[]>("/api/meetings"));
  const p = useAsync(() => api.get<Project[]>("/api/projects"));
  const title = (id: number) => p.data?.find((x) => x.id === id)?.title ?? `Project #${id}`;
  return (
    <>
      <PageHead title={tr("Meetings")} sub={tr("Request a meeting from any project page. Replies appear here.")} />
      <Async state={m}>{(list) => list.length === 0 ? <div className="card"><Empty title={tr("No meetings yet")} icon={<ICal />} /></div> :
        <div className="card"><div className="table-wrap"><table className="table stackable"><thead><tr><th>{tr("Project")}</th><th>{tr("When")}</th><th>{tr("Status")}</th><th>{tr("Note from our team")}</th></tr></thead><tbody>
          {list.map((x) => <tr key={x.id}><td data-label={tr("Project")} className="break">{title(x.projectId)}</td><td data-label={tr("When")}>{fmtDateTime(x.proposedAt)}</td><td data-label={tr("Status")}><Badge label={meetingStatus(x.status)} /></td><td data-label={tr("Note")} className="break">{x.adminNotes ?? "—"}{safeHttpUrl(x.meetingUrl) && <div><a className="btn gold sm" href={safeHttpUrl(x.meetingUrl)!} target="_blank" rel="noreferrer">{tr("Join the meeting")}</a></div>}</td></tr>)}</tbody></table></div></div>}
      </Async>
    </>
  );
}
