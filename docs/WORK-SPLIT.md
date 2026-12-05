# Work split

Status on 5 Dec: the web app is published and covers the three roles end to end at prototype level. This document divides what remains into four areas. Each person owns one area, works on their own branches, and delivers the items below with their acceptance criteria. Items marked **API** need a backend change and a pull request in the API repository first.

Order of work: Person 1's foundation items P1-1 to P1-3 first (everyone depends on them), then the four areas in parallel, then Person 1's integration and regression pass.

---

## Person 1: Integration, platform, QA and releases
Branch prefix `person-1/`. Reviews every pull request.

| ID | Item | Done when |
|---|---|---|
| P1-1 | Repository setup: collaborators as admins, protected branches, CODEOWNERS, CI green on both repos | A direct push to `main` or `develop` is refused; a failing build blocks a merge |
| P1-2 | Publishing from Visual Studio for the API and the web, secrets only on the host | `docs/PUBLISHING.md` followed from scratch by another person works; no secret in git history |
| P1-3 | **API** Admin notifications: the admin receives a notification when a client creates a project, subscribes to a package, opens a ticket or replies; when a freelancer registers or changes track; when an offer is rejected. Clients and freelancers receive none of these | Each event creates one notification for every admin and none for anyone else; covered by integration tests |
| P1-4 | Session: stay signed in across refresh and cold starts; silent token renewal; one clear expiry message; optional "keep me signed in" on this device | Refresh on every page keeps the user signed in; an expired refresh token returns to sign-in with a message |
| P1-5 | Role guards verified end to end, front and back: every endpoint has the right `[Authorize(Roles)]`, every route the right guard | A matrix of role by endpoint, all rows tested |
| P1-6 | API contract kept in one place: DTO types generated from the API's OpenAPI document | Changing a DTO breaks the web build until the web is updated |
| P1-7 | Security hardening: rate limits, upload validation on the server, CORS to the web origin only, security headers, dependency audit | `npm audit` and `dotnet list package --vulnerable` clean or each finding justified |
| P1-8 | Database backups and a restore drill; error monitoring on the API | A backup is restored into a scratch database and verified |
| P1-9 | Full regression with `docs/QA-CHECKLIST.md` before each release; release notes | A signed-off checklist per release |

## Person 2: Client side and Solutions showcase
Branch prefix `person-2/`. Folders: `web/src/pages/client/`, `web/src/pages/solutions/`, public landing.

The client chooses what they need from a catalog of solutions, sees it demonstrated, and requests it. Five solutions, each with a page and an interactive demo built in the app (no stock screenshots):

| Solution | What the client sees |
|---|---|
| Cashier (POS) system | A working demo cashier screen: product grid, cart, discounts, payment method, receipt, daily sales summary |
| Website | Template previews for a restaurant or cafe: menu, offers, booking, contact; desktop and phone frames |
| Mobile application | A phone-frame demo: menu, cart, order tracking, loyalty points |
| Online orders linked to the cashier | A drawn flow from the site or app order to the cashier screen and the kitchen, with a live demo of an order arriving |
| Attendance and remote management | A manager dashboard: who is present, shifts, late arrivals, sales and orders by branch, viewable from home |

| ID | Item | Done when |
|---|---|---|
| P2-1 | Solutions landing page: five cards, a short pitch each, a clear call to action | Reads well at 390 px and 1366 px; no empty states |
| P2-2 | One page per solution: problem, what is included, who it suits, how it works in four steps, an interactive demo, a package or price range, FAQ | Every page has a demo that responds to clicks |
| P2-3 | Demo components (cashier, order flow, attendance dashboard, phone and browser frames) built once and reused | Shared component folder with props, no duplicated markup |
| P2-4 | "Request this solution" form: business type, branches, features wanted, budget range, preferred contact; creates a client project of that service type | The request appears in the admin project list with all fields |
| P2-5 | Client dashboard: projects, status history, edit while pending, add or remove services, files, meetings, invoices | Every action works against the real API |
| P2-6 | Account: edit profile, change password, deactivate account | Each action confirmed and reversible where the API allows |
| P2-7 | Public content: pricing, about, contact, terms of use, privacy policy; Arabic and RTL for all of the above | Language switch keeps the page and the state |

## Person 3: Freelancer side
Branch prefix `person-3/`. Folder: `web/src/pages/freelancer/`.

| ID | Item | Done when |
|---|---|---|
| P3-1 | Onboarding: profile setup, track and skills, approval status page, track change that returns to approval | A new freelancer reaches an approved profile without help |
| P3-2 | Portfolio: items with files and links, publish and unpublish, reorder, preview as the admin sees it | Create, edit, delete, add and remove files all work against the API |
| P3-3 | Task feed: published tasks that match the freelancer's track and skills, filters (reward, deadline, skill), sort, empty and loading states | A task outside the freelancer's skills never appears |
| P3-4 | Accept and reject: a clear card with brief, deadline and reward; accept locks the task for that freelancer; reject asks for a reason and removes the offer; the monthly limit and the accept deadline are shown | Two freelancers accepting the same task at the same moment: exactly one wins and the other sees a clear message |
| P3-5 | Delivery: upload files, notes, submit, see the review result, handle revision requests, resubmit | Every status of a submission is reachable and shown correctly |
| P3-6 | Earnings: balance, per-task ledger, pending and paid, export to CSV | Totals match the admin's finance view |
| P3-7 | Notifications for the freelancer: new matching task, offer accepted by someone else, review result, revision requested | Each event arrives once; read and unread state persists |
| P3-8 | Availability and workload: pause offers, see how many tasks are active | Paused freelancers receive no new offers |

## Person 4: Admin console
Branch prefix `person-4/`. Folder: `web/src/pages/admin/`.

The admin controls everything on the platform and is the only role that receives operational notifications.

| ID | Item | Done when |
|---|---|---|
| P4-1 | Notification center: bell with unread count, list with filters by type, mark read, link to the item | Each event from P1-3 shows up and opens the right page |
| P4-2 | Clients: list, search, detail with projects and subscriptions, deactivate and reactivate | Every field of the API's client detail is shown |
| P4-3 | Freelancers: approval queue, profile and portfolio review, approve, reject with reason, block with period, change skill level, change track | A rejected freelancer sees the reason |
| P4-4 | Tasks: create, edit, required skills, deadlines and extensions, publish, reassign, cancel, see offers and eligibility, status history, files | Every transition the API allows is reachable and the others are disabled |
| P4-5 | Projects: review, set price, status history, services, meetings | Price set sends the client the next step |
| P4-6 | Finance: totals, per freelancer, per task, per month, payouts, export | Totals reconcile with the sum of rewards |
| P4-7 | Reviews and submissions: detail, decision, comments, files | A decision updates the freelancer's earnings |
| P4-8 | Catalog: tracks, skills, services, marketing packages and their items, subscriptions | Create, edit, hide, delete where allowed |
| P4-9 | Users and support: user detail, roles, support queue, replies, file downloads, ticket status | A reply notifies the ticket owner only |
| P4-10 | Overview dashboard: open projects, tasks by status, pending approvals, money this month | Numbers match the lists they link to |

---

## Dependencies

- P1-3 (notifications) before P4-1 and P3-7.
- P2-4 (solution request) needs the services for the five solutions created by P4-8.
- P3-4 and P4-4 share the offer rules in the API: agree the states in one comment on P1-6 before building.
- P1-6 before anyone changes an endpoint.

## Definition of done for every item

Typecheck and build pass, tested at 390 px and 1366 px, tested against the real API as the right role, a screenshot in the pull request, reviewed by Person 1.
