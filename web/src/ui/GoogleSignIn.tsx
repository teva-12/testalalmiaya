import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { homeFor, useAuth } from "../auth/AuthContext";
import { safeRedirect } from "../api/safe";
import { ApiError } from "../api/client";
import type { Role } from "../api/types";
import { tr } from "../i18n";

const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim();

interface GoogleId {
  initialize: (o: { client_id: string; callback: (r: { credential?: string }) => void; ux_mode?: string }) => void;
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
}
declare global { interface Window { google?: { accounts: { id: GoogleId } } } }

let loader: Promise<void> | null = null;
function loadScript(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  loader ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client"; s.async = true; s.defer = true;
    s.onload = () => resolve(); s.onerror = () => { loader = null; reject(new Error("Google sign-in could not be loaded.")); };
    document.head.appendChild(s);
  });
  return loader;
}

/** "Continue with Google". Renders nothing unless the build has VITE_GOOGLE_CLIENT_ID. */
export function GoogleSignIn({ next, role }: { next: string | null; role?: "Client" | "Freelancer" }) {
  const { google } = useAuth();
  const nav = useNavigate();
  const slot = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState("");
  const [pending, setPending] = useState<string | null>(null); // token waiting for an account type
  const [busy, setBusy] = useState(false);
  const roleRef = useRef(role); roleRef.current = role;

  const finish = async (token: string, chosen?: "Client" | "Freelancer") => {
    setBusy(true); setErr("");
    try {
      const u = await google(token, chosen);
      const r: Role = u.roles.includes("Admin") ? "Admin" : u.roles.includes("Freelancer") ? "Freelancer" : "Client";
      nav(safeRedirect(next, homeFor(r)), { replace: true });
    } catch (x) {
      if (x instanceof ApiError && x.status === 409) {
        // First time with this Google account: the register page already knows the type, the login page asks.
        if (chosen || roleRef.current) { setErr("We could not create the account. Please try again."); } else setPending(token);
      } else setErr(x instanceof Error ? x.message : "Google sign-in failed.");
    } finally { setBusy(false); }
  };
  const finishRef = useRef(finish); finishRef.current = finish;

  useEffect(() => {
    if (!CLIENT_ID) return;
    let live = true;
    loadScript().then(() => {
      if (!live || !slot.current || !window.google) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: (r) => { if (r.credential) void finishRef.current(r.credential, roleRef.current); },
      });
      window.google.accounts.id.renderButton(slot.current, { type: "standard", theme: "outline", size: "large", text: "continue_with", shape: "rectangular", width: Math.min(360, slot.current.clientWidth || 360) });
    }).catch((e: Error) => { if (live) setErr(e.message); });
    return () => { live = false; };
  }, []);

  if (!CLIENT_ID) return null;
  return (
    <div className="stack sm">
      <div className="divider"><span>{tr("or")}</span></div>
      {pending ? (
        <div className="stack sm">
          <p className="small center">{tr("You're new here. How will you use Al-Alamia?")}</p>
          <div className="row" style={{ justifyContent: "center" }}>
            <button type="button" className="btn ghost sm" disabled={busy} onClick={() => void finish(pending, "Client")}>{tr("I own a business")}</button>
            <button type="button" className="btn ghost sm" disabled={busy} onClick={() => void finish(pending, "Freelancer")}>{tr("I'm a freelancer")}</button>
          </div>
        </div>
      ) : <div ref={slot} className="google-slot" aria-busy={busy} />}
      {err && <div className="alert" role="alert">{err}</div>}
    </div>
  );
}
