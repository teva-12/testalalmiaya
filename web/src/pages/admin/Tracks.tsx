import { useState, type FormEvent } from "react";
import { api } from "../../api/client";
import type { Skill, Track } from "../../api/types";
import { Async, Badge, Empty, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

type Named = { name: string; description: string | null };

export default function Tracks() {
  const tracks = useAsync(() => api.get<Track[]>("/api/Track/admin"));
  const skills = useAsync(() => api.get<Skill[]>("/api/Skill/admin"));
  const [trackEdit, setTrackEdit] = useState<Track | "new" | null>(null);
  const [skillEdit, setSkillEdit] = useState<Skill | "new" | null>(null);
  const [manage, setManage] = useState<Track | null>(null);
  const a = useAction(); const toast = useToast();
  const toggleTrack = (t: Track) => a.run(async () => { await api.patch(`/api/Track/${t.id}/${t.isActive ? "deactivate" : "activate"}`); toast(t.isActive ? "Track hidden." : "Track visible."); tracks.reload(); });
  const toggleSkill = (s: Skill) => a.run(async () => { await api.patch(`/api/Skill/${s.id}/${s.isActive ? "deactivate" : "activate"}`); toast(s.isActive ? "Skill hidden." : "Skill visible."); skills.reload(); });
  return (
    <>
      <PageHead title={tr("Tracks and skills")} sub={tr("Freelancers pick a track and skills; tasks are offered to matching freelancers.")} actions={<button className="btn gold" onClick={() => setTrackEdit("new")}>{tr("New track")}</button>} />
      <ErrorBox error={a.error} />
      <Async state={tracks}>{(list) => list.length === 0
        ? <Empty title={tr("No tracks yet")}>Create your first track (for example “Content & Design”), then add skills to it. Freelancers cannot finish their profile until a track exists.</Empty>
        : <div className="grid">{list.map((t) => (
          <div key={t.id} className="card stack">
            <div className="row between"><h3 style={{ margin: 0 }} className="break">{t.name}</h3><Badge label={t.isActive ? { text: "Active", tone: "ok" } : { text: "Hidden", tone: "" }} /></div>
            <p className="muted small break">{t.description || tr("No description.")}</p>
            <div className="row" style={{ flexWrap: "wrap" }}>
              <button className="btn gold sm" onClick={() => setManage(t)}>{tr("Skills")}</button>
              <button className="btn ghost sm" onClick={() => setTrackEdit(t)}>{tr("Edit")}</button>
              <button className="btn ghost sm" disabled={a.busy} onClick={() => toggleTrack(t)}>{t.isActive ? tr("Hide") : tr("Show")}</button>
            </div>
          </div>))}</div>}</Async>

      <div className="page-head" style={{ marginTop: "2rem" }}><div><h2 style={{ margin: 0 }}>{tr("Skills library")}</h2><p>{tr("All skills, including ones not yet in a track.")}</p></div><div className="row"><button className="btn ghost" onClick={() => setSkillEdit("new")}>{tr("New skill")}</button></div></div>
      <Async state={skills}>{(list) => list.length === 0 ? <p className="muted">{tr("No skills yet.")}</p>
        : <div className="card"><ul className="stack sm" style={{ listStyle: "none", padding: 0, margin: 0 }}>{list.map((s) => (
          <li key={s.id} className="row between"><span className="break"><strong>{s.name}</strong>{s.description && <span className="muted small"> — {s.description}</span>}</span>
            <span className="row"><Badge label={s.isActive ? { text: "Active", tone: "ok" } : { text: "Hidden", tone: "" }} /><button className="btn ghost sm" onClick={() => setSkillEdit(s)}>{tr("Edit")}</button><button className="btn ghost sm" disabled={a.busy} onClick={() => toggleSkill(s)}>{s.isActive ? "Hide" : "Show"}</button></span></li>))}</ul></div>}</Async>

      {trackEdit && <NameForm kind="track" item={trackEdit === "new" ? null : trackEdit} onClose={() => setTrackEdit(null)} onDone={() => { setTrackEdit(null); tracks.reload(); }} />}
      {skillEdit && <NameForm kind="skill" item={skillEdit === "new" ? null : skillEdit} onClose={() => setSkillEdit(null)} onDone={() => { setSkillEdit(null); skills.reload(); }} />}
      {manage && <TrackSkills track={manage} allSkills={skills.data ?? []} onClose={() => setManage(null)} onChanged={() => skills.reload()} />}
    </>
  );
}

function NameForm({ kind, item, onClose, onDone }: { kind: "track" | "skill"; item: (Named & { id: number }) | null; onClose: () => void; onDone: () => void }) {
  const base = kind === "track" ? "/api/Track" : "/api/Skill";
  const [f, setF] = useState({ name: item?.name ?? "", description: item?.description ?? "" });
  const a = useAction(); const toast = useToast();
  const submit = (e: FormEvent) => { e.preventDefault(); a.run(async () => { const body = { name: f.name.trim(), description: f.description.trim() || null }; if (item) await api.put(`${base}/${item.id}`, body); else await api.post(base, body); toast("Saved."); onDone(); }); };
  return (
    <Modal title={`${item ? tr("Edit") : "New"} ${kind}`} onClose={onClose}><form className="stack" onSubmit={submit}>
      <Field id="tn" label={tr("Name")}><input id="tn" className="input" required maxLength={200} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <Field id="td" label={tr("Description (optional)")}><textarea id="td" className="input" maxLength={500} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      <ErrorBox error={a.error} /><button className="btn gold" disabled={a.busy || !f.name.trim()}>{tr("Save")}</button></form></Modal>
  );
}

function TrackSkills({ track, allSkills, onClose, onChanged }: { track: Track; allSkills: Skill[]; onClose: () => void; onChanged: () => void }) {
  const inTrack = useAsync(() => api.get<Skill[]>(`/api/Skill/admin/track/${track.id}`), [track.id]);
  const [pick, setPick] = useState(""); const [name, setName] = useState("");
  const a = useAction(); const toast = useToast();
  const attached = new Set((inTrack.data ?? []).map((s) => s.id));
  const available = allSkills.filter((s) => !attached.has(s.id));
  const attach = (id: number) => a.run(async () => { await api.post(`/api/Skill/track/${track.id}/${id}`); toast("Skill added to track."); setPick(""); inTrack.reload(); });
  const detach = (id: number) => a.run(async () => { await api.del(`/api/Skill/track/${track.id}/${id}`); toast("Skill removed from track."); inTrack.reload(); });
  const createAndAttach = (e: FormEvent) => { e.preventDefault(); a.run(async () => {
    const n = name.trim(); await api.post("/api/Skill", { name: n, description: null });
    const all = await api.get<Skill[]>("/api/Skill/admin"); const made = all.filter((s) => s.name.toLowerCase() === n.toLowerCase()).sort((x, y) => y.id - x.id)[0];
    if (made) await api.post(`/api/Skill/track/${track.id}/${made.id}`);
    toast("Skill created and added."); setName(""); inTrack.reload(); onChanged();
  }); };
  return (
    <Modal title={`Skills in “${track.name}”`} onClose={onClose}><div className="stack">
      <Async state={inTrack}>{(list) => list.length === 0 ? <p className="muted">{tr("No skills in this track yet.")}</p>
        : <ul className="stack sm" style={{ listStyle: "none", padding: 0, margin: 0 }}>{list.map((s) => <li key={s.id} className="row between"><span className="break">{s.name}</span><button className="btn ghost sm" disabled={a.busy} onClick={() => detach(s.id)}>{tr("Remove")}</button></li>)}</ul>}</Async>
      {available.length > 0 && <div className="row"><select aria-label={tr("Existing skill")} className="input" value={pick} onChange={(e) => setPick(e.target.value)}><option value="">{tr("Add an existing skill")}</option>{available.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select><button className="btn ghost" disabled={!pick || a.busy} onClick={() => attach(Number(pick))}>{tr("Add")}</button></div>}
      <form className="row" onSubmit={createAndAttach}><input aria-label={tr("New skill name")} className="input" placeholder={tr("Or create a new skill")} maxLength={200} value={name} onChange={(e) => setName(e.target.value)} /><button className="btn gold" disabled={!name.trim() || a.busy}>{tr("Create")}</button></form>
      <ErrorBox error={a.error} />
    </div></Modal>
  );
}
