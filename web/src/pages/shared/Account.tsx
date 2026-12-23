import { useState, type FormEvent } from "react";
import { api } from "../../api/client";
import type { AccountMe } from "../../api/types";
import { useAuth } from "../../auth/AuthContext";
import { Async, ErrorBox, Field, PageHead, useAction, useAsync } from "../../ui/Components";
import { useToast } from "../../ui/toast";
import { tr } from "../../i18n";

export default function Account() {
  const me = useAsync(() => api.get<AccountMe>("/api/account/me"));
  return (<><PageHead title={tr("Account")} sub={tr("Your details and password.")} /><Async state={me}>{(m) => <Forms m={m} />}</Async></>);
}
function Forms({ m }: { m: AccountMe }) {
  const [f, setF] = useState({ firstName: m.firstName, lastName: m.lastName, phoneNumber: m.phoneNumber ?? "" });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const a = useAction(); const b = useAction(); const toast = useToast();
  const save = (e: FormEvent) => { e.preventDefault(); a.run(async () => { await api.put("/api/account/me", { ...f, phoneNumber: f.phoneNumber.trim() || null }); toast("Details updated."); }); };
  const change = (e: FormEvent) => { e.preventDefault(); b.run(async () => { await api.post("/api/account/change-password", pw); setPw({ currentPassword: "", newPassword: "" }); toast("Password changed."); }); };
  const { logout } = useAuth();
  const [dp, setDp] = useState(""); const d = useAction();
  const deactivate = (e: FormEvent) => { e.preventDefault(); if (!confirm(tr("Deactivate your account? You will be signed out and will not be able to sign in."))) return; d.run(async () => { await api.post("/api/account/deactivate", { currentPassword: dp }); await logout(); }); };
  return (
    <div className="grid two">
      <form className="card stack" onSubmit={save}><h3>{tr("Your details")}</h3><p className="muted small break">{m.email}</p>
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}><Field id="a1" label={tr("First name")}><input id="a1" className="input" required maxLength={50} value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} /></Field><Field id="a2" label={tr("Last name")}><input id="a2" className="input" required maxLength={50} value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} /></Field></div>
        <Field id="a3" label={tr("Phone (optional)")}><input id="a3" className="input" type="tel" maxLength={30} value={f.phoneNumber} onChange={(e) => setF({ ...f, phoneNumber: e.target.value })} /></Field>
        <ErrorBox error={a.error} /><button className="btn gold" disabled={a.busy}>{tr("Save")}</button></form>
      <form className="card stack" onSubmit={change}><h3>{tr("Change password")}</h3>
        <Field id="p1" label={tr("Current password")}><input id="p1" className="input" type="password" autoComplete="current-password" required maxLength={128} value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
        <Field id="p2" label={tr("New password")}><input id="p2" className="input" type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
        <ErrorBox error={b.error} /><button className="btn" disabled={b.busy || !pw.currentPassword || !pw.newPassword}>{tr("Change password")}</button></form>
      <form className="card stack" onSubmit={deactivate}><h3>{tr("Deactivate account")}</h3><p className="muted small">{tr("This signs you out and stops you from signing in. Contact support to come back.")}</p>
        <Field id="d1" label={tr("Current password")}><input id="d1" className="input" type="password" autoComplete="current-password" required maxLength={128} value={dp} onChange={(e) => setDp(e.target.value)} /></Field>
        <ErrorBox error={d.error} /><button className="btn danger" disabled={d.busy || !dp}>{tr("Deactivate account")}</button></form>
    </div>
  );
}
