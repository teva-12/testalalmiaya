import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiError } from "../../api/client";
import type { FreelancerDetails, FreelancerStatus, Skill, Track } from "../../api/types";
import { ApprovalStatus } from "../../api/types";
import { Async, Badge, CheckGroup, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { approvalLabel } from "../../ui/format";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

export default function Profile() {
  const prof = useAsync(async () => { try { return await api.get<FreelancerDetails>("/api/FreelancerProfile/profile"); } catch (e) { if (e instanceof ApiError && e.status === 404) return null; throw e; } });
  const status = useAsync(() => api.get<FreelancerStatus>("/api/FreelancerProfile/status").catch(() => null));
  return (
    <>
      <PageHead title={tr("Profile")} sub={tr("Your track and skills decide which offers you receive.")} actions={status.data && <Badge label={approvalLabel(status.data.approvalStatus)} />} />
      <Async state={prof}>{(p) => p === null ? <Setup onDone={() => { prof.reload(); status.reload(); }} /> : <Edit p={p} status={status.data} onSaved={() => { prof.reload(); status.reload(); }} />}</Async>
    </>
  );
}

function SkillPicker({ trackId, value, onChange }: { trackId: number | null; value: number[]; onChange: (v: number[]) => void }) {
  const skills = useAsync(() => (trackId ? api.get<Skill[]>(`/api/Skill/track/${trackId}/active`) : Promise.resolve([] as Skill[])), [trackId]);
  return <Async state={skills}>{(s) => s.length === 0 ? <p className="muted small">{trackId ? tr("No skills in this track yet.") : "Choose a track first."}</p> : <CheckGroup options={s.map((x) => ({ id: x.id, name: x.name }))} value={value} onChange={onChange} />}</Async>;
}

function Setup({ onDone }: { onDone: () => void }) {
  const tracks = useAsync(() => api.get<Track[]>("/api/Track/active"));
  const [trackId, setTrackId] = useState<number | null>(null); const [title, setTitle] = useState(""); const [about, setAbout] = useState(""); const [skills, setSkills] = useState<number[]>([]);
  const a = useAction(); const toast = useToast(); const nav = useNavigate();
  const submit = (e: FormEvent) => { e.preventDefault(); a.run(async () => { await api.post("/api/FreelancerProfile", { trackId, title: title.trim(), about: about.trim(), skillIds: skills }); toast("Profile saved. Next: the basic skills check."); onDone(); nav("/app/freelancer"); }); };
  return (
    <form className="card stack" onSubmit={submit} style={{ maxWidth: 760 }}>
      <h2>{tr("Complete your profile")}</h2>
      <Field id="tr" label={tr("Your track")}><Async state={tracks}>{(t) => <select id="tr" className="input" required value={trackId ?? ""} onChange={(e) => { setTrackId(e.target.value ? Number(e.target.value) : null); setSkills([]); }}><option value="">{tr("Select a track")}</option>{t.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>}</Async></Field>
      <Field id="ti" label={tr("Professional title")}><input id="ti" className="input" required maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field id="ab" label={tr("About you")}><textarea id="ab" className="input" required maxLength={2000} value={about} onChange={(e) => setAbout(e.target.value)} /></Field>
      <div className="field"><label>{tr("Skills")}</label><SkillPicker trackId={trackId} value={skills} onChange={setSkills} /></div>
      <ErrorBox error={a.error} />
      <button className="btn gold" disabled={a.busy || !trackId || !title.trim() || !about.trim() || skills.length === 0}>{tr("Send for approval")}</button>
    </form>
  );
}

function Edit({ p, status, onSaved }: { p: FreelancerDetails; status: FreelancerStatus | null; onSaved: () => void }) {
  const [f, setF] = useState({ firstName: p.firstName, lastName: p.lastName, title: p.title, about: p.about });
  const [skills, setSkills] = useState<number[]>(p.skills.map((s) => s.skillId));
  const [avail, setAvail] = useState(status?.isAvailable ?? false);
  useEffect(() => setAvail(status?.isAvailable ?? false), [status]);
  const [change, setChange] = useState(false);
  const a = useAction(); const b = useAction(); const toast = useToast();
  const save = (e: FormEvent) => { e.preventDefault(); a.run(async () => { await api.put("/api/FreelancerProfile/profile", { ...f, profileImageUrl: null, skillIds: skills }); toast("Profile updated."); onSaved(); }); };
  return (
    <div className="stack">
      {status?.approvalStatus === ApprovalStatus.Approved && <div className="card row between"><div><h3 style={{ margin: 0 }}>{tr("Receive new offers")}</h3><span className="muted small">{tr("Pause this when you are busy.")}</span></div>
        <button className={`btn ${avail ? "gold" : "ghost"}`} aria-pressed={avail} disabled={b.busy} onClick={() => b.run(async () => { await api.patch("/api/FreelancerProfile/availability", { isAvailable: !avail }); setAvail(!avail); toast(!avail ? "You will receive offers." : "Offers paused."); })}>{avail ? "On" : "Off"}</button></div>}
      <form className="card stack" onSubmit={save} style={{ maxWidth: 760 }}>
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <Field id="f1" label={tr("First name")}><input id="f1" className="input" required maxLength={50} value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} /></Field>
          <Field id="f2" label={tr("Last name")}><input id="f2" className="input" required maxLength={50} value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} /></Field>
        </div>
        <div className="row between"><p className="muted small" style={{ margin: 0 }}>{tr("Track:")} <strong>{p.trackName}</strong></p><button type="button" className="btn ghost sm" onClick={() => setChange(true)}>{tr("Change track")}</button></div>
        <Field id="f3" label={tr("Professional title")}><input id="f3" className="input" required maxLength={150} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field id="f4" label={tr("About you")}><textarea id="f4" className="input" required maxLength={2000} value={f.about} onChange={(e) => setF({ ...f, about: e.target.value })} /></Field>
        <div className="field"><label>{tr("Skills")}</label><SkillPicker trackId={p.trackId} value={skills} onChange={setSkills} /></div>
        <ErrorBox error={a.error || b.error} />
        <button className="btn gold" disabled={a.busy || skills.length === 0}>{tr("Save changes")}</button>
      </form>
      {change && <ChangeTrack current={p.trackId} onClose={() => setChange(false)} onDone={() => { setChange(false); onSaved(); }} />}
    </div>
  );
}

