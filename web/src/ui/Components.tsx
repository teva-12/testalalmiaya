import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ApiError } from "../api/client";
import type { Label } from "./format";
import { tr } from "../i18n";

export function Badge({ label }: { label: Label }) { return <span className={`badge ${label.tone}`}>{tr(label.text)}</span>; }
export function Spinner() { return <div className="spinner" role="status" aria-label={tr("Loading")} />; }
/** Grey placeholder lines while a page loads, so the layout does not jump. */
export function Skeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="skeleton-wrap" role="status" aria-busy="true" aria-label={tr("Loading")}>
      <div className="skeleton sk-title" />
      {Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton sk-row" style={{ width: `${92 - (i % 3) * 14}%` }} />)}
    </div>
  );
}
export function Empty({ title, children, icon }: { title: string; children?: ReactNode; icon?: ReactNode }) {
  return <div className="empty"><div className="arch">{icon}</div><h3>{tr(title)}</h3>{children}</div>;
}
export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return <div className="page-head"><div><h1>{tr(title)}</h1>{sub && <p>{tr(sub)}</p>}</div>{actions && <div className="row">{actions}</div>}</div>;
}
export function ErrorBox({ error }: { error: unknown }) {
  if (!error) return null;
  return <div className="alert" role="alert">{error instanceof ApiError ? tr(error.message) : tr("Something went wrong. Please try again.")}</div>;
}
export function Field({ label, hint, children, id }: { label: string; hint?: string; children: ReactNode; id: string }) {
  return <div className="field"><label htmlFor={id}>{tr(label)}</label>{children}{hint && <span className="hint">{tr(hint)}</span>}</div>;
}
export function Stat({ label, value, icon }: { label: string; value: ReactNode; icon?: ReactNode }) {
  return <div className="card stat">{icon && <div className="ic">{icon}</div>}<div className="v">{value}</div><div className="k">{tr(label)}</div></div>;
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); prev?.focus(); };
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={tr(title)} tabIndex={-1} ref={ref}>
        <div className="row between" style={{ marginBottom: ".75rem" }}><h2 style={{ margin: 0 }}>{tr(title)}</h2><button className="btn ghost sm" onClick={onClose} aria-label={tr("Close")}>✕</button></div>
        {children}
      </div>
    </div>
  );
}

/** Loads data on mount and whenever deps change; exposes reload. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const seq = useRef(0);
  const load = useCallback(() => {
    const n = ++seq.current;
    setLoading(true);
    fn().then((d) => { if (n === seq.current) { setData(d); setError(null); } })
      .catch((e) => { if (n === seq.current) setError(e); })
      .finally(() => { if (n === seq.current) setLoading(false); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { load(); }, [load]);
  return { data, error, loading, reload: load, setData };
}

export function Async<T>({ state, children, empty }: { state: { data: T | null; error: unknown; loading: boolean }; children: (d: T) => ReactNode; empty?: (d: T) => boolean }) {
  if (state.loading && state.data == null) return <Skeleton />;
  if (state.error && state.data == null) return <ErrorBox error={state.error} />;
  void empty;
  // A loaded `null` is a valid answer (e.g. "no profile yet"); callers that can get it handle it.
  return <>{children(state.data as T)}</>;
}

/** Runs an action with busy/error state so buttons can disable themselves. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const run = useCallback(async <R,>(fn: () => Promise<R>): Promise<R | undefined> => {
    setBusy(true); setError(null);
    try { return await fn(); } catch (e) { setError(e); return undefined; } finally { setBusy(false); }
  }, []);
  return { busy, error, run, clear: () => setError(null) };
}

export function CheckGroup({ options, value, onChange }: { options: { id: number; name: string }[]; value: number[]; onChange: (v: number[]) => void }) {
  return (
    <div className="checks">
      {options.map((o) => (
        <label className="check" key={o.id}>
          <input type="checkbox" checked={value.includes(o.id)} onChange={(e) => onChange(e.target.checked ? [...value, o.id] : value.filter((x) => x !== o.id))} />
          <span>{o.name}</span>
        </label>
      ))}
    </div>
  );
}
