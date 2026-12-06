import { useState } from "react";
import { api } from "../../api/client";
import type { MarketingPackage, Project } from "../../api/types";
import { Async, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtMoney } from "../../ui/format";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

export default function Marketing() {
  const pk = useAsync(() => api.get<MarketingPackage[]>("/api/marketing/packages"));
  const [pick, setPick] = useState<MarketingPackage | null>(null);
  return (
    <>
      <PageHead title={tr("Marketing packages")} sub={tr("Steady visibility for a fixed period. Choose a package, attach it to a project, done.")} />
      <Async state={pk}>{(list) => list.length === 0 ? <div className="card muted">No packages available right now.</div> :
        <div className="grid">{list.map((m) => (
          <div key={m.id} className="card stack">
            <div><span className="badge gold">{m.durationMonths} {m.durationMonths === 1 ? "month" : "months"}</span><h2 style={{ marginTop: ".5rem" }}>{m.name}</h2><p className="muted small">{m.description}</p></div>
            <ul style={{ paddingInlineStart: "1.1rem", margin: 0 }}>{m.items.filter((i) => i.isActive).map((i) => <li key={i.id}>{i.defaultQuantity} × {i.name}</li>)}</ul>
            <div className="stat"><div className="v">{fmtMoney(m.defaultPrice)}</div></div>
            <button className="btn gold" onClick={() => setPick(m)}>Choose package</button>
          </div>))}</div>}
      </Async>
      {pick && <PickProject pkg={pick} onClose={() => setPick(null)} />}
    </>
  );
}

function PickProject({ pkg, onClose }: { pkg: MarketingPackage; onClose: () => void }) {
  const projects = useAsync(() => api.get<Project[]>("/api/projects"));
  const [pid, setPid] = useState(""); const a = useAction(); const toast = useToast();
  return (
    <Modal title={`Add “${pkg.name}”`} onClose={onClose}>
      <div className="stack">
        <Async state={projects}>{(list) => list.length === 0 ? <p className="muted">Create a project first, then attach a package to it.</p> :
          <Field id="pp" label={tr("Which project?")}><select id="pp" className="input" value={pid} onChange={(e) => setPid(e.target.value)}><option value="">Select a project</option>{list.filter((p) => p.status !== 5).map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></Field>}</Async>
        <ErrorBox error={a.error} />
        <button className="btn gold" disabled={!pid || a.busy} onClick={() => a.run(async () => { await api.post(`/api/projects/${Number(pid)}/marketing`, { marketingPackageId: pkg.id }); toast("Package added to your project."); onClose(); })}>Confirm — {fmtMoney(pkg.defaultPrice)}</button>
      </div>
    </Modal>
  );
}