function ChangeTrack({ current, onClose, onDone }: { current: number; onClose: () => void; onDone: () => void }) {
  const tracks = useAsync(() => api.get<Track[]>("/api/Track/active"));
  const [trackId, setTrackId] = useState<number | null>(null); const [skills, setSkills] = useState<number[]>([]);
  const a = useAction(); const toast = useToast();
  return (
    <Modal title={tr("Change track")} onClose={onClose}><div className="stack">
      <p className="muted small">{tr("Changing your track sends your profile back to the team for approval, and you will not receive offers until it is approved.")}</p>
      <Field id="ct" label={tr("New track")}><Async state={tracks}>{(t) => <select id="ct" className="input" value={trackId ?? ""} onChange={(e) => { setTrackId(e.target.value ? Number(e.target.value) : null); setSkills([]); }}><option value="">{tr("Select a track")}</option>{t.filter((x) => x.id !== current).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>}</Async></Field>
      <div className="field"><label>{tr("Skills in the new track")}</label><SkillPicker trackId={trackId} value={skills} onChange={setSkills} /></div>
      <ErrorBox error={a.error} />
      <button className="btn gold" disabled={a.busy || !trackId || skills.length === 0} onClick={() => a.run(async () => { await api.patch("/api/FreelancerProfile/change-track", { trackId, skillIds: skills }); toast("Track change sent for approval."); onDone(); })}>{tr("Send for approval")}</button>
    </div></Modal>
  );
}
