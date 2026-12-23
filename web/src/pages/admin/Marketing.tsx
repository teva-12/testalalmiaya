import { useState, type FormEvent } from "react";
import { api } from "../../api/client";
import type { MarketingItem, MarketingPackage } from "../../api/types";
import { Async, Badge, ErrorBox, Field, Modal, PageHead, useAction, useAsync } from "../../ui/Components";
import { fmtMoney } from "../../ui/format";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

export default function Marketing() {
  const l = useAsync(() => api.get<MarketingPackage[]>("/api/admin/marketing/packages"));
  const [edit, setEdit] = useState<MarketingPackage | "new" | null>(null);
  const [item, setItem] = useState<MarketingPackage | null>(null);
  const [editItem, setEditItem] = useState<MarketingItem | null>(null);
  const a = useAction(); const toast = useToast();
  const off = (p: MarketingPackage) => { if (!confirm(tr("Deactivate this package? Existing subscriptions are not affected."))) return; a.run(async () => { await api.del(`/api/admin/marketing/packages/${p.id}`); toast("Package deactivated."); l.reload(); }); };
  return (
    <>
      <PageHead title={tr("Marketing packages")} sub={tr("Packages clients can subscribe to. Prices are locked at purchase.")} actions={<button className="btn gold" onClick={() => setEdit("new")}>{tr("New package")}</button>} />
      <ErrorBox error={a.error} />
      <Async state={l}>{(list) => <div className="grid">{list.map((p) => (
        <div key={p.id} className="card stack"><div className="row between"><h3 style={{ margin: 0 }} className="break">{p.name}</h3><Badge label={p.isActive ? { text: "Active", tone: "ok" } : { text: "Inactive", tone: "" }} /></div>
          <div><strong style={{ fontSize: "1.25rem" }}>{fmtMoney(p.pricePerPlatform > 0 ? p.pricePerPlatform : p.defaultPrice)}</strong> <span className="muted small">{p.pricePerPlatform > 0 ? `${tr("per platform")} · ` : "/ "}{p.durationMonths} {tr("mo")}</span></div>
          <ul style={{ paddingInlineStart: "1.1rem", margin: 0 }}>{p.items.filter((i) => i.isActive).map((i) => <li key={i.id}>{i.defaultQuantity} × {i.name} <button className="btn ghost sm" onClick={() => setEditItem(i)}>{tr("Edit")}</button></li>)}</ul>
          <div className="row"><button className="btn ghost sm" onClick={() => setEdit(p)}>{tr("Edit")}</button><button className="btn ghost sm" onClick={() => setItem(p)}>{tr("Add item")}</button>{p.isActive && <button className="btn ghost sm" onClick={() => off(p)}>{tr("Deactivate")}</button>}</div></div>))}</div>}</Async>
      {edit && <PForm p={edit === "new" ? null : edit} onClose={() => setEdit(null)} onDone={() => { setEdit(null); l.reload(); }} />}
      {editItem && <EditItem i={editItem} onClose={() => setEditItem(null)} onDone={() => { setEditItem(null); l.reload(); }} />}
      {item && <IForm p={item} onClose={() => setItem(null)} onDone={() => { setItem(null); l.reload(); }} />}
    </>
  );
}
function PForm({ p, onClose, onDone }: { p: MarketingPackage | null; onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState({ name: p?.name ?? "", description: p?.description ?? "", durationMonths: String(p?.durationMonths ?? 3), defaultPrice: String(p?.defaultPrice ?? ""), pricePerPlatform: String(p?.pricePerPlatform ?? 0), isActive: p?.isActive ?? true });
  const a = useAction(); const toast = useToast();
  const submit = (e: FormEvent) => { e.preventDefault(); a.run(async () => { const body = { name: f.name.trim(), description: f.description.trim() || null, durationMonths: Number(f.durationMonths), defaultPrice: Number(f.defaultPrice), pricePerPlatform: Number(f.pricePerPlatform) || 0 }; if (p) await api.put(`/api/admin/marketing/packages/${p.id}`, { ...body, isActive: f.isActive }); else await api.post("/api/admin/marketing/packages", body); toast("Saved."); onDone(); }); };
  return (
    <Modal title={p ? tr("Edit package") : tr("New package")} onClose={onClose}><form className="stack" onSubmit={submit}>
      <Field id="pn" label={tr("Name")}><input id="pn" className="input" required maxLength={150} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <Field id="pd" label={tr("Description")}><textarea id="pd" className="input" maxLength={1000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}><Field id="pm" label={tr("Months")}><input id="pm" className="input" type="number" min={1} max={60} required value={f.durationMonths} onChange={(e) => setF({ ...f, durationMonths: e.target.value })} /></Field><Field id="pp" label={tr("Price (EGP)")}><input id="pp" className="input" type="number" min={0} step="0.01" required value={f.defaultPrice} onChange={(e) => setF({ ...f, defaultPrice: e.target.value })} /></Field></div>
      <Field id="ppp" label={tr("Price per social platform (EGP)")} hint={tr("Above 0, clients pick platforms (Facebook, Instagram...) and pay this for each one. Leave 0 for a flat price.")}><input id="ppp" className="input" type="number" min={0} step="0.01" value={f.pricePerPlatform} onChange={(e) => setF({ ...f, pricePerPlatform: e.target.value })} /></Field>
      {p && <label className="check"><input type="checkbox" checked={f.isActive} onChange={(e) => setF({ ...f, isActive: e.target.checked })} /> {tr("Available to clients")}</label>}
      <ErrorBox error={a.error} /><button className="btn gold" disabled={a.busy || !f.name.trim() || f.defaultPrice === ""}>{tr("Save")}</button></form></Modal>
  );
}
function IForm({ p, onClose, onDone }: { p: MarketingPackage; onClose: () => void; onDone: () => void }) {
  const [name, setName] = useState(""); const [qty, setQty] = useState("1"); const a = useAction(); const toast = useToast();
  return (
    <Modal title={tr("Add item to {n}", { n: p.name })} onClose={onClose}><div className="stack">
      <Field id="in" label={tr("Item")}><input id="in" className="input" maxLength={150} value={name} onChange={(e) => setName(e.target.value)} placeholder={tr("e.g. Social posts")} /></Field>
      <Field id="iq" label={tr("Quantity")}><input id="iq" className="input" type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} /></Field>
      <ErrorBox error={a.error} /><button className="btn gold" disabled={a.busy || !name.trim() || !(Number(qty) >= 1)} onClick={() => a.run(async () => { await api.post(`/api/admin/marketing/packages/${p.id}/items`, { marketingPackageId: p.id, name: name.trim(), defaultQuantity: Number(qty) }); toast("Item added."); onDone(); })}>{tr("Add")}</button></div></Modal>
  );
}

