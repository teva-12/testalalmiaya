/** Helpers that keep URL and user-supplied values from becoming a vulnerability. */

/** A route parameter is only ever used as a positive integer id. */
export function intParam(v: string | undefined): number | null {
  if (!v || !/^\d{1,9}$/.test(v)) return null;
  const n = Number(v);
  return n > 0 ? n : null;
}

/** Only same-origin, in-app paths may be used as a post-login destination (blocks open redirects). */
export function safeRedirect(target: string | null | undefined, fallback: string): string {
  if (!target) return fallback;
  if (!target.startsWith("/app") || target.startsWith("//") || target.includes("\\") || /[\u0000-\u001f]/.test(target)) return fallback;
  return target;
}

/** Only http(s) links from user data are clickable (blocks javascript: and data: URLs). */
export function safeHttpUrl(u: string | null | undefined): string | null {
  if (!u) return null;
  try { const x = new URL(u); return x.protocol === "http:" || x.protocol === "https:" ? x.toString() : null; } catch { return null; }
}
