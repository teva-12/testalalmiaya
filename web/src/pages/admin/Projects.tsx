import { useState } from "react";
import { api } from "../../api/client";
import { ProjectStatus, type Project, type ProjectDetails } from "../../api/types";
import { Async, Badge, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDate, fmtDateTime, fmtMoney, nextProjectStatuses, projectStatus } from "../../ui/format";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";
import { subscriptionStatus } from "../../ui/format";
import { SubscriptionStatus, type Subscription } from "../../api/types";

function Subscriptions({ projectId }: { projectId: number }) {
  const l = useAsync(() => api.get<Subscription[]>(`/api/admin/projects/${projectId}/marketing`).catch(() => [] as Subscription[]), [projectId]);
  const a = useAction(); const toast = useToast();
  const cancel = (id: number) => { if (!confirm(tr("Cancel this marketing subscription?"))) return; a.run(async () => { await api.post(`/api/admin/marketing/subscriptions/${id}/cancel`); toast("Subscription cancelled."); l.reload(); }); };
  return <Async state={l}>{(list) => list.length === 0 ? null : <div className="stack card flat"><strong>{tr("Marketing subscriptions")}</strong><ErrorBox error={a.error} />
    {list.map((x) => <div key={x.id} className="row between"><span className="break">{x.packageName} · {fmtMoney(x.priceAtPurchase)}{x.platforms.length > 0 && ` · ${x.platforms.join(", ")}`}</span><span className="row"><Badge label={subscriptionStatus(x.status)} />{x.status === SubscriptionStatus.Active && <button className="btn ghost sm" disabled={a.busy} onClick={() => cancel(x.id)}>{tr("Cancel")}</button>}</span></div>)}</div>}</Async>;
}

export default function Projects() {
  const [filter, setFilter] = useState<number | "">("");
  const list = useAsync(() => api.get<Project[]>("/api/admin/projects", { status: filter }), [filter]);
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <PageHead title={tr("Projects")} sub={tr("Review requests, set the price and move each project forward one step at a time.")} />
      <div className="tabs" style={{ marginBottom: "1rem" }}>
        <button className="tab" aria-pressed={filter === ""} onClick={() => setFilter("")}>{tr("All")}</button>
        {Object.entries(ProjectStatus).map(([k, v]) => <button key={k} className="tab" aria-pressed={filter === v} onClick={() => setFilter(v)}>{projectStatus(v).text}</button>)}
      </div>
      <Async state={list}>{(l) => l.length === 0 ? <div className="card muted">{tr("No projects here.")}</div> :
        <div className="card"><div className="table-wrap"><table className="table stackable"><thead><tr><th>#</th><th>{tr("Project")}</th><th>{tr("Status")}</th><th className="num">{tr("Price")}</th><th>{tr("Created")}</th><th /></tr></thead><tbody>
          {l.map((p) => <tr key={p.id}><td data-label="#">{p.id}</td><td data-label={tr("Project")} className="break"><strong>{p.title}</strong></td><td data-label={tr("Status")}><Badge label={projectStatus(p.status)} /></td><td data-label={tr("Price")} className="num">{fmtMoney(p.finalPrice, p.currency)}</td><td data-label={tr("Created")}>{fmtDate(p.createdAt)}</td><td className="right"><button className="btn sm" onClick={() => setOpen(p.id)}>{tr("Open")}</button></td></tr>)}</tbody></table></div></div>}</Async>
      {open && <Detail id={open} onClose={() => setOpen(null)} onChanged={list.reload} />}
    </>
  );
}

function Detail({ id, onClose, onChanged }: { id: number; onClose: () => void; onChanged: () => void }) {
  const d = useAsync(() => api.get<ProjectDetails>(`/api/admin/projects/${id}`), [id]);
  const [price, setPrice] = useState(""); const [notes, setNotes] = useState("");
  const [paid, setPaid] = useState("");
  const a = useAction(); const toast = useToast();
  const savePaid = () => a.run(async () => { await api.patch(`/api/admin/projects/${id}/payment`, { paidAmount: Number(paid) }); toast("Payment recorded."); setPaid(""); d.reload(); onChanged(); });
  const move = (to: number) => a.run(async () => {
    const body: Record<string, unknown> = { newStatus: to, notes: notes.trim() || null };
    if (to === ProjectStatus.PriceSet) body.finalPrice = Number(price);
    await api.patch(`/api/admin/projects/${id}/status`, body);
    toast(tr("Moved to “{s}”.", { s: tr(projectStatus(to).text) })); setNotes(""); setPrice(""); d.reload(); onChanged();
  });
  return (
    <Modal title={tr("Project")} onClose={onClose}>
      <Async state={d}>{(p) => { const next = nextProjectStatuses(p.status); return (
        <div className="stack">
          <div><h3 className="break">{p.title}</h3><Badge label={projectStatus(p.status)} /></div>
          <p className="break" style={{ whiteSpace: "pre-wrap" }}>{p.description}</p>
          {p.services.length > 0 && <div className="row">{p.services.map((s) => <span key={s.id} className="badge">{s.serviceName}</span>)}</div>}
          {p.finalPrice !== null && p.status !== ProjectStatus.Cancelled && <div className="stack card flat">
            <div className="row between"><strong>{tr("Payment")}</strong><span className="small">{fmtMoney(p.paidAmount ?? 0, p.currency)} / {fmtMoney(p.finalPrice, p.currency)}</span></div>
            <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={p.finalPrice} aria-valuenow={p.paidAmount ?? 0}><span style={{ width: `${Math.min(100, ((p.paidAmount ?? 0) / p.finalPrice) * 100)}%` }} /></div>
            <Field id="pd" label={tr("Total received so far ({c})", { c: p.currency })} hint={tr("Enter the total received, not the last instalment.")}><input id="pd" className="input" type="number" inputMode="decimal" min={0} max={p.finalPrice} step="0.01" value={paid} onChange={(e) => setPaid(e.target.value)} /></Field>
            <button className="btn sm" style={{ justifySelf: "start" }} disabled={a.busy || paid === "" || Number(paid) < 0 || Number(paid) > p.finalPrice} onClick={savePaid}>{tr("Save payment")}</button>
          </div>}
          {next.length > 0 && <div className="stack card flat">
            {next.includes(ProjectStatus.PriceSet) && <Field id="pr" label={tr("Final price ({c})", { c: p.currency })}><input id="pr" className="input" type="number" min={1} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} /></Field>}
            <Field id="nt" label={tr("Note (optional)")}><input id="nt" className="input" maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
            <ErrorBox error={a.error} />
            <div className="row">{next.map((n) => <button key={n} className={`btn ${n === ProjectStatus.Cancelled ? "danger" : "gold"}`} disabled={a.busy || (n === ProjectStatus.PriceSet && !(Number(price) > 0))} onClick={() => move(n)}>{n === ProjectStatus.Cancelled ? "Cancel project" : `Move to ${projectStatus(n).text}`}</button>)}</div>
          </div>}
          <Subscriptions projectId={id} />
          <div><h3>{tr("History")}</h3><ul className="timeline">{[...p.statusHistory].reverse().map((h) => <li key={h.id}><Badge label={projectStatus(h.newStatus)} /> <span className="muted small">{fmtDateTime(h.changedAt)}</span>{h.notes && <div className="small break">{h.notes}</div>}</li>)}</ul></div>
        </div>); }}</Async>
    </Modal>
  );
}
