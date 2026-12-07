# Publishing

Production lives on MonsterASP.NET: the API site, the web site and the database.

## API (from Visual Studio)

1. Control Panel, the API site, Deploy: copy the **Visual Studio access** values (publish URL, site ID, user, password) and keep them out of git.
2. Visual Studio: right-click the API project, Publish, New profile, Web Deploy. Paste the values. Configuration `Release`.
3. Before the first publish: make sure `appsettings.Production.json` on the host holds the real connection string, JWT key, admin seed and allowed origins. Publishing must not overwrite it: keep the file out of the project output, or mark it **Do not copy**.
4. Publish. Open `/swagger` and one authenticated endpoint to confirm.

## Web

From the `web` folder, with Web Deploy V3 installed:

```powershell
$env:WD_PASSWORD = "<Web Deploy password>"
.\publish.ps1 -ApiUrl "https://<api-site>.runasp.net" -SiteId "siteXXXXX" -DeployUrl "<publishing URL>" -WhatIf
```

Read the change list, then run it again without `-WhatIf`. The script type-checks, builds with the API address baked in, and syncs `dist` to the site. It does not delete files that exist only on the server.

## After every publish

Sign in as each of the three roles, refresh the page (the session must survive), and run the smoke path in `docs/QA-CHECKLIST.md`.

## Publishing the web from GitHub

The `web-deploy` workflow runs Web Deploy from GitHub, so nobody needs the password on their machine.

One time, in the repository: Settings, Secrets and variables, Actions, New repository secret. Create four:

| Secret | Value |
|---|---|
| `API_URL` | the API address, https, no trailing slash |
| `WD_SITE` | the web site's ID (`siteXXXXX`) from the Visual Studio access card |
| `WD_URL` | the Web Deploy publishing URL from the same card (port 8172) |
| `WD_PASSWORD` | the Web Deploy password from the same card |

Then Settings, Environments, New environment `production`, and add Required reviewers (Person 1). Every run waits for that approval.

To publish: Actions, web-deploy, Run workflow. Leave **dry run** ticked the first time and read the change list in the log. Run it again with dry run unticked to publish.

## Host settings added for password reset (set on the host only)

Add these sections to `appsettings.Production.json` on the host. Nothing here goes into the repository.

```json
"App": { "FrontendUrl": "https://alalamia-app.runasp.net" },
"Email": {
  "Host": "<smtp host>",
  "Port": 587,
  "EnableSsl": true,
  "UserName": "<smtp user>",
  "Password": "<smtp password>",
  "FromAddress": "<sender address>",
  "FromName": "Al-Alamia"
}
```

- `App:FrontendUrl` is the public address of the web app; reset links point there. When it is empty, the first `Cors:AllowedOrigins` entry is used.
- `Email` stays off until `Host` and `FromAddress` are set. Without it the API keeps working, reset e-mails are not sent, and each attempt is recorded in the `EmailNotificationLogs` table with the reason.
- Use the SMTP details of the host's "SMTP relay" page, and a sender address on a domain you control.
- The API stores its data-protection keys in `App_Data/keys` next to the application, so reset links survive a restart. Keep "Remove additional files at destination" **off** when publishing so the folder is not deleted.
- A reset link is valid for one hour and can be used once.

## Solutions catalogue (new table)

1. Apply the migration `AddSolutions` to the database (Visual Studio: Package Manager Console, `Update-Database`, or generate a script with `Script-Migration` and run it on the host's database tool).
2. Publish the API, then the web app (in this order: the web app reads `/api/solutions`).
3. Add the five starter solutions once: `web\seed-solutions.ps1 -Api https://<api-site> -Email <admin email> -Password <admin password>`. It can be run again safely.
4. Admins edit, hide and reorder solutions from **Solutions** in the admin menu.


## Sign in with Google (optional)

1. Google Cloud Console → APIs & Services → Credentials → Create credentials → OAuth client ID → **Web application**.
2. Under *Authorized JavaScript origins* add the frontend origin (for example `https://alalamia-app.runasp.net`) and, for local work, `http://localhost:5173`. No redirect URI is needed.
3. API host: add `"Google": { "ClientId": "<the client id>" }` to `appsettings.Production.json` (the client id is public, not a secret).
4. GitHub → Settings → Secrets and variables → Actions → **Variables** → add `GOOGLE_CLIENT_ID` with the same value, then run the `web-deploy` workflow again so the button is built in.

Without these the button is simply not shown and password sign-in keeps working. Accounts are matched by verified e-mail; a first-time Google user picks Client or Freelancer.

## Audit log

Every successful change made by a signed-in person (create, edit, status change, delete) is recorded with who, what, when and from which address, and shown to the admin under **Activity**. Request bodies are never stored. Entries older than 180 days are removed automatically.

Publishing order: apply the `AddAuditLogs` migration to the database first, then publish the API. Without the table, changes still succeed (writing the log is best effort) but nothing is recorded.
