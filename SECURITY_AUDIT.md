# Security audit — Al-Alamia

Scope reviewed: ASP.NET Core API (auth, roles, controllers, file handling, headers, CORS, rate limiting), React frontend, deployment config, CI files, git history for secrets.

Method: manual code review plus `npm audit` and pattern searches. **Not run:** OWASP ZAP, Semgrep, Gitleaks, Trivy (not installed in the review environment), and no `dotnet` build or test run. Those remain to do in CI.

## Findings

| # | Severity | Finding | Status |
|---|----------|---------|--------|
| 1 | Medium | Frontend had no Content-Security-Policy (only the API did), so an injected script would run unrestricted | Fixed: CSP added to `web/public/web.config` and `_headers` (self, Google sign-in, `*.runasp.net` API only) |
| 2 | Low | Frontend IIS config lacked HSTS and COOP | Fixed: HSTS and `Cross-Origin-Opener-Policy: same-origin-allow-popups` (keeps the Google popup working) |
| 3 | Medium | New feature risk: the admin-entered meeting link is shown to clients as a clickable link (a stored `javascript:` or `data:` URL would be dangerous) | Fixed: server accepts only absolute `https` links; the client renders only through `safeHttpUrl`; regression test added |
| 4 | Low | `target="_blank"` links without `rel="noopener noreferrer"` | Fixed |
| 5 | Medium | New feature risk: payment amounts | Fixed by design: admin-only route, range-checked (0 <= paid <= price), refused without a price; regression test added |
| 6 | Info | `AllowedHosts` is `*` in `appsettings.json` | Open: set the real host names in the host's own config (config files are edited only on the host) |
| 7 | Info | Database password and mail details were pasted in chat several times | Open, owner action: rotate the DB password and any SMTP/app passwords |

## Already in place (read, and covered by existing tests)
Role-based authorization, per-owner checks, registration limited to Client/Freelancer, lockout after 5 failed logins, password rules, rate limiting on auth and upload, file extension and content-signature checks with random stored names, API security headers, CORS allow-list, HSTS, exception handler without stack traces, audit log, `safeRedirect` for the `next` parameter, no `dangerouslySetInnerHTML` or `eval` in the frontend.

## Dependencies
`npm audit --omit=dev`: 0 vulnerabilities. NuGet packages were not scanned: run `dotnet list package --vulnerable --include-transitive` in CI.
