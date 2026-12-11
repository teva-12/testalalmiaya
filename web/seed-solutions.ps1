# Adds the catalogue (and the service each solution orders) through the live API. Safe to run again: existing solutions keep
# their text and prices; only a missing catalogue group is filled in. Prices are set afterwards in the admin Solutions page.
# Usage:  .\seed-solutions.ps1 -Api "https://YOUR-API-SITE" -Email "admin@..." -Password "..."
param([Parameter(Mandatory)][string]$Api,[Parameter(Mandatory)][string]$Email,[Parameter(Mandatory)][string]$Password)
$ErrorActionPreference = "Stop"
$Api = $Api.TrimEnd('/')
$r = Invoke-RestMethod "$Api/api/Auth/login" -Method Post -ContentType "application/json" -Body (@{email=$Email;password=$Password}|ConvertTo-Json)
$h = @{Authorization="Bearer $($r.data.token)"}
function Post($p,$b){ Invoke-RestMethod "$Api$p" -Method Post -Headers $h -ContentType "application/json; charset=utf-8" -Body ([Text.Encoding]::UTF8.GetBytes(($b|ConvertTo-Json -Depth 5))) }
function Put($p,$b){ Invoke-RestMethod "$Api$p" -Method Put -Headers $h -ContentType "application/json; charset=utf-8" -Body ([Text.Encoding]::UTF8.GetBytes(($b|ConvertTo-Json -Depth 5))) }
function Get($p){ Invoke-RestMethod "$Api$p" -Headers $h }

