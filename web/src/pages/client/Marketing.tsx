import { useState } from "react";
import { api } from "../../api/client";
import type { MarketingPackage, Project } from "../../api/types";
import { Async, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtMoney } from "../../ui/format";
import { isPerPlatform, PLATFORMS, PlatformIcon, PlatformPicker, packageTotal } from "../../ui/Social";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

export default function Marketing() {
  const pk = useAsync(() => api.get<MarketingPackage[]>("/api/marketing/packages"));
  const [pick, setPick] = useState<MarketingPackage | null>(null);
  return (
    <>
      <PageHead title={tr("Marketing packages")} sub={tr("Steady visibility for a fixed period. Choose a package, attach it to a project, done.")} />
      <Async state={pk}>{(list) => list.length === 0 ? <div className="card muted">{tr("No packages available right now.")}</div> :
        <div className="grid">{list.map((m) => (
          <div key={m.id} className="card stack">
            <div><span className="badge gold">{m.durationMonths} {m.durationMonths === 1 ? tr("month") : tr("months")}</span><h2 style={{ marginTop: ".5rem" }}>{m.name}</h2><p className="muted small">{m.description}</p></div>
            {isPerPlatform(m) && <div className="stack sm"><span className="small muted">{tr("Pick any platforms:")}</span><span className="plat-row">{PLATFORMS.map((p) => <PlatformIcon key={p.key} k={p.key} size={30} />)}</span></div>}
            <ul style={{ paddingInlineStart: "1.1rem", margin: 0 }}>{m.items.filter((i) => i.isActive).map((i) => <li key={i.id}>{i.defaultQuantity} × {i.name}</li>)}</ul>
            <div className="stat">
              <div className="v">{fmtMoney(isPerPlatform(m) ? m.pricePerPlatform : m.defaultPrice)}</div>
              {isPerPlatform(m) && <div className="k">{tr("per platform")}</div>}
            </div>
            <button className="btn gold" onClick={() => setPick(m)}>{tr("Choose package")}</button>
          </div>))}</div>}
      </Async>
      {pick && <PickProject pkg={pick} onClose={() => setPick(null)} />}
    </>
  );
}

function PickProject({ pkg, onClose }: { pkg: MarketingPackage; onClose: () => void }) {
  const projects = useAsync(() => api.get<Project[]>("/api/projects"));
  const [pid, setPid] = useState(""); const [platforms, setPlatforms] = useState<string[]>([]);
  const a = useAction(); const toast = useToast();
  const per = isPerPlatform(pkg);
  const total = packageTotal(pkg, platforms);
  return (
    <Modal title={tr("Add “{name}”", { name: pkg.name })} onClose={onClose}>
      <div className="stack">
        {per && <PlatformPicker price={pkg.pricePerPlatform} value={platforms} onChange={setPlatforms} />}
        <Async state={projects}>{(list) => list.length === 0 ? <p className="muted">{tr("Create a project first, then attach a package to it.")}</p> :
          <Field id="pp" label={tr("Which project?")}><select id="pp" className="input" value={pid} onChange={(e) => setPid(e.target.value)}><option value="">{tr("Select a project")}</option>{list.filter((p) => p.status !== 5).map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></Field>}</Async>
        <ErrorBox error={a.error} />
        <button className="btn gold" disabled={!pid || a.busy || (per && platforms.length === 0)} onClick={() => a.run(async () => { await api.post(`/api/projects/${Number(pid)}/marketing`, { marketingPackageId: pkg.id, platforms: per ? platforms : undefined }); toast(tr("Package added to your project.")); onClose(); })}>{tr("Confirm")} — {fmtMoney(total)}</button>
      </div>
    </Modal>
  );
}
