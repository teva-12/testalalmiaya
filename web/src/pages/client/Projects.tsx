import { useState, type FormEvent } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { api, ApiError } from "../../api/client";
import type { ClientProfile, Project } from "../../api/types";
import { Async, Badge, Empty, ErrorBox, Field, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDate, fmtMoney, projectStatus } from "../../ui/format";
import { IFolder, IPlus } from "../../ui/Icons";
import { tr } from "../../i18n";

function ProfileSetup({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState({ businessName: "", businessType: "", websiteUrl: "" });
  const a = useAction();
  const submit = (e: FormEvent) => { e.preventDefault(); a.run(async () => { await api.post("/api/client-profile", { businessName: f.businessName.trim(), businessType: f.businessType.trim(), websiteUrl: f.websiteUrl.trim() || null }); onDone(); }); };
  return (
    <form className="card stack" onSubmit={submit} style={{ maxWidth: 560 }}>
      <div><h2>Tell us about your business</h2><p className="muted">We use this to match the right freelancers to your projects.</p></div>
      <Field id="bn" label={tr("Business name")}><input id="bn" className="input" required maxLength={150} value={f.businessName} onChange={(e) => setF({ ...f, businessName: e.target.value })} /></Field>
      <Field id="bt" label={tr("Business type")} hint={tr("For example: restaurant, clinic, fashion store.")}><input id="bt" className="input" required maxLength={100} value={f.businessType} onChange={(e) => setF({ ...f, businessType: e.target.value })} /></Field>
      <Field id="wu" label={tr("Website or page (optional)")}><input id="wu" className="input" type="url" maxLength={300} placeholder="https://" value={f.websiteUrl} onChange={(e) => setF({ ...f, websiteUrl: e.target.value })} /></Field>
      <ErrorBox error={a.error} />
      <button className="btn gold" disabled={a.busy || !f.businessName || !f.businessType}>Save and continue</button>
    </form>
  );
}

export default function Projects() {
  const [sp] = useSearchParams();
  const pending = sp.get("solution");
  const profile = useAsync(async () => { try { return await api.get<ClientProfile>("/api/client-profile/profile"); } catch (e) { if (e instanceof ApiError && e.status === 404) return null; throw e; } });
  const projects = useAsync(() => api.get<Project[]>("/api/projects"));

  if (profile.loading && !profile.data && !profile.error) return <Async state={profile}>{() => null}</Async>;
  if (!profile.error && profile.data === null) return <><PageHead title={tr("Welcome to Al-Alamia")} sub={tr("One quick step before your first project.")} /><ProfileSetup onDone={profile.reload} /></>;

  // A new client who came from a solution page continues to the request form once the business profile exists.
  if (pending && /^[a-z0-9-]{1,60}$/.test(pending) && profile.data) return <Navigate to={`/app/client/new?solution=${pending}${sp.get("customize") === "1" ? "&customize=1" : ""}`} replace />;

  return (
    <>
      <PageHead title={tr("My projects")} sub={tr("Track every request from review to delivery.")} actions={<Link className="btn gold" to="/app/client/new"><IPlus size={18} /> {tr("New project")}</Link>} />
      <Async state={projects}>{(list) => list.length === 0
        ? <div className="card"><Empty title={tr("No projects yet")} icon={<IFolder />}><p>Describe what your business needs and we will take it from there.</p><Link className="btn gold" to="/app/client/new">Start your first project</Link></Empty></div>
        : <div className="card"><div className="table-wrap"><table className="table stackable"><thead><tr><th>{tr("Project")}</th><th>{tr("Status")}</th><th className="num">{tr("Price")}</th><th>{tr("Created")}</th></tr></thead><tbody>
            {list.map((p) => <tr key={p.id}>
              <td data-label={tr("Project")}><Link to={`/app/client/projects/${p.id}`}><strong className="break">{p.title}</strong></Link></td>
              <td data-label={tr("Status")}><Badge label={projectStatus(p.status)} /></td>
              <td data-label={tr("Price")} className="num">{fmtMoney(p.finalPrice, p.currency)}</td>
              <td data-label={tr("Created")}>{fmtDate(p.createdAt)}</td></tr>)}
          </tbody></table></div></div>}
      </Async>
    </>
  );
}
