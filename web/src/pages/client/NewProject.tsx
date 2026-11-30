import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import type { Project, Service } from "../../api/types";
import { Async, ErrorBox, Field, PageHead, useAction, useAsync } from "../../ui/Components";
import { useToast } from "../../ui/toast";

export default function NewProject() {
  const services = useAsync(() => api.get<Service[]>("/api/services"));
  const [title, setTitle] = useState(""); const [description, setDescription] = useState("");
  const [picked, setPicked] = useState<Record<number, string>>({});
  const a = useAction(); const nav = useNavigate(); const toast = useToast();
  const ids = Object.keys(picked).map(Number);
  const toggle = (id: number) => setPicked((p) => { const n = { ...p }; if (id in n) delete n[id]; else n[id] = ""; return n; });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    a.run(async () => {
      const p = await api.post<Project>("/api/projects", {
        title: title.trim(), description: description.trim(), currency: "EGP",
        hasCustomization: ids.some((i) => picked[i].trim()),
        services: ids.map((id) => ({ serviceId: id, customizationDetails: picked[id].trim() || null })),
      });
      toast("Project submitted. Our team will review it shortly.");
      nav(`/app/client/projects/${p.id}`);
    });
  };
  return (
    <>
      <PageHead title="New project" sub="Describe what you need. We review it and send you one clear price." />
      <form className="stack lg" onSubmit={submit} style={{ maxWidth: 820 }}>
        <div className="card stack">
          <Field id="t" label="Project title"><input id="t" className="input" required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field id="d" label="What does your business need?" hint="Goals, audience, tone, deadlines — anything that helps."><textarea id="d" className="input" required maxLength={4000} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
        </div>
        <div className="card stack">
          <h3>Services</h3>
          <Async state={services}>{(list) => (
            <div className="stack sm">{list.filter((s) => s.isActive).map((s) => (
              <div key={s.id} className="card flat stack sm" style={{ background: s.id in picked ? "var(--gold-soft)" : undefined }}>
                <label className="row" style={{ cursor: "pointer", flexWrap: "nowrap" }}>
                  <input type="checkbox" style={{ width: 20, height: 20, accentColor: "var(--gold-deep)" }} checked={s.id in picked} onChange={() => toggle(s.id)} />
                  <span><strong>{s.name}</strong><br /><span className="muted small">{s.description}</span></span>
                </label>
                {s.id in picked && <textarea className="input" aria-label={`Details for ${s.name}`} placeholder="Anything specific for this service? (optional)" maxLength={1000} value={picked[s.id]} onChange={(e) => setPicked({ ...picked, [s.id]: e.target.value })} style={{ minHeight: 70 }} />}
              </div>))}</div>)}
          </Async>
        </div>
        <ErrorBox error={a.error} />
        <div className="row"><button className="btn gold" disabled={a.busy || !title.trim() || !description.trim() || ids.length === 0}>{a.busy ? "Submitting…" : "Submit project"}</button><button type="button" className="btn ghost" onClick={() => nav(-1)}>Cancel</button></div>
      </form>
    </>
  );
}
