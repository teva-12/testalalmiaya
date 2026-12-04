# Seeds demo catalog data (tracks, skills, services, marketing packages) via the live API.
# Usage:  .\seed-demo.ps1 -Api "https://YOUR-API-SITE" -Email "admin@..." -Password "..."
param([Parameter(Mandatory)][string]$Api,[Parameter(Mandatory)][string]$Email,[Parameter(Mandatory)][string]$Password)
$ErrorActionPreference = "Stop"
$Api = $Api.TrimEnd('/')
$r = Invoke-RestMethod "$Api/api/Auth/login" -Method Post -ContentType "application/json" -Body (@{email=$Email;password=$Password}|ConvertTo-Json)
$h = @{Authorization="Bearer $($r.data.token)"}
function Post($p,$b){ Invoke-RestMethod "$Api$p" -Method Post -Headers $h -ContentType "application/json" -Body ($b|ConvertTo-Json -Depth 5) }
function Get($p){ Invoke-RestMethod "$Api$p" -Headers $h }
$tracks = @{
 "Video Editing" = @("Reels editing","Motion graphics","Color grading");
 "Graphic Design" = @("Social media posts","Logo and branding","Packaging");
 "Content Writing" = @("Arabic copywriting","Captions and hashtags","Scripts");
 "Paid Ads" = @("Meta Ads","TikTok Ads","Google Ads")
}
foreach($t in $tracks.Keys){ Post "/api/Track" @{name=$t;description=$null} | Out-Null }
$allT = Get "/api/Track/admin"
foreach($t in $tracks.Keys){
  $tid = ($allT | Where-Object name -eq $t | Select-Object -First 1).id
  foreach($s in $tracks[$t]){ Post "/api/Skill" @{name=$s;description=$null} | Out-Null }
  $allS = Get "/api/Skill/admin"
  foreach($s in $tracks[$t]){ $sid = ($allS | Where-Object name -eq $s | Select-Object -First 1).id; Post "/api/Skill/track/$tid/$sid" @{} | Out-Null }
}
$services = @(
 @{name="Short video (Reel)";description="One edited vertical video up to 60 seconds, ready to post."},
 @{name="Social media post design";description="One on-brand post design in the sizes you need."},
 @{name="Page management";description="Posting schedule, captions and replies for your pages."},
 @{name="Paid ad campaign";description="Setup and monthly optimization of a paid campaign."}
)
foreach($s in $services){ Post "/api/admin/services" $s | Out-Null }
$pk = @(
 @{n="Basic";p=1500;i=@("4 designs","2 reels")},
 @{n="Standard";p=3500;i=@("8 designs","4 reels","Page management")},
 @{n="Premium";p=7000;i=@("12 designs","8 reels","Page management","Paid ads setup")}
)
foreach($x in $pk){
  Post "/api/admin/marketing/packages" @{name=$x.n;description="Monthly package: $($x.n)";durationMonths=1;defaultPrice=$x.p} | Out-Null
}
$pkgs = Get "/api/admin/marketing/packages"
foreach($x in $pk){ $id = ($pkgs | ForEach-Object { if($_.items){$_} else {$_} } | Where-Object name -eq $x.n | Select-Object -First 1).id
  foreach($it in $x.i){ Post "/api/admin/marketing/packages/$id/items" @{marketingPackageId=$id;name=$it;description=$null;defaultQuantity=1} | Out-Null } }
Write-Host "Done. Tracks, skills, services and packages are seeded."
