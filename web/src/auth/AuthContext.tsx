import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, ApiError, saveTokens, session } from "../api/client";
import type { AuthResponse, AuthResult, Role, UserDto } from "../api/types";

interface AuthState {
  user: UserDto | null;
  role: Role | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<UserDto>;
  register: (p: { firstName: string; lastName: string; email: string; password: string; role: "Client" | "Freelancer" }) => Promise<UserDto>;
  google: (idToken: string, role?: "Client" | "Freelancer") => Promise<UserDto>;
  logout: () => Promise<void>;
}
const Ctx = createContext<AuthState | null>(null);
export const useAuth = () => { const c = useContext(Ctx); if (!c) throw new Error("AuthProvider missing"); return c; };

export const homeFor = (r: Role | null) => (r === "Admin" ? "/app/admin" : r === "Freelancer" ? "/app/freelancer" : r === "Client" ? "/app/client" : "/login");
const pickRole = (u: UserDto | null): Role | null => (u?.roles.includes("Admin") ? "Admin" : u?.roles.includes("Freelancer") ? "Freelancer" : u?.roles.includes("Client") ? "Client" : null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null);
  const [ready, setReady] = useState(false);

  const apply = (r: AuthResult): UserDto => {
    if (!r.succeeded || !r.data) throw new Error(r.errors?.[0] ?? "Authentication failed.");
    saveTokens(r.data as AuthResponse);
    setUser(r.data.user);
    return r.data.user;
  };

  useEffect(() => {
    session.onExpired(() => { session.setAccess(null); session.setRefresh(null); setUser(null); });
    const rt = session.getRefresh();
    if (!rt) { setReady(true); return; }
    const attempt = async (n: number): Promise<void> => {
      try {
        const r = await api.public<AuthResult>("POST", "/api/Auth/refresh", { refreshToken: rt });
        if (r.succeeded && r.data) { saveTokens(r.data); setUser(r.data.user); } else session.setRefresh(null);
      } catch (e) {
        // Only a definite rejection of the token ends the session. A cold-starting host, a timeout or a
        // network drop must not log the user out on refresh: retry a few times with a short back-off.
        if (e instanceof ApiError && (e.status === 400 || e.status === 401 || e.status === 403)) { session.setRefresh(null); return; }
        if (n < 3) { await new Promise((res) => setTimeout(res, 1500 * n)); return attempt(n + 1); }
      }
    };
    attempt(1).finally(() => setReady(true));
  }, []);

  // Auto sign-out after 30 minutes without activity (shared computers, forgotten tabs).
  useEffect(() => {
    if (!user) return;
    const IDLE_MS = 30 * 60 * 1000;
    let t = window.setTimeout(out, IDLE_MS);
    function out() { session.setAccess(null); session.setRefresh(null); setUser(null); }
    const bump = () => { window.clearTimeout(t); t = window.setTimeout(out, IDLE_MS); };
    const ev = ["pointerdown", "keydown", "scroll", "visibilitychange"] as const;
    ev.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    return () => { window.clearTimeout(t); ev.forEach((e) => window.removeEventListener(e, bump)); };
  }, [user]);

  const login = useCallback(async (email: string, password: string) => apply(await api.public<AuthResult>("POST", "/api/Auth/login", { email, password })), []);
  const register = useCallback(async (p: { firstName: string; lastName: string; email: string; password: string; role: string }) => {
    await api.public<AuthResult>("POST", "/api/Auth/register", p);
    return apply(await api.public<AuthResult>("POST", "/api/Auth/login", { email: p.email, password: p.password }));
  }, []);
  const google = useCallback(async (idToken: string, role?: "Client" | "Freelancer") =>
    apply(await api.public<AuthResult>("POST", "/api/Auth/google", { idToken, role })), []);
  const logout = useCallback(async () => {
    const rt = session.getRefresh();
    try { if (rt) await api.post("/api/Auth/logout", { refreshToken: rt }); } catch { /* the session is cleared locally either way */ }
    session.setAccess(null); session.setRefresh(null); setUser(null);
  }, []);

  const value = useMemo(() => ({ user, role: pickRole(user), ready, login, register, google, logout }), [user, ready, login, register, google, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
