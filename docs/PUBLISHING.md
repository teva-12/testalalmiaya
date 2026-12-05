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
