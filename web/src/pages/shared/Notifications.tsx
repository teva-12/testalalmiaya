import { api } from "../../api/client";
import type { NotificationItem } from "../../api/types";
import { Async, Empty, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDateTime } from "../../ui/format";
import { IBell } from "../../ui/Icons";
import { tr } from "../../i18n";
import { notifMessage, notifTitle } from "../../ui/notifText";

export default function Notifications() {
  const l = useAsync(() => api.get<NotificationItem[]>("/api/notifications", { take: 50 }));
  const a = useAction();
  const read = (id: number) => a.run(async () => { await api.post(`/api/notifications/${id}/read`); l.reload(); });
  const all = () => a.run(async () => { await api.post("/api/notifications/read-all"); l.reload(); });
  return (
    <>
      <PageHead title={tr("Notifications")} actions={<button className="btn ghost sm" disabled={a.busy || !l.data?.some((n) => !n.isRead)} onClick={all}>{tr("Mark all as read")}</button>} />
      <Async state={l}>{(list) => list.length === 0 ? <div className="card"><Empty title={tr("You're all caught up")} icon={<IBell />} /></div> :
        <div className="stack">{list.map((n) => (
          <div key={n.id} className="card row between" style={{ borderInlineStart: n.isRead ? undefined : "4px solid var(--gold)" }}>
            <div><strong className="break">{notifTitle(n.title)}</strong><div className="muted break">{notifMessage(n.message)}</div><div className="small muted">{fmtDateTime(n.createdAt)}</div></div>
            {!n.isRead && <button className="btn ghost sm" onClick={() => read(n.id)}>{tr("Mark read")}</button>}
          </div>))}</div>}</Async>
    </>
  );
}
