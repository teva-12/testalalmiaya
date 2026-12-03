import type { AuthResponse, AuthResult } from "./types";

export const API_URL: string = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") || "http://localhost:5116";

const REFRESH_KEY = "alealamia.rt";

/** Access token lives in memory only: it never touches localStorage, so an injected script cannot read it from storage. */
let accessToken: string | null = null;
let onSessionExpired: (() => void) | null = null;
let refreshing: Promise<boolean | "offline"> | null = null;

export const session = {
  setAccess(t: string | null) { accessToken = t; },
  getRefresh(): string | null { try { return sessionStorage.getItem(REFRESH_KEY); } catch { return null; } },
  setRefresh(t: string | null) {
    try { t ? sessionStorage.setItem(REFRESH_KEY, t) : sessionStorage.removeItem(REFRESH_KEY); } catch { /* storage blocked */ }
  },
  onExpired(fn: () => void) { onSessionExpired = fn; },
};

export class ApiError extends Error {
  constructor(public status: number, message: string, public details: string[] = []) { super(message); }
}

function extractMessage(body: unknown, status: number): { message: string; details: string[] } {
  const fallback: Record<number, string> = {
    400: "Please check the information you entered.",
    401: "Your session has ended. Please sign in again.",
    403: "You do not have permission to do that.",
    404: "We could not find what you were looking for.",
    409: "That action conflicts with the current state. Refresh and try again.",
    429: "Too many attempts. Please wait a moment and try again.",
  };
  const generic = fallback[status] ?? (status >= 500 ? "Something went wrong on our side. Please try again." : "Request failed.");
  if (body && typeof body === "object") {
    const b = body as Record<string, unknown>;
    const detail = (b.detail ?? b.Detail) as string | undefined;
    const title = (b.title ?? b.Title) as string | undefined;
    const errors = b.errors;
    const list: string[] = [];
    if (Array.isArray(errors)) list.push(...errors.filter((e): e is string => typeof e === "string"));
    else if (errors && typeof errors === "object")
      for (const v of Object.values(errors as Record<string, unknown>)) if (Array.isArray(v)) list.push(...v.filter((e): e is string => typeof e === "string"));
    const msg = status < 500 && typeof detail === "string" && detail ? detail : list[0] ?? (typeof title === "string" && status < 500 ? title : generic);
    return { message: msg, details: list };
  }
  return { message: generic, details: [] };
}

async function rawFetch(path: string, init: RequestInit, auth: boolean): Promise<Response> {
  const headers = new Headers(init.headers);
  if (auth && accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  return fetch(`${API_URL}${path}`, { ...init, headers, credentials: "omit", referrerPolicy: "no-referrer" });
}

/** true = refreshed, false = the server rejected the refresh token, "offline" = could not reach the server (keep the session). */
async function tryRefresh(): Promise<boolean | "offline"> {
  const rt = session.getRefresh();
  if (!rt) return false;
  if (!refreshing) {
    refreshing = (async () => {
      try {
        const res = await rawFetch("/api/Auth/refresh", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken: rt }) }, false);
        if (res.status >= 500) return "offline";
        if (!res.ok) return false;
        const body = (await res.json()) as AuthResult;
        if (!body.succeeded || !body.data) return false;
        saveTokens(body.data);
        return true;
      } catch { return "offline"; } finally { refreshing = null; }
    })();
  }
  return refreshing;
}

export function saveTokens(d: AuthResponse) { accessToken = d.token; session.setRefresh(d.refreshToken); }

async function request<T>(method: string, path: string, body?: unknown, opts: { auth?: boolean; form?: FormData } = {}): Promise<T> {
  const auth = opts.auth !== false;
  const init: RequestInit = { method };
  if (opts.form) init.body = opts.form;
  else if (body !== undefined) { init.headers = { "Content-Type": "application/json" }; init.body = JSON.stringify(body); }

  let res: Response;
  try { res = await rawFetch(path, init, auth); }
  catch { throw new ApiError(0, "We could not reach the server. Check your connection and try again."); }

  if (res.status === 401 && auth) {
    const r = await tryRefresh();
    if (r === true) res = await rawFetch(path, init, auth);
    if (r === false || (r === true && res.status === 401)) onSessionExpired?.();
  }

  if (res.status === 204) return undefined as T;
  let data: unknown = null;
  const text = await res.text();
  if (text) { try { data = JSON.parse(text); } catch { data = null; } }
  if (!res.ok) { const { message, details } = extractMessage(data, res.status); throw new ApiError(res.status, message, details); }
  return data as T;
}

export const api = {
  get: <T,>(path: string, query?: Record<string, string | number | boolean | undefined | null>) => request<T>("GET", path + qs(query)),
  post: <T,>(path: string, body?: unknown) => request<T>("POST", path, body ?? {}),
  put: <T,>(path: string, body?: unknown) => request<T>("PUT", path, body ?? {}),
  patch: <T,>(path: string, body?: unknown) => request<T>("PATCH", path, body ?? {}),
  del: <T,>(path: string) => request<T>("DELETE", path),
  upload: <T,>(path: string, file: File) => { checkUpload(file); const f = new FormData(); f.append("file", file); return request<T>("POST", path, undefined, { form: f }); },
  public: <T,>(method: string, path: string, body: unknown) => request<T>(method, path, body, { auth: false }),
  /** Authenticated download: the token goes in a header, never in the URL. */
  async download(path: string, fallbackName: string) {
    let res = await rawFetch(path, { method: "GET" }, true);
    if (res.status === 401 && (await tryRefresh()) === true) res = await rawFetch(path, { method: "GET" }, true);
    if (!res.ok) throw new ApiError(res.status, extractMessage(null, res.status).message);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = safeFileName(fallbackName); a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  },
};

function qs(q?: Record<string, string | number | boolean | undefined | null>) {
  if (!q) return "";
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== null && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
}

export function safeFileName(n: string) { return n.replace(/[^\w.\- ]+/g, "_").slice(0, 120) || "download"; }

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXT = /\.(png|jpe?g|webp|gif|pdf|docx?|xlsx?|pptx?|txt|csv|zip|rar|mp4|mov|svg|fig|psd|ai)$/i;
/** Client-side pre-check (the server still validates): size and extension allowlist. */
export function checkUpload(file: File) {
  if (file.size === 0) throw new ApiError(0, "That file is empty.");
  if (file.size > MAX_UPLOAD_BYTES) throw new ApiError(0, "Files must be 10 MB or smaller.");
  if (!ALLOWED_EXT.test(file.name)) throw new ApiError(0, "That file type is not allowed.");
}