$items = @(
 @{ slug="pos"; order=1; nameAr="نظام الكاشير (POS)"; taglineAr="استقبل الطلبات واطبع الفواتير وتابع المخزون من شاشة واحدة."; descriptionAr="نظام نقاط بيع سريع للمطاعم والكافيهات والمحلات. العاملون يضيفون الأصناف بلمسة، ويحصّلون الدفع ويطبعون الإيصال، وأنت تتابع المبيعات والمخزون لحظة بلحظة."; featuresAr=@("شاشة طلبات باللمس","إيصالات وإقفال يومي","المخزون وتنبيهات النقص","تقارير المبيعات حسب اليوم والصنف والموظف","يعمل على تابلت أو لابتوب أو جهاز كاشير"); category="restaurant"; service="Cashier (POS) system"; name="Cashier system (POS)";
    tagline="Take orders, print receipts and track stock from one screen.";
    description="A fast point-of-sale for restaurants, cafes and shops. Your staff add items with a tap, take payment and print the receipt, while you see sales and stock in real time.";
    features=@("Tap-to-order screen","Receipts and daily closing","Stock and low-stock alerts","Sales reports by day, item and staff","Works on a tablet, laptop or a cashier PC") },
 @{ slug="website"; order=2; nameAr="موقع للنشاط التجاري"; taglineAr="موقع احترافي يعرض المنيو ويجلب لك العملاء."; descriptionAr="موقع سريع ومتوافق مع الموبايل يعرض المنيو أو المنتجات ومواعيد العمل والموقع ونموذج تواصل، بتصميم وكتابة تناسب هويتك."; featuresAr=@("تصميم للموبايل أولاً","صفحات المنيو أو المنتجات","نموذج تواصل وحجز","صفحات مهيأة لمحركات البحث","دومين خاص بك"); category="website"; service="Business website"; name="Business website";
    tagline="A professional website that shows your menu and brings customers in.";
    description="A fast, mobile-friendly website with your menu or products, opening hours, location and a contact form, written and designed to match your brand.";
    features=@("Mobile-first design","Menu or product pages","Contact and reservation form","Search-friendly pages","Your own domain") },
 @{ slug="mobile-app"; order=3; nameAr="تطبيق موبايل للعملاء"; taglineAr="خلّي عملاءك يطلبون من موبايلهم بضغطات قليلة."; descriptionAr="تطبيقك الخاص على أندرويد وآيفون. العميل يتصفح المنيو ويطلب ويتابع حالة طلبه، وأنت ترسل العروض مباشرة إلى هواتفهم."; featuresAr=@("تصفح المنيو والطلب","تحديثات حالة الطلب","عروض وإشعارات","المفضلة وسجل الطلبات","أندرويد وآيفون"); category="app"; service="Customer mobile app"; name="Customer mobile app";
    tagline="Let customers order from their phone in a few taps.";
    description="Your own ordering app for Android and iPhone. Customers browse the menu, order, and follow the order status; you send offers straight to their phones.";
    features=@("Browse the menu and order","Order status updates","Offers and notifications","Customer favourites and history","Android and iPhone") },
 @{ slug="order-sync"; order=4; nameAr="الطلبات الأونلاين على الكاشير"; taglineAr="طلبات الموقع والتطبيق والتليفون على شاشة كاشير واحدة."; descriptionAr="يربط موقعك وتطبيقك بنظام الكاشير، فيظهر كل طلب أونلاين بجانب طلبات الصالة ويمر بنفس خطوات القبول والتحضير والجاهزية."; featuresAr=@("شاشة واحدة لكل القنوات","خطوات القبول والتحضير والجاهزية","بدون إعادة كتابة الطلبات","مبيعات كل القنوات في تقرير واحد"); category="restaurant"; service="Orders-to-cashier integration"; name="Online orders on your cashier";
    tagline="Website, app and phone orders arrive on one cashier screen.";
    description="Connects your website and mobile app to the cashier system, so every online order shows up next to walk-in orders and flows through the same accept, prepare and ready steps.";
    features=@("One screen for every channel","Accept, prepare and ready steps","No retyping of orders","Sales from all channels in one report") },
 @{ slug="attendance"; order=5; nameAr="الحضور والإدارة عن بُعد"; taglineAr="اعرف مين في الوردية وأدِر فروعك من أي مكان."; descriptionAr="الموظفون يسجلون الحضور والانصراف، وأنت ترى الحضور المباشر وساعات العمل وتقارير كل فرع من موبايلك بدون ما تكون موجوداً."; featuresAr=@("تسجيل حضور وانصراف","عرض مباشر لمن في الوردية","تقارير الحضور والساعات","عدة فروع في مكان واحد","يعمل من موبايلك"); category="other"; service="Attendance and remote management"; name="Attendance and remote management";
    tagline="Know who is on shift and manage your branches from anywhere.";
    description="Staff check in and out, and you see live attendance, hours worked and reports for each branch from your phone, without being there.";
    features=@("Check-in and check-out","Live view of who is on shift","Hours and attendance reports","Several branches in one place","Works from your phone") },
 @{ slug="online-store"; order=6; nameAr="متجر إلكتروني جاهز"; taglineAr="متجر كامل للملابس أو الأحذية أو الأدوية أو أي منتج تبيعه."; descriptionAr="متجر جاهز تطلقه بسرعة: صفحات منتجات بالصور والمقاسات، وسلة ودفع، وقائمة طلبات لك. أخبرنا بهويتك ومنتجاتك ونجهزه. تريد تعديل شيء؟ احجز اجتماعاً ونضبطه على نشاطك."; featuresAr=@("صفحات منتجات بالصور والأسعار والاختيارات","سلة ودفع بسيط","قائمة الطلبات وحالتها لك","مناسب جداً للموبايل","دومين وألوان هويتك"); category="store"; service="Online store"; name="Ready online store";
    tagline="A complete online shop for clothes, shoes, medicine or anything you sell.";
    description="A ready store you can launch fast: product pages with photos and sizes, a cart, checkout and an order list for you. Tell us your brand and products and we set it up. Want something changed? Book a meeting and we adjust it to your business.";
    features=@("Product pages with photos, prices and variants","Cart and simple checkout","Orders list and status for you","Works well on phones","Your own domain and brand colours") },
 @{ slug="brand-identity"; order=7; nameAr="هوية وبراند"; taglineAr="شعار وألوان وشكل يخلّي مكانك سهل التذكر."; descriptionAr="نصمم شعارك وألوانك وخطوطك وطريقة ظهور علامتك على المنيو والأكواب واللافتات والسوشيال ميديا، ليبدو كل شيء كعلامة واحدة احترافية."; featuresAr=@("شعار ولوحة ألوان","الخطوط وشكل المنيو","مجموعة بروفايل للسوشيال ميديا","ملفات جاهزة للطباعة"); category="restaurant"; service="Brand identity"; name="Brand identity";
    tagline="A logo, colours and a look that make your place easy to remember.";
    description="We design your logo, colours, fonts and the way your brand shows on the menu, the cups, the signs and social media, so everything looks like one professional brand.";
    features=@("Logo and colour palette","Fonts and menu look","Social media profile kit","Ready-to-print files") },
 @{ slug="digital-menu"; order=8; nameAr="منيو إلكتروني (QR)"; taglineAr="العميل يمسح الكود ويشوف المنيو على موبايله."; descriptionAr="منيو أونلاين أنيق بالصور والأسعار تحدّثه بنفسك في ثوانٍ، مع كود QR تضعه على الطاولات. لا طباعة عند تغيير سعر."; featuresAr=@("منيو بالصور والأسعار والأقسام","كود QR لكل طاولة","حدّث الأصناف والأسعار بنفسك","عربي وإنجليزي","يعمل على أي موبايل"); category="restaurant"; service="Digital menu"; name="Digital menu (QR)";
    tagline="Customers scan a code and see your menu on their phone.";
    description="A clean online menu with photos and prices that you update yourself in seconds, plus a QR code to put on the tables. No printing when a price changes.";
    features=@("Menu with photos, prices and categories","QR code for every table","Update items and prices yourself","Arabic and English","Works on any phone") },
 @{ slug="kitchen-system"; order=9; nameAr="كاشير مع إدارة المطبخ"; taglineAr="الطلبات تنتقل من الكاشير مباشرة إلى شاشة المطبخ."; descriptionAr="يرسل الكاشير كل طلب إلى شاشة في المطبخ بمؤقتات وحالات، فيعرف المطبخ ما يجهّزه ويعرف الكاشير متى يصبح جاهزاً. بدون ورق وبأخطاء أقل."; featuresAr=@("الطلبات تظهر على شاشة المطبخ","حالة التحضير والمؤقتات","الكاشير يعرف متى الطلب جاهز","تقارير المبيعات والأصناف اليومية"); category="restaurant"; service="Cashier and kitchen system"; name="Cashier with kitchen management";
    tagline="Orders go from the cashier straight to the kitchen screen.";
    description="The cashier sends every order to a kitchen screen with timers and status, so the kitchen knows what to prepare and the cashier knows when it is ready. No paper tickets and fewer mistakes.";
    features=@("Orders appear on the kitchen screen","Preparation status and timers","Cashier is told when an order is ready","Daily sales and item reports") },
 @{ slug="restaurant-management"; order=10; nameAr="إدارة مطعم كاملة"; taglineAr="نظام واحد للكاشير والمطبخ والمخزون والموظفين والتقارير، للمدير."; descriptionAr="كل ما يحتاجه المدير في مكان واحد: الكاشير والمطبخ والمخزون والتكاليف والموظفون والورديات والفروع وتقارير تفصيلية، لتدير المطعم من موبايلك."; featuresAr=@("الكاشير والمطبخ في نظام واحد","المخزون والوصفات والتكاليف","الموظفون والورديات والحضور","عدة فروع","تقارير المدير على موبايلك"); category="restaurant"; service="Restaurant management system"; name="Full restaurant management";
    tagline="One system for the cashier, the kitchen, stock, staff and reports, for the manager.";
    description="Everything the manager needs in one place: cashier, kitchen, stock and costs, staff and shifts, branches and detailed reports, so you run the restaurant from your phone.";
    features=@("Cashier and kitchen in one system","Stock, recipes and costs","Staff, shifts and attendance","Several branches","Manager reports on your phone") },
 @{ slug="ordering-website"; order=11; nameAr="موقع طلب أونلاين"; taglineAr="موقع يطلب منه عملاؤك مباشرة."; descriptionAr="موقع طلب خاص بك بمنيوك وسلة ودفع. تصل الطلبات إلى شاشة الكاشير فلا تعيد كتابة شيء ولا تدفع عمولة لتطبيقات التوصيل."; featuresAr=@("المنيو والسلة والدفع","خيارات توصيل واستلام","الطلبات تصل إلى الكاشير","دومين وهوية خاصة بك"); category="restaurant"; service="Online ordering website"; name="Online ordering website";
    tagline="A website where your customers order from you directly.";
    description="Your own ordering website with your menu, cart and checkout. Orders can arrive on your cashier screen, so you do not retype anything and you do not pay commission to a delivery app.";
    features=@("Menu, cart and checkout","Delivery and pickup options","Orders reach your cashier","Your own domain and brand") }
)

