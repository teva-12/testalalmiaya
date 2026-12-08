import { useState, type FormEvent } from "react";
import { api } from "../../api/client";
import type { Service } from "../../api/types";
import { Async, Badge, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

export default function Services() {
  const l = useAsync(() => api.get<Service[]>("/api/admin/services"));
  const [edit, setEdit] = useState<Service | "new" | null>(null);
  return (
    <>
      <PageHead title={tr("Services")} sub={tr("What clients can request.")} actions={<button className="btn gold" onClick={() => setEdit("new")}>{tr("New service")}</button>} />
      <Async state={l}>{(list) => <div className="grid">{list.map((s) => <div key={s.id} className="card stack"><div className="row between"><h3 style={{ margin: 0 }} className="break">{s.name}</h3><Badge label={s.isActive ? { text: "Active", tone: "ok" } : { text: "Hidden", tone: "" }} /></div><p className="muted small break">{s.description}</p><button className="btn ghost sm" style={{ justifySelf: "start" }} onClick={() => setEdit(s)}>{tr("Edit")}</button></div>)}</div>}</Async>
      {edit && <Form s={edit === "new" ? null : edit} onClose={() => setEdit(null)} onDone={() => { setEdit(null); l.reload(); }} />}
    </>
  );
}
function Form({ s, onClose, onDone }: { s: Service | null; onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState({ name: s?.name ?? "", description: s?.description ?? "", isActive: s?.isActive ?? true });
  const a = useAction(); const toast = useToast();
  const submit = (e: FormEvent) => { e.preventDefault(); a.run(async () => { if (s) await api.put(`/api/admin/services/${s.id}`, { ...f, name: f.name.trim(), description: f.description.trim() }); else await api.post("/api/admin/services", { name: f.name.trim(), description: f.description.trim() }); toast("Saved."); onDone(); }); };
  return (
    <Modal title={s ? "Edit service" : tr("New service")} onClose={onClose}><form className="stack" onSubmit={submit}>
      <Field id="sn" label={tr("Name")}><input id="sn" className="input" required maxLength={150} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <Field id="sd" label={tr("Description")}><textarea id="sd" className="input" required maxLength={1000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      {s && <label className="check"><input type="checkbox" checked={f.isActive} onChange={(e) => setF({ ...f, isActive: e.target.checked })} /> {tr("Visible to clients")}</label>}
      <ErrorBox error={a.error} /><button className="btn gold" disabled={a.busy || !f.name.trim() || !f.description.trim()}>{tr("Save")}</button></form></Modal>
  );
}
