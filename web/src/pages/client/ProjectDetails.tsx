import { useState, type FormEvent } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "../../api/client";
import { intParam } from "../../api/safe";
import type { MarketingPackage, Meeting, ProjectDetails as PD, Subscription } from "../../api/types";
import { SubscriptionStatus } from "../../api/types";
import { Async, Badge, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { CONTACT, waLink } from "../../config/contact";
import { isPerPlatform, PlatformPicker, PlatformRow, packageTotal } from "../../ui/Social";
import { fmtDate, fmtDateTime, fmtMoney, meetingStatus, projectStatus, subscriptionStatus } from "../../ui/format";
import { useToast } from "../../ui/toast";
import { safeHttpUrl } from "../../api/safe";
import { tr } from "../../i18n";

export default function ProjectDetails() {
  const id = intParam(useParams().id);
  if (!id) return <Navigate to="/app/client" replace />;
  return <Inner id={id} />;
}

function Inner({ id }: { id: number }) {
  const p = useAsync(() => api.get<PD>(`/api/projects/${id}`), [id]);
  const subs = useAsync(() => api.get<Subscription[]>(`/api/projects/${id}/marketing`), [id]);
  const meetings = useAsync(() => api.get<Meeting[]>("/api/meetings"), []);
  const [buy, setBuy] = useState(false); const [meet, setMeet] = useState(useSearchParams()[0].get("meeting") === "1"); const [edit, setEdit] = useState(false);
  const toast = useToast(); const a = useAction();

  const cancel = (sid: number) => { if (!confirm(tr("Cancel this subscription?"))) return; a.run(async () => { await api.post(`/api/projects/${id}/marketing/${sid}/cancel`); toast("Subscription cancelled."); subs.reload(); }); };

  return (
    <Async state={p}>{(d) => (
      <>
        <PageHead title={d.title} sub={tr("Created {date}", { date: fmtDate(d.createdAt) })} actions={<><Badge label={projectStatus(d.status)} />{(d.status === 0 || d.status === 1) && <button className="btn ghost sm" onClick={() => setEdit(true)}>{tr("Edit request")}</button>}<Link to="/app/client" className="btn ghost sm">{tr("All projects")}</Link></>} />
        <div className="grid two">
          <div className="card stack"><h3>{tr("Brief")}</h3><p className="break" style={{ whiteSpace: "pre-wrap" }}>{d.description}</p>
            <div><span className="muted small">{tr("Price")}</span><div><strong style={{ fontSize: "1.3rem" }}>{fmtMoney(d.finalPrice, d.currency)}</strong></div>{d.finalPrice === null && <span className="hint">{tr("Set after our team reviews the request.")}</span>}</div></div>
          <div className="card"><h3>{tr("Services")}</h3>{d.services.length === 0 ? <p className="muted">{tr("None")}</p> : <ul style={{ paddingInlineStart: "1.1rem", margin: 0 }}>{d.services.map((s) => <li key={s.id}><strong>{s.serviceName}</strong>{s.customizationDetails && <div className="muted small break">{s.customizationDetails}</div>}</li>)}</ul>}</div>
        </div>
        {(d.status === 2 || d.status === 3) && <PaymentCard id={d.id} title={d.title} price={d.finalPrice} paid={d.paidAmount ?? 0} currency={d.currency} />}
        <div className="grid two" style={{ marginTop: "1rem" }}>
          <div className="card"><h3>{tr("Progress")}</h3><ul className="timeline">{[...d.statusHistory].reverse().map((h) => <li key={h.id}><Badge label={projectStatus(h.newStatus)} /> <span className="muted small">{fmtDateTime(h.changedAt)}</span>{h.notes && <div className="small break">{h.notes}</div>}</li>)}</ul></div>
          <div className="card stack">
            <div className="row between"><h3 style={{ margin: 0 }}>{tr("Meetings")}</h3><button className="btn sm" onClick={() => setMeet(true)}>{tr("Request a meeting")}</button></div>
            <Async state={meetings}>{(all) => { const mine = all.filter((m) => m.projectId === id); return mine.length === 0 ? <p className="muted">{tr("No meetings yet.")}</p> : <ul className="stack sm" style={{ listStyle: "none", padding: 0, margin: 0 }}>{mine.map((m) => <li key={m.id} className="row between"><span>{fmtDateTime(m.proposedAt)}</span><Badge label={meetingStatus(m.status)} />{safeHttpUrl(m.meetingUrl) && <a className="btn gold sm" href={safeHttpUrl(m.meetingUrl)!} target="_blank" rel="noreferrer">{tr("Join the meeting")}</a>}{m.adminNotes && <span className="small muted break" style={{ flexBasis: "100%" }}>“{m.adminNotes}”</span>}</li>)}</ul>; }}</Async>
          </div>
        </div>
        <div className="card stack" style={{ marginTop: "1rem" }}>
          <div className="row between"><h3 style={{ margin: 0 }}>{tr("Marketing subscriptions")}</h3><button className="btn gold sm" onClick={() => setBuy(true)}>{tr("Add a package")}</button></div>
          <ErrorBox error={a.error} />
          <Async state={subs}>{(list) => list.length === 0 ? <p className="muted">{tr("No marketing package on this project yet.")}</p> :
            <div className="table-wrap"><table className="table stackable"><thead><tr><th>{tr("Package")}</th><th>{tr("Status")}</th><th>{tr("Runs")}</th><th className="num">{tr("Price")}</th><th /></tr></thead><tbody>
              {list.map((s) => <tr key={s.id}><td data-label={tr("Package")}><strong>{s.packageName}</strong>{(s.platforms ?? []).length > 0 && <div style={{ marginTop: ".35rem" }}><PlatformRow keys={s.platforms} size={24} /></div>}</td><td data-label={tr("Status")}><Badge label={subscriptionStatus(s.status)} /></td><td data-label={tr("Runs")}>{fmtDate(s.startDate)} → {fmtDate(s.endDate)}</td><td data-label={tr("Price")} className="num">{fmtMoney(s.priceAtPurchase, d.currency)}</td>
                <td className="right">{s.status === SubscriptionStatus.Active && <button className="btn ghost sm" onClick={() => cancel(s.id)}>{tr("Cancel")}</button>}</td></tr>)}</tbody></table></div>}
          </Async>
        </div>
        {edit && <EditProject d={d} onClose={() => setEdit(false)} onDone={() => { setEdit(false); p.reload(); }} />}
        {buy && <BuyModal projectId={id} onClose={() => setBuy(false)} onDone={() => { setBuy(false); subs.reload(); }} />}
        {meet && <MeetingModal projectId={id} onClose={() => setMeet(false)} onDone={() => { setMeet(false); meetings.reload(); }} />}
      </>)}
    </Async>
  );
}

export function BuyModal({ projectId, packageId, onClose, onDone }: { projectId: number; packageId?: number; onClose: () => void; onDone: () => void }) {
  const pk = useAsync(() => api.get<MarketingPackage[]>("/api/marketing/packages"));
  const [sel, setSel] = useState<number | null>(packageId ?? null);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const a = useAction(); const toast = useToast();
  const chosen = pk.data?.find((m) => m.id === sel) ?? null;
  const per = chosen ? isPerPlatform(chosen) : false;
  return (
    <Modal title={tr("Add a marketing package")} onClose={onClose}>
      <div className="stack">
        <Async state={pk}>{(list) => <div className="stack sm">{list.map((m) => (
          <label key={m.id} className="check" style={{ alignItems: "flex-start" }}><input type="radio" name="pkg" checked={sel === m.id} onChange={() => setSel(m.id)} /><span><strong>{m.name}</strong> — {isPerPlatform(m) ? `${fmtMoney(m.pricePerPlatform)} ${tr("per platform")}` : fmtMoney(m.defaultPrice)} / {m.durationMonths} {tr("mo")}<br /><span className="muted small">{m.description}</span></span></label>))}</div>}</Async>
        {chosen && per && <PlatformPicker price={chosen.pricePerPlatform} value={platforms} onChange={setPlatforms} />}
        <p className="hint">{tr("The price is locked at purchase. The subscription starts today.")}</p>
        <ErrorBox error={a.error} />
        <button className="btn gold" disabled={!chosen || a.busy || (per && platforms.length === 0)} onClick={() => a.run(async () => { await api.post(`/api/projects/${projectId}/marketing`, { marketingPackageId: sel, platforms: per ? platforms : undefined }); toast(tr("Package added to your project.")); onDone(); })}>{chosen ? `${tr("Confirm purchase")} — ${fmtMoney(packageTotal(chosen, platforms))}` : tr("Confirm purchase")}</button>
      </div>
    </Modal>
  );
}

/** How to pay. Payment is confirmed on WhatsApp, outside the site, so the card gives the client the exact message to send. */
function PaymentCard({ id, title, price, paid, currency }: { id: number; title: string; price: number | null; paid: number; currency: string }) {
  const full = price !== null && paid >= price; const left = price !== null ? Math.max(0, price - paid) : null;
  const wa = waLink(`Hello Al-Alamia, payment for project #${id} (${title})${price !== null ? `, ${price} ${currency}` : ""}. Receipt attached.`);
  return (
    <div className="card stack" style={{ marginTop: "1rem" }}>
      <div className="row between"><h3 style={{ margin: 0 }}>{tr("How to pay")}</h3><Badge label={full ? { text: "Paid", tone: "ok" } : paid > 0 ? { text: "Partly paid", tone: "warn" } : { text: "Not paid yet", tone: "" }} /></div>
      {price !== null && <div className="stack sm"><div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={price} aria-valuenow={paid}><span style={{ width: `${Math.min(100, (paid / price) * 100)}%` }} /></div><span className="small muted">{tr("Received")} {fmtMoney(paid, currency)} · {tr("Remaining")} {fmtMoney(left, currency)}</span></div>}
      <div className="pay-methods"><span className="pay-chip">Instapay</span><span className="pay-chip">{tr("Vodafone Cash")}</span></div>
      <ol className="includes small">
        <li>{tr("The team tells you the amount and how it is split for this project.")}</li>
        <li>{tr("Transfer with Instapay or Vodafone Cash.")}</li>
        <li>{tr("Send the receipt on WhatsApp with your project number #{id}.", { id })}</li>
      </ol>
      {wa ? <a className="btn gold" style={{ justifySelf: "start" }} href={wa} target="_blank" rel="noopener noreferrer">{tr("Send the receipt on WhatsApp")}</a>
          : <a className="btn gold" style={{ justifySelf: "start" }} href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(`Payment for project #${id}`)}`}>{tr("Send the receipt by email")}</a>}
    </div>
  );
}

export function MeetingModal({ projectId, onClose, onDone }: { projectId: number; onClose: () => void; onDone: () => void }) {
  const [when, setWhen] = useState(""); const a = useAction(); const toast = useToast();
  const min = new Date(Date.now() + 3600_000).toISOString().slice(0, 16);
  return (
    <Modal title={tr("Request a meeting")} onClose={onClose}>
      <div className="stack">
        <p className="muted small" style={{ margin: 0 }}>{tr("Meetings run on Google Meet or Zoom. We send you the link once the time is confirmed.")}</p>
        <div className="field"><label htmlFor="when">{tr("Preferred date and time")}</label><input id="when" className="input" type="datetime-local" min={min} value={when} onChange={(e) => setWhen(e.target.value)} /></div>
        <ErrorBox error={a.error} />
        <button className="btn gold" disabled={!when || a.busy} onClick={() => a.run(async () => { await api.post("/api/meetings", { projectId, proposedAt: new Date(when).toISOString() }); toast("Meeting requested. We will confirm shortly."); onDone(); })}>{tr("Send request")}</button>
      </div>
    </Modal>
  );
}

function EditProject({ d, onClose, onDone }: { d: PD; onClose: () => void; onDone: () => void }) {
  const [title, setTitle] = useState(d.title); const [description, setDescription] = useState(d.description); const [custom, setCustom] = useState(d.hasCustomization);
  const a = useAction(); const toast = useToast();
  const submit = (e: FormEvent) => { e.preventDefault(); a.run(async () => { await api.put(`/api/projects/${d.id}`, { title: title.trim(), description: description.trim(), hasCustomization: custom }); toast("Request updated."); onDone(); }); };
  return (
    <Modal title={tr("Edit your request")} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <p className="muted small">{tr("You can edit the request until our team starts work on it.")}</p>
        <Field id="pt" label={tr("Project name")}><input id="pt" className="input" required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field id="pd" label={tr("What do you need?")}><textarea id="pd" className="input" required maxLength={4000} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
        <label className="check"><input type="checkbox" checked={custom} onChange={(e) => setCustom(e.target.checked)} /> {tr("I need custom work beyond the standard package")}</label>
        <ErrorBox error={a.error} />
        <button className="btn gold" disabled={a.busy || !title.trim() || !description.trim()}>{tr("Save changes")}</button>
      </form>
    </Modal>
  );
}