$services = Get "/api/admin/services"
$have = @{}; foreach($s in (Get "/api/admin/solutions")){ $have[$s.slug] = $s }
foreach($x in $items){
  if($have.ContainsKey($x.slug)){
    $e = $have[$x.slug]
    $needCat = ($e.category -eq "other" -and $x.category -ne "other")
    $needAr = ((-not $e.nameAr) -and $x.nameAr)
    if($needCat -or $needAr){
      # keep the admin's own English text and prices; only fill the catalogue group and the missing Arabic text
      $cat = if($needCat){ $x.category } else { $e.category }
      $body = @{slug=$e.slug;name=$e.name;tagline=$e.tagline;description=$e.description;features=$e.features;demoUrl=$e.demoUrl;price=$e.price;customizationPrice=$e.customizationPrice;monthlyFee=$e.monthlyFee;category=$cat;serviceId=$e.serviceId;sortOrder=$e.sortOrder;isActive=$e.isActive;nameAr=$e.nameAr;taglineAr=$e.taglineAr;descriptionAr=$e.descriptionAr;featuresAr=$e.featuresAr}
      if($needAr){ $body.nameAr=$x.nameAr; $body.taglineAr=$x.taglineAr; $body.descriptionAr=$x.descriptionAr; $body.featuresAr=$x.featuresAr }
      Put "/api/admin/solutions/$($e.id)" $body | Out-Null
      Write-Host "updated $($x.slug)"
    } else { Write-Host "skip $($x.slug)" }
    continue
  }
  $svc = $services | Where-Object name -eq $x.service | Select-Object -First 1
  if(-not $svc){ $svc = Post "/api/admin/services" @{name=$x.service;description=$x.tagline}; $services = Get "/api/admin/services" }
  Post "/api/admin/solutions" @{slug=$x.slug;name=$x.name;tagline=$x.tagline;description=$x.description;features=$x.features;nameAr=$x.nameAr;taglineAr=$x.taglineAr;descriptionAr=$x.descriptionAr;featuresAr=$x.featuresAr;category=$x.category;serviceId=$svc.id;sortOrder=$x.order;isActive=$true} | Out-Null
  Write-Host "added $($x.slug)"
}
Write-Host "Done."
