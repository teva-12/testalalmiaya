import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api, ApiError } from "../../api/client";
import type { ClientProfile, Project, Service, Solution } from "../../api/types";
import { Async, ErrorBox, Field, PageHead, useAction, useAsync } from "../../ui/Components";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";
import { PriceCard } from "../public/Solutions";

export default function NewProject() {
  const services = useAsync(() => api.get<Service[]>("/api/services"));
  const [title, setTitle] = useState(""); const [description, setDescription] = useState("");
  const [picked, setPicked] = useState<Record<number, string>>({});
  const a = useAction(); const nav = useNavigate(); const toast = useToast();
  const [sp] = useSearchParams();
  const solutionSlug = sp.get("solution");
  const [solution, setSolution] = useState<Solution | null>(null);
  const [customize, setCustomize] = useState(sp.get("customize") === "1");
  // Projects belong to a business profile; a client without one sets it up first and then comes back here.
  useEffect(() => {
    api.get<ClientProfile>("/api/client-profile/profile").catch((e) => {
      if (e instanceof ApiError && e.status === 404) nav(solutionSlug ? `/app/client?solution=${encodeURIComponent(solutionSlug)}` : "/app/client", { replace: true });
    });
  }, [nav, solutionSlug]);
  // Arriving from a solution page: pre-select its service and start the title and description from it.
  useEffect(() => {
    if (!solutionSlug || !/^[a-z0-9-]{1,60}$/.test(solutionSlug)) return;
    let alive = true;
    api.get<Solution>(`/api/solutions/${solutionSlug}`).then((s) => {
      if (!alive) return;
      setSolution(s);
      setTitle((t) => t || s.name);
      setDescription((d) => d || `I would like to order: ${s.name}.`);
      if (s.serviceId) setPicked((p) => (s.serviceId! in p ? p : { ...p, [s.serviceId!]: "" }));
    }).catch(() => {});
    return () => { alive = false; };
  }, [solutionSlug]);
  const ids = Object.keys(picked).map(Number);
  const toggle = (id: number) => setPicked((p) => { const n = { ...p }; if (id in n) delete n[id]; else n[id] = ""; return n; });
  // The price the client saw is recorded in the request so the team and the client talk about the same number.
  const estimate = solution && solution.price > 0
    ? `\n\nPrice shown for ${solution.name}: ${solution.price} EGP${customize && solution.customizationPrice != null ? ` + ${solution.customizationPrice} EGP for changes` : ""}.`
    : "";
  const submit = (e: FormEvent) => {
    e.preventDefault();
    a.run(async () => {
      const p = await api.post<Project>("/api/projects", {
        title: title.trim(), description: (description.trim() + estimate).slice(0, 4000), currency: "EGP",
        hasCustomization: customize || ids.some((i) => picked[i].trim()),
        services: ids.map((id) => ({ serviceId: id, customizationDetails: picked[id].trim() || null })),
      });
      toast("Project submitted. Our team will review it shortly.");
      nav(`/app/client/projects/${p.id}${customize ? "?meeting=1" : ""}`);
    });
  };
  return (
    <>
      <PageHead title={tr("New project")} sub={tr("Describe what you need. We review it and send you one clear price.")} />
      <form className="stack lg" onSubmit={submit} style={{ maxWidth: 820 }}>
        {solution && (
          <div className="card stack">
            <h3 style={{ margin: 0 }}>{solution.name}</h3>
            <PriceCard s={{ ...solution, customizationPrice: customize ? solution.customizationPrice : null }} />
            <label className="check"><input type="checkbox" checked={customize} onChange={(e) => setCustomize(e.target.checked)} /><span><strong>{tr("I want changes to this solution")}</strong><br /><span className="muted small">{tr("After you submit, you pick a time for a meeting with us.")}</span></span></label>
          </div>)}
        <div className="card stack">
          <Field id="t" label={tr("Project title")}><input id="t" className="input" required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field id="d" label={tr("What does your business need?")} hint={tr("Goals, audience, tone, deadlines — anything that helps.")}><textarea id="d" className="input" required maxLength={4000} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
        </div>
        <div className="card stack">
          <h3>{tr("Services")}</h3>
          <Async state={services}>{(list) => (
            <div className="stack sm">{list.filter((s) => s.isActive).map((s) => (
              <div key={s.id} className="card flat stack sm" style={{ background: s.id in picked ? "var(--sky-soft)" : undefined }}>
                <label className="row" style={{ cursor: "pointer", flexWrap: "nowrap" }}>
                  <input type="checkbox" style={{ width: 20, height: 20, accentColor: "var(--navy)" }} checked={s.id in picked} onChange={() => toggle(s.id)} />
                  <span><strong>{s.name}</strong><br /><span className="muted small">{s.description}</span></span>
                </label>
                {s.id in picked && <textarea className="input" aria-label={`Details for ${s.name}`} placeholder={tr("Anything specific for this service? (optional)")} maxLength={1000} value={picked[s.id]} onChange={(e) => setPicked({ ...picked, [s.id]: e.target.value })} style={{ minHeight: 70 }} />}
              </div>))}</div>)}
          </Async>
        </div>
        <ErrorBox error={a.error} />
        <div className="row"><button className="btn gold" disabled={a.busy || !title.trim() || !description.trim() || ids.length === 0}>{a.busy ? "Submitting…" : "Submit project"}</button><button type="button" className="btn ghost" onClick={() => nav(-1)}>{tr("Cancel")}</button></div>
      </form>
    </>
  );
}
