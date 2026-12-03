# Al-Alamia Web (العالمية) — React frontend

Uses the official brand assets in `public/brand`. Standalone React + TypeScript + Vite frontend for the Al-Alamia API. Lives in its **own repo/folder**, not in the backend repo.

## Run (3 steps)
1. **Backend** (http://localhost:5116). In the API's `appsettings.Development.json` add:
   ```json
   "Cors": { "AllowedOrigins": [ "http://localhost:5173" ] }
   ```
2. `npm install` then copy `.env.example` to `.env` (`VITE_API_URL=http://localhost:5116`).
3. `npm run dev` → http://localhost:5173

No backend handy? `npm run mock` starts an in-memory fake API on :5116.
Demo logins: `admin@alalamia.com`, `client@demo.com`, `freelancer@demo.com` — password `Demo@12345`.

## Screens
Public: landing, login, register. Client: projects, new project, project details, marketing packages, meetings. Freelancer: overview, offers, tasks, task view (submit work), earnings, profile. Admin: overview, projects, tasks, reviews, meetings, freelancers, users, services, marketing. Shared: support tickets, notifications, account.

## Security notes
- Access token in memory only; refresh token in sessionStorage; 401 → single refresh → retry.
- Downloads via fetch+blob with the token in a header (never in a URL).
- Route params validated as ints; redirects restricted to `/app/...`; external links validated (http/https only).
- No `dangerouslySetInnerHTML`/`eval`; strict CSP injected at build time; `public/_headers` sets nosniff, frame deny, no-referrer, HSTS.
- Fonts (Inter, IBM Plex Sans Arabic) are self-hosted: CSP allows `'self'` only, no third-party requests.
- 5xx error details are never shown; a network blip does not sign the user out; 30 min idle → auto sign-out.
- Upload pre-check (size + extension allowlist); error boundary; build fails if `VITE_API_URL` is not https (or localhost).
- `npm audit`: 0 vulnerabilities (react-router 7, vite 6).
- Known trade-off: the refresh token sits in sessionStorage (survives reload, readable by XSS). The CSP is the mitigation; the stronger option is an httpOnly cookie, which needs a backend change.
- Real protection is still server-side (roles/ownership checks in the API).

## Build / host
`npm run build` → `dist/`. Set `VITE_API_URL` to the hosted API and add the frontend origin to `Cors:AllowedOrigins`.
Swapping in another frontend later: the API contract is the only coupling (`src/api/`).
