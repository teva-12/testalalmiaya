import { api } from "../../api/client";
import { OfferStatus, type Offer, type Paged } from "../../api/types";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Async, Badge, Empty, ErrorBox, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDate, fmtMoney, offerStatus } from "../../ui/format";
import { IOffer } from "../../ui/Icons";
import { useToast } from "../../ui/toast";
import { useNavigate } from "react-router-dom";
import { tr } from "../../i18n";

export default function Offers() {
  const o = useAsync(() => api.get<Paged<Offer>>("/api/task-offers/my-offers", { PageNumber: 1, PageSize: 50 }));
  const a = useAction(); const toast = useToast(); const nav = useNavigate();
  const [ask, setAsk] = useState<Offer | null>(null); const [agree, setAgree] = useState(false);
  const respond = (id: number, accept: boolean, taskId: number) => a.run(async () => {
    await api.post(`/api/task-offers/${id}/respond`, { accept });
    toast(accept ? "Offer accepted. The task is yours." : "Offer declined.");
    if (accept) nav(`/app/freelancer/tasks/${taskId}`); else o.reload();
  });
  return (
    <>
      <PageHead title={tr("Offers")} sub={tr("The first eligible freelancer to accept gets the task. Withdrawing later blocks new offers for a week.")} />
      <ErrorBox error={a.error} />
      <Async state={o}>{(p) => p.items.length === 0 ? <div className="card"><Empty title={tr("No offers right now")} icon={<IOffer />}><p>{tr("Keep your availability on and your skills up to date.")}</p></Empty></div> :
        <div className="grid">{p.items.map((x) => (
          <div key={x.id} className="card stack">
            <div className="row between"><Badge label={offerStatus(x.status)} /><span className="muted small">Sent {fmtDate(x.sentAt)}</span></div>
            <div><h3 className="break">{x.taskTitle}</h3><p className="muted small break" style={{ display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{x.taskDescription}</p></div>
            <div className="row between"><strong style={{ fontSize: "1.2rem" }}>{fmtMoney(x.taskRewardAmount)}</strong><span className="small muted">Due {fmtDate(x.taskPublishedDeadline)}</span></div>
            {x.status === OfferStatus.Pending && <div className="row"><button className="btn gold" disabled={a.busy} onClick={() => { setAgree(false); setAsk(x); }}>{tr("Accept")}</button><button className="btn ghost" disabled={a.busy} onClick={() => respond(x.id, false, x.taskId)}>{tr("Decline")}</button></div>}
          </div>))}</div>}
      </Async>
      {ask && <Modal title={tr("Before you accept")} onClose={() => setAsk(null)}>
        <div className="stack">
          <h3 className="break" style={{ margin: 0 }}>{ask.taskTitle}</h3>
          <div className="row between"><strong>{fmtMoney(ask.taskRewardAmount)}</strong><span className="small muted">{tr("Due")} {fmtDate(ask.taskPublishedDeadline)}</span></div>
          <ul className="includes small">
            <li>{tr("Deliver on time and to the agreed quality.")}</li>
            <li>{tr("Submit only work you have the right to use.")}</li>
            <li>{tr("Keep the client's information confidential.")}</li>
            <li>{tr("The reward is the amount shown here. Withdrawing later blocks new offers for a week.")}</li>
          </ul>
          <label className="check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> <span>{tr("I have read and accept Al-Alamia's")} <Link to="/terms" target="_blank" rel="noopener noreferrer">{tr("Terms")}</Link></span></label>
          <button className="btn gold" disabled={!agree || a.busy} onClick={() => { const o = ask; setAsk(null); respond(o.id, true, o.taskId); }}>{tr("Accept the task")}</button>
        </div>
      </Modal>}
    </>
  );
}