function EditItem({ i, onClose, onDone }: { i: MarketingItem; onClose: () => void; onDone: () => void }) {
  const [name, setName] = useState(i.name); const [qty, setQty] = useState(String(i.defaultQuantity)); const a = useAction(); const toast = useToast();
  const save = (active: boolean) => a.run(async () => {
    if (active) await api.put(`/api/admin/marketing/packages/items/${i.id}`, { name: name.trim(), description: i.description, defaultQuantity: Number(qty), isActive: true });
    else await api.del(`/api/admin/marketing/packages/items/${i.id}`);
    toast(active ? "Item updated." : "Item removed."); onDone();
  });
  return (
    <Modal title={tr("Edit item")} onClose={onClose}><div className="stack">
      <Field id="ei" label={tr("Item")}><input id="ei" className="input" maxLength={150} value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field id="eq" label={tr("Quantity")}><input id="eq" className="input" type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} /></Field>
      <ErrorBox error={a.error} />
      <div className="row"><button className="btn gold" disabled={a.busy || !name.trim() || !(Number(qty) >= 1)} onClick={() => save(true)}>{tr("Save")}</button>
        <button className="btn danger" disabled={a.busy} onClick={() => { if (confirm(tr("Remove this item from the package?"))) save(false); }}>{tr("Remove item")}</button></div>
    </div></Modal>
  );
}
