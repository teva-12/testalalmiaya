import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { homeFor, useAuth } from "../../auth/AuthContext";
import { safeRedirect } from "../../api/safe";
import { Field } from "../../ui/Components";
import { Logo, Gate } from "../../ui/Logo";
import { ApiError } from "../../api/client";

function Frame({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="public">
      <div className="topline"><Logo sub="Your online presence, world-class" /><Link className="btn ghost sm" to="/">Home</Link></div>
      <div className="split">
        <section className="split-hero" aria-label="About Al-Alamia">
          <span className="pillbadge">Al-Alamia Platform</span>
          <h1>Go global. We take you there.</h1>
          <p>We take your store, restaurant or café online and, at the same time, open real opportunities for talented freelancers.</p>
          <div className="split-stats"><div><b>6</b><span>months of full management</span></div><div><b>24/7</b><span>project tracking</span></div><div><b>1</b><span>team for everything</span></div></div>
          <div className="ghost-mark"><Gate /></div>
        </section>
        <section className="split-form"><div className="card auth-card stack"><div><h1 style={{ fontSize: "1.9rem" }}>{title}</h1><p className="muted">{sub}</p></div>{children}</div></section>
      </div>
    </div>
  );
}
const msg = (e: unknown) => (e instanceof ApiError ? e.message : e instanceof Error ? e.message : "Something went wrong.");

export function Login() {
  const { login, user, role, ready } = useAuth();
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  if (ready && user) return <Navigate to={safeRedirect(sp.get("next"), homeFor(role))} replace />;
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setErr("");
    try { const u = await login(email.trim(), password); const r = u.roles.includes("Admin") ? "Admin" : u.roles.includes("Freelancer") ? "Freelancer" : "Client"; nav(safeRedirect(sp.get("next"), homeFor(r)), { replace: true }); }
    catch (x) { setErr(msg(x)); } finally { setBusy(false); }
  };
  return (
    <Frame title="Sign in" sub="Use your email to start your road to global">
      <form className="stack" onSubmit={submit} noValidate>
        <Field id="email" label="Email"><input id="email" className="input" type="email" autoComplete="username" required maxLength={256} value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field id="password" label="Password"><input id="password" className="input" type="password" autoComplete="current-password" required maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
        {err && <div className="alert" role="alert">{err}</div>}
        <button className="btn gold" disabled={busy || !email || !password}>{busy ? "Signing in…" : "Sign in"}</button>
        <p className="muted small center">New here? <Link to="/register">Create an account</Link></p>
      </form>
    </Frame>
  );
}

export function Register() {
  const { register, user, role, ready } = useAuth();
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const [f, setF] = useState({ firstName: "", lastName: "", email: "", password: "" });
  const [kind, setKind] = useState<"Client" | "Freelancer">(sp.get("role") === "Freelancer" ? "Freelancer" : "Client");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  if (ready && user) return <Navigate to={homeFor(role)} replace />;
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setErr("");
    try { const u = await register({ ...f, email: f.email.trim(), role: kind }); nav(homeFor(u.roles.includes("Freelancer") ? "Freelancer" : "Client"), { replace: true }); }
    catch (x) { setErr(msg(x)); } finally { setBusy(false); }
  };
  return (
    <Frame title="Create your account" sub="It takes a minute.">
      <form className="stack" onSubmit={submit} noValidate>
        <div className="tabs" role="group" aria-label="Account type">
          {(["Client", "Freelancer"] as const).map((k) => <button type="button" key={k} className="tab" aria-pressed={kind === k} onClick={() => setKind(k)}>{k === "Client" ? "I own a business" : "I'm a freelancer"}</button>)}
        </div>
        <div className="grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <Field id="fn" label="First name"><input id="fn" className="input" required maxLength={50} autoComplete="given-name" value={f.firstName} onChange={set("firstName")} /></Field>
          <Field id="ln" label="Last name"><input id="ln" className="input" required maxLength={50} autoComplete="family-name" value={f.lastName} onChange={set("lastName")} /></Field>
        </div>
        <Field id="em" label="Email"><input id="em" className="input" type="email" required maxLength={256} autoComplete="email" value={f.email} onChange={set("email")} /></Field>
        <Field id="pw" label="Password" hint="At least 8 characters with upper and lower case letters, a number and a symbol."><input id="pw" className="input" type="password" required minLength={8} maxLength={128} autoComplete="new-password" value={f.password} onChange={set("password")} /></Field>
        {err && <div className="alert" role="alert">{err}</div>}
        <button className="btn gold" disabled={busy || !f.firstName || !f.lastName || !f.email || !f.password}>{busy ? "Creating…" : "Create account"}</button>
        <p className="muted small center">Already registered? <Link to="/login">Sign in</Link></p>
      </form>
    </Frame>
  );
}
