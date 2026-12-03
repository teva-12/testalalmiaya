# Hosting guide (free tier)

Backend + DB: MonsterASP.NET free (.NET 10, SQL Server 1 GB, no card, EU). Frontend: Cloudflare Pages / Netlify / Vercel (free).
Order matters: backend first (you need its URL), then frontend, then CORS.

## 1. Backend (MonsterASP.NET)
1. Create account → create a website (.NET 10) and a **MSSQL** database. Copy the connection string from the panel.
2. Ask support to enable HTTPS (free plan: manual ticket). The frontend is https, so the API **must** be https or browsers block it.
3. Create the schema from your PC (backend folder, with the *panel* connection string):
   `dotnet ef migrations script --idempotent -o schema.sql --project src/alealamia.Infrastructure --startup-project src/alealamia.API`
   then run `schema.sql` on the hosted DB (SSMS remote or the panel's SQL tool).
4. Production settings (panel environment variables or `appsettings.Production.json` on the server — never commit them):
   - `ConnectionStrings__ConnectionString` = panel string
   - `Jwt__Key` = NEW random 64+ hex chars (do not reuse the local one), `Jwt__Issuer`, `Jwt__Audience`, `Jwt__AccessTokenExpirationMinutes`
   - `AdminSettings__Email/Password/FirstName/LastName` = NEW strong admin password
   - `Cors__AllowedOrigins__0` = the frontend URL (exact, https, no trailing slash)
5. `dotnet publish src/alealamia.API -c Release -o publish` → upload `publish/` (FTP / Web Deploy in the panel). Open `https://<site>.runasp.net/swagger` (or any GET) to confirm it is up.

## 2. Frontend (Cloudflare Pages / Netlify / Vercel)
1. In `web/`, create `.env.production`: `VITE_API_URL=https://<site>.runasp.net` (the build fails on non-https).
2. `npm run build` → upload the `dist/` folder (Netlify drag-and-drop, or connect the repo: build `npm run build`, output `dist`).
   `_redirects` (Netlify/Cloudflare) and `vercel.json` already make deep links like `/app/admin` work; `_headers` adds the security headers.
3. Copy the final frontend URL into the backend `Cors__AllowedOrigins__0` and restart the site.

## 3. Check
- Open the site → login with the new admin → open a list screen (no CORS error in F12).
- Register a Client → create a project → see it as Admin.
- Never reuse local secrets (JWT key, admin password) on the host.

## Fast path (no waiting for HTTPS): frontend as a 2nd MonsterASP website
Both sites on *.runasp.net over http work together (no mixed content). Use this for a demo while the HTTPS ticket is pending.
1. New website #2 (any runtime) → note its URL.
2. `.env.production`: `VITE_API_URL=http://<api-site>.runasp.net`, then build with `set ALLOW_INSECURE_API=1&& npm run build` (Windows CMD).
3. Upload the **contents** of `dist/` (includes `web.config` for routing) to website #2.
4. Backend `Cors__AllowedOrigins__0=http://<front-site>.runasp.net`.
5. When HTTPS is enabled on both: rebuild with the https URL (no ALLOW_INSECURE_API) and update CORS.
