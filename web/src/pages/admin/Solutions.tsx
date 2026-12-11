import { CATEGORIES } from "../../ui/Catalog";
import { useState, type FormEvent } from "react";
import { api } from "../../api/client";
import type { Service, Solution } from "../../api/types";
import { Async, Badge, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export default function Solutions() {
  const l = useAsync(() => api.get<Solution[]>("/api/admin/solutions"));
  const services = useAsync(() => api.get<Service[]>("/api/admin/services"));
  const [edit, setEdit] = useState<Solution | "new" | null>(null);
  return (
    <>
      <PageHead title={tr("Solutions")} sub={tr("What visitors see on the Solutions page. Each one links to the service a client orders.")} actions={<button className="btn gold" onClick={() => setEdit("new")}>{tr("New solution")}</button>} />
      <Async state={l}>{(list) => <div className="grid">{list.map((s) => (
        <div key={s.id} className="card stack">
          <div className="row between"><h3 style={{ margin: 0 }} className="break">{s.name}</h3><Badge label={s.isActive ? { text: "Visible", tone: "ok" } : { text: "Hidden", tone: "" }} /></div>
          <p className="muted small break">/solutions/{s.slug}</p>
          <p className="muted small break">{s.tagline}</p>
          <button className="btn ghost sm" style={{ justifySelf: "start" }} onClick={() => setEdit(s)}>{tr("Edit")}</button>
        </div>))}</div>}</Async>
      {edit && <Form s={edit === "new" ? null : edit} services={services.data ?? []} onClose={() => setEdit(null)} onDone={() => { setEdit(null); l.reload(); }} />}
    </>
  );
}

function Form({ s, services, onClose, onDone }: { s: Solution | null; services: Service[]; onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState({
    slug: s?.slug ?? "", name: s?.name ?? "", tagline: s?.tagline ?? "", description: s?.description ?? "",
    features: (s?.features ?? []).join("\n"), nameAr: s?.nameAr ?? "", taglineAr: s?.taglineAr ?? "", descriptionAr: s?.descriptionAr ?? "", featuresAr: (s?.featuresAr ?? []).join("\n"), demoUrl: s?.demoUrl ?? "", price: String(s?.price ?? 0), monthlyFee: String(s?.monthlyFee ?? 0), category: s?.category ?? "other", customizationPrice: s?.customizationPrice == null ? "" : String(s.customizationPrice), serviceId: s?.serviceId ? String(s.serviceId) : "",
    sortOrder: String(s?.sortOrder ?? 0), isActive: s?.isActive ?? true,
  });
  const a = useAction(); const toast = useToast();
  const slugOk = SLUG.test(f.slug.trim());
  const body = () => ({
    slug: f.slug.trim(), name: f.name.trim(), tagline: f.tagline.trim(), description: f.description.trim(),
    features: f.features.split("\n").map((x) => x.trim()).filter(Boolean),
    nameAr: f.nameAr.trim(), taglineAr: f.taglineAr.trim(), descriptionAr: f.descriptionAr.trim(),
    featuresAr: f.featuresAr.split("\n").map((x) => x.trim()).filter(Boolean),
    demoUrl: f.demoUrl.trim() || null, price: Number(f.price) || 0, monthlyFee: Number(f.monthlyFee) || 0, category: f.category, customizationPrice: f.customizationPrice === "" ? null : Number(f.customizationPrice), serviceId: f.serviceId ? Number(f.serviceId) : null,
    sortOrder: Number(f.sortOrder) || 0, isActive: f.isActive,
  });
  const submit = (e: FormEvent) => { e.preventDefault(); a.run(async () => { if (s) await api.put(`/api/admin/solutions/${s.id}`, body()); else await api.post("/api/admin/solutions", body()); toast("Saved."); onDone(); }); };
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <Modal title={s ? "Edit solution" : tr("New solution")} onClose={onClose}><form className="stack" onSubmit={submit}>
      <Field id="so-name" label={tr("Name")}><input id="so-name" className="input" required maxLength={150} value={f.name} onChange={set("name")} /></Field>
      <Field id="so-slug" label="Address key" hint="Lower-case letters, digits and dashes. Demos exist for: pos, website, mobile-app, order-sync, attendance."><input id="so-slug" className="input" required maxLength={60} value={f.slug} onChange={set("slug")} aria-invalid={f.slug !== "" && !slugOk} /></Field>
      <Field id="so-tag" label={tr("One-line pitch")}><input id="so-tag" className="input" required maxLength={250} value={f.tagline} onChange={set("tagline")} /></Field>
      <Field id="so-desc" label={tr("Description")}><textarea id="so-desc" className="input" required maxLength={4000} value={f.description} onChange={set("description")} /></Field>
      <Field id="so-feat" label={tr("Features")} hint={tr("One per line, up to 20.")}><textarea id="so-feat" className="input" maxLength={4000} value={f.features} onChange={set("features")} /></Field>
      <fieldset className="stack sm" style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: ".75rem" }}>
        <legend className="small muted">{tr("Arabic version (shown when the visitor uses Arabic)")}</legend>
        <Field id="so-name-ar" label={tr("Name")}><input id="so-name-ar" className="input" dir="rtl" maxLength={150} value={f.nameAr} onChange={set("nameAr")} /></Field>
        <Field id="so-tag-ar" label={tr("One-line pitch")}><input id="so-tag-ar" className="input" dir="rtl" maxLength={250} value={f.taglineAr} onChange={set("taglineAr")} /></Field>
        <Field id="so-desc-ar" label={tr("Description")}><textarea id="so-desc-ar" className="input" dir="rtl" maxLength={4000} value={f.descriptionAr} onChange={set("descriptionAr")} /></Field>
        <Field id="so-feat-ar" label={tr("Features")} hint={tr("One per line, same order as the English ones.")}><textarea id="so-feat-ar" className="input" dir="rtl" maxLength={4000} value={f.featuresAr} onChange={set("featuresAr")} /></Field>
      </fieldset>
      <Field id="so-svc" label={tr("Service a client orders")} hint={tr("Requesting the solution creates a project for this service.")}><select id="so-svc" className="input" value={f.serviceId} onChange={set("serviceId")}><option value="">{tr("None")}</option>{services.filter((x) => x.isActive).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <Field id="so-price" label={tr("Price as it is (EGP)")}><input id="so-price" className="input" type="number" min={0} step="0.01" value={f.price} onChange={set("price")} /></Field>
        <Field id="so-cprice" label={tr("Extra for changes (EGP)")} hint={tr("Leave empty to agree it in a meeting.")}><input id="so-cprice" className="input" type="number" min={0} step="0.01" value={f.customizationPrice} onChange={set("customizationPrice")} /></Field>
      </div>
      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <Field id="so-monthly" label={tr("Monthly maintenance (EGP)")} hint={tr("Hosting, support and small edits. 0 means none.")}><input id="so-monthly" className="input" type="number" min={0} step="0.01" value={f.monthlyFee} onChange={set("monthlyFee")} /></Field>
        <Field id="so-cat" label={tr("Catalogue group")}><select id="so-cat" className="input" value={f.category} onChange={set("category")}>{CATEGORIES.map((c) => <option key={c.key} value={c.key}>{tr(c.title)}</option>)}</select></Field>
      </div>
      <Field id="so-demo" label={tr("External demo link (optional)")}><input id="so-demo" className="input" type="url" maxLength={500} value={f.demoUrl} onChange={set("demoUrl")} /></Field>
      <Field id="so-ord" label={tr("Display order")}><input id="so-ord" className="input" type="number" min={0} max={10000} value={f.sortOrder} onChange={set("sortOrder")} /></Field>
      <label className="check"><input type="checkbox" checked={f.isActive} onChange={(e) => setF({ ...f, isActive: e.target.checked })} /> {tr("Visible to visitors")}</label>
      <ErrorBox error={a.error} /><button className="btn gold" disabled={a.busy || !slugOk || !f.name.trim() || !f.tagline.trim() || !f.description.trim()}>{tr("Save")}</button></form></Modal>
  );
}
