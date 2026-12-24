import { useRef, useState, type FormEvent } from "react";
import { api, MAX_UPLOAD_BYTES } from "../../api/client";
import { safeHttpUrl } from "../../api/safe";
import type { FileDto, PortfolioItem } from "../../api/types";
import { Async, Badge, Empty, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtDate } from "../../ui/format";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

export default function Portfolio() {
  const l = useAsync(() => api.get<PortfolioItem[]>("/api/freelancer/portfolio"));
  const [edit, setEdit] = useState<PortfolioItem | "new" | null>(null);
  return (
    <>
      <PageHead title={tr("Portfolio")} sub={tr("Show your best work. Published items are visible to the Al-Alamia team when they review your profile.")} actions={<button className="btn gold" onClick={() => setEdit("new")}>{tr("New item")}</button>} />
      <Async state={l}>{(items) => items.length === 0
        ? <Empty title={tr("No portfolio items yet")}>{tr("Add a project you are proud of, with a short description, a link and your files.")}<div style={{ marginTop: "1rem" }}><button className="btn gold" onClick={() => setEdit("new")}>{tr("Add your first item")}</button></div></Empty>
        : <div className="grid">{items.map((it) => <Card key={it.id} it={it} onEdit={() => setEdit(it)} onChanged={l.reload} />)}</div>}</Async>
      {edit && <Form it={edit === "new" ? null : edit} onClose={() => setEdit(null)} onDone={() => { setEdit(null); l.reload(); }} />}
    </>
  );
}

function Card({ it, onEdit, onChanged }: { it: PortfolioItem; onEdit: () => void; onChanged: () => void }) {
  const a = useAction(); const toast = useToast(); const inp = useRef<HTMLInputElement>(null); const [sure, setSure] = useState(false); const [up, setUp] = useState(false);
  const link = safeHttpUrl(it.projectUrl);
  const addFile = async (list: FileList | null) => {
    const f = list?.[0]; if (!f) return;
    setUp(true);
    await a.run(async () => { const file = await api.upload<FileDto>("/api/files", f); await api.post(`/api/freelancer/portfolio/${it.id}/files`, { fileIds: [file.id] }); toast("File added."); onChanged(); });
    setUp(false); if (inp.current) inp.current.value = "";
  };
  return (
    <div className="card stack">
      <div className="row between"><h3 style={{ margin: 0 }} className="break">{it.title}</h3><Badge label={it.isPublished ? { text: "Published", tone: "ok" } : { text: "Draft", tone: "" }} /></div>
      <p className="break" style={{ margin: 0 }}>{it.description}</p>
      {link && <a href={link} target="_blank" rel="noopener noreferrer" className="small break">{link}</a>}
      <div>
        <div className="muted small">{tr("Files")} ({it.files.length})</div>
        {it.files.length === 0 ? <p className="muted small" style={{ margin: ".25rem 0 0" }}>{tr("No files yet.")}</p>
          : <ul className="stack sm" style={{ listStyle: "none", padding: 0, margin: ".25rem 0 0" }}>{it.files.map((f) => <li key={f.fileId} className="row between small"><span className="break">{f.originalFileName}</span><button className="btn ghost sm" disabled={a.busy} onClick={() => a.run(async () => { await api.del(`/api/freelancer/portfolio/${it.id}/files/${f.fileId}`); toast("File removed."); onChanged(); })}>{tr("Remove")}</button></li>)}</ul>}
      </div>
      <ErrorBox error={a.error} />
      <div className="row" style={{ flexWrap: "wrap" }}>
        <input ref={inp} type="file" className="sr-only" id={`pf-${it.id}`} onChange={(e) => addFile(e.target.files)} />
        <label htmlFor={`pf-${it.id}`} className="btn ghost sm" style={{ cursor: "pointer" }}>{up ? tr("Uploading…") : tr("Add file")}</label>
        <button className="btn ghost sm" onClick={onEdit}>{tr("Edit")}</button>
        <button className="btn gold sm" disabled={a.busy} onClick={() => a.run(async () => { await api.patch(`/api/freelancer/portfolio/${it.id}/${it.isPublished ? "unpublish" : "publish"}`); toast(it.isPublished ? "Moved back to draft." : "Published."); onChanged(); })}>{it.isPublished ? "Unpublish" : "Publish"}</button>
        {sure ? <button className="btn ghost sm" disabled={a.busy} onClick={() => a.run(async () => { await api.del(`/api/freelancer/portfolio/${it.id}`); toast("Item deleted."); onChanged(); })}>{tr("Confirm delete")}</button> : <button className="btn ghost sm" onClick={() => setSure(true)}>{tr("Delete")}</button>}
      </div>
      <span className="muted small">{tr("Added")} {fmtDate(it.createdAt)} · {tr("max file size")} {Math.round(MAX_UPLOAD_BYTES / 1048576)} MB</span>
    </div>
  );
}

function Form({ it, onClose, onDone }: { it: PortfolioItem | null; onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState({ title: it?.title ?? "", description: it?.description ?? "", projectUrl: it?.projectUrl ?? "" });
  const a = useAction(); const toast = useToast();
  const url = f.projectUrl.trim(); const urlBad = url !== "" && !safeHttpUrl(url);
  const submit = (e: FormEvent) => { e.preventDefault(); a.run(async () => { const body = { title: f.title.trim(), description: f.description.trim(), projectUrl: url || null }; if (it) await api.put(`/api/freelancer/portfolio/${it.id}`, body); else await api.post("/api/freelancer/portfolio", body); toast(it ? "Saved." : "Item created. Add files, then publish."); onDone(); }); };
  return (
    <Modal title={it ? "Edit portfolio item" : "New portfolio item"} onClose={onClose}><form className="stack" onSubmit={submit}>
      <Field id="pt" label={tr("Title")}><input id="pt" className="input" required maxLength={200} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
      <Field id="pd" label={tr("Description")}><textarea id="pd" className="input" required maxLength={2000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      <Field id="pu" label={tr("Project link (optional)")} hint={tr("A full link starting with https://")}><input id="pu" className="input" maxLength={500} inputMode="url" value={f.projectUrl} onChange={(e) => setF({ ...f, projectUrl: e.target.value })} /></Field>
      {urlBad && <div className="alert" role="alert">{tr("Enter a valid http or https link.")}</div>}
      <ErrorBox error={a.error} /><button className="btn gold" disabled={a.busy || !f.title.trim() || !f.description.trim() || urlBad}>{tr("Save")}</button></form></Modal>
  );
}
