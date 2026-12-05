# Builds the web app and publishes it to the MonsterASP site with Web Deploy.
# Usage (PowerShell, from the web folder):
#   $env:WD_PASSWORD = "<Web Deploy password from the Control Panel>"
#   .\publish.ps1 -ApiUrl "https://<api-site>.runasp.net" -SiteId "siteXXXXX" -DeployUrl "<publishing URL, port 8172>"
# Nothing secret is stored in this file or in git. Run once with -WhatIf first to see the change list.
param(
  [Parameter(Mandatory)][string]$ApiUrl,
  [Parameter(Mandatory)][string]$SiteId,
  [Parameter(Mandatory)][string]$DeployUrl,
  [switch]$WhatIf
)
$ErrorActionPreference = "Stop"
if (-not $env:WD_PASSWORD) { throw "Set `$env:WD_PASSWORD first." }
if ($ApiUrl -notmatch '^https://') { throw "ApiUrl must be https." }
$msdeploy = "C:\Program Files (x86)\IIS\Microsoft Web Deploy V3\msdeploy.exe"
if (-not (Test-Path $msdeploy)) { throw "Install Web Deploy V3 first." }
$env:VITE_API_URL = $ApiUrl.TrimEnd('/')
npm ci
npm run typecheck
npm run build
$args = @(
  "-verb:sync",
  "-source:contentPath=`"$PWD\dist`"",
  "-dest:contentPath=`"$SiteId`",computerName=`"$DeployUrl`",userName=`"$SiteId`",password=`"$env:WD_PASSWORD`",authtype=`"Basic`",includeAcls=`"False`"",
  "-allowUntrusted", "-disableLink:AppPoolExtension", "-disableLink:ContentExtension", "-disableLink:CertificateExtension",
  "-enableRule:DoNotDeleteRule"
)
if ($WhatIf) { $args += "-whatif" }
& $msdeploy @args
