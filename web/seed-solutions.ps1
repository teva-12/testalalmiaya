# Adds the five solutions (and the service each one orders) through the live API. Safe to run again: existing ones are skipped.
# Usage:  .\seed-solutions.ps1 -Api "https://YOUR-API-SITE" -Email "admin@..." -Password "..."
param([Parameter(Mandatory)][string]$Api,[Parameter(Mandatory)][string]$Email,[Parameter(Mandatory)][string]$Password)
$ErrorActionPreference = "Stop"
$Api = $Api.TrimEnd('/')
$r = Invoke-RestMethod "$Api/api/Auth/login" -Method Post -ContentType "application/json" -Body (@{email=$Email;password=$Password}|ConvertTo-Json)
$h = @{Authorization="Bearer $($r.data.token)"}
function Post($p,$b){ Invoke-RestMethod "$Api$p" -Method Post -Headers $h -ContentType "application/json; charset=utf-8" -Body ([Text.Encoding]::UTF8.GetBytes(($b|ConvertTo-Json -Depth 5))) }
function Get($p){ Invoke-RestMethod "$Api$p" -Headers $h }

$items = @(
 @{ slug="pos"; order=1; service="Cashier (POS) system"; name="Cashier system (POS)";
    tagline="Take orders, print receipts and track stock from one screen.";
    description="A fast point-of-sale for restaurants, cafes and shops. Your staff add items with a tap, take payment and print the receipt, while you see sales and stock in real time.";
    features=@("Tap-to-order screen","Receipts and daily closing","Stock and low-stock alerts","Sales reports by day, item and staff","Works on a tablet, laptop or a cashier PC") },
 @{ slug="website"; order=2; service="Business website"; name="Business website";
    tagline="A professional website that shows your menu and brings customers in.";
    description="A fast, mobile-friendly website with your menu or products, opening hours, location and a contact form, written and designed to match your brand.";
    features=@("Mobile-first design","Menu or product pages","Contact and reservation form","Search-friendly pages","Your own domain") },
 @{ slug="mobile-app"; order=3; service="Customer mobile app"; name="Customer mobile app";
    tagline="Let customers order from their phone in a few taps.";
    description="Your own ordering app for Android and iPhone. Customers browse the menu, order, and follow the order status; you send offers straight to their phones.";
    features=@("Browse the menu and order","Order status updates","Offers and notifications","Customer favourites and history","Android and iPhone") },
 @{ slug="order-sync"; order=4; service="Orders-to-cashier integration"; name="Online orders on your cashier";
    tagline="Website, app and phone orders arrive on one cashier screen.";
    description="Connects your website and mobile app to the cashier system, so every online order shows up next to walk-in orders and flows through the same accept, prepare and ready steps.";
    features=@("One screen for every channel","Accept, prepare and ready steps","No retyping of orders","Sales from all channels in one report") },
 @{ slug="attendance"; order=5; service="Attendance and remote management"; name="Attendance and remote management";
    tagline="Know who is on shift and manage your branches from anywhere.";
    description="Staff check in and out, and you see live attendance, hours worked and reports for each branch from your phone, without being there.";
    features=@("Check-in and check-out","Live view of who is on shift","Hours and attendance reports","Several branches in one place","Works from your phone") }
)

$services = Get "/api/admin/services"
$have = @{}; foreach($s in (Get "/api/admin/solutions")){ $have[$s.slug] = $true }
foreach($x in $items){
  if($have.ContainsKey($x.slug)){ Write-Host "skip $($x.slug)"; continue }
  $svc = $services | Where-Object name -eq $x.service | Select-Object -First 1
  if(-not $svc){ $svc = Post "/api/admin/services" @{name=$x.service;description=$x.tagline}; $services = Get "/api/admin/services" }
  Post "/api/admin/solutions" @{slug=$x.slug;name=$x.name;tagline=$x.tagline;description=$x.description;features=$x.features;serviceId=$svc.id;sortOrder=$x.order;isActive=$true} | Out-Null
  Write-Host "added $($x.slug)"
}
Write-Host "Done."
