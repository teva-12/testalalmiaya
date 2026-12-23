// Tiny in-memory stand-in for the Al-Alamia API, used only to demo and verify the UI without the real backend.
// Run: npm run mock   (listens on http://localhost:5116). Demo logins: admin@alalamia.com, client@demo.com, freelancer@demo.com — password Demo@12345
import http from "node:http";

const PORT = Number(process.env.PORT ?? 5116);
const now = () => new Date().toISOString();
const days = (n) => new Date(Date.now() + n * 864e5).toISOString();
let seq = 100; const nid = () => ++seq;

const users = [
  { id: "u-admin", email: "admin@alalamia.com", firstName: "Admin", lastName: "Team", roles: ["Admin"], isActive: true },
  { id: "u-client", email: "client@demo.com", firstName: "Salma", lastName: "Hassan", roles: ["Client"], isActive: true },
  { id: "u-free", email: "freelancer@demo.com", firstName: "Omar", lastName: "Khaled", roles: ["Freelancer"], isActive: true },
].map((u) => ({ ...u, fullName: `${u.firstName} ${u.lastName}`, createdAt: days(-20), password: "Demo@12345" }));
const tokens = new Map(); const refresh = new Map();

const clientProfiles = { "u-client": { id: 1, businessName: "Nile Bites", businessType: "Restaurant", websiteUrl: "https://example.com" } };
const solutions = ["pos|Cashier system (POS)|Take orders, print receipts and track stock from one screen.", "website|Business website|A professional website that shows your menu.", "mobile-app|Customer mobile app|Let customers order from their phone.", "order-sync|Online orders on your cashier|Every channel on one cashier screen.", "attendance|Attendance and remote management|Know who is on shift from anywhere."]
  .map((t, i) => { const [slug, name, tagline] = t.split("|"); return { id: i + 1, slug, name, tagline, description: `${name}: a complete solution for restaurants, cafes and shops.`, features: ["Easy to use", "Reports", "Support included"], demoUrl: null, price: [18000, 12000, 25000, 9000, 7000][i], customizationPrice: i === 4 ? null : [6000, 4000, 9000, 3500][i], monthlyFee: [800, 500, 1200, 600, 400][i], category: ["restaurant", "website", "app", "restaurant", "other"][i], serviceId: 1, sortOrder: i + 1, isActive: true }; });
const services = [
  { id: 1, name: "Social media content", description: "Weekly posts designed and written for your brand.", isActive: true },
  { id: 2, name: "Reels & short video", description: "Scripted, shot and edited short videos.", isActive: true },
  { id: 3, name: "Paid ads management", description: "Campaign setup, targeting and optimisation.", isActive: true },
  { id: 4, name: "Order & inbox handling", description: "Fast replies to customer messages and orders.", isActive: true },
];
const projects = [
  { id: 1, clientProfileId: 1, title: "Ramadan campaign", description: "Launch a Ramadan offer across Instagram and Facebook with daily stories.", hasCustomization: false, status: 3, finalPrice: 12000, currency: "EGP", createdAt: days(-12), updatedAt: null, services: [{ id: 1, projectId: 1, serviceId: 1, serviceName: "Social media content", customizationDetails: "Arabic and English" }, { id: 2, projectId: 1, serviceId: 2, serviceName: "Reels & short video", customizationDetails: null }], statusHistory: [{ id: 1, oldStatus: null, newStatus: 0, notes: null, changedAt: days(-12) }, { id: 2, oldStatus: 0, newStatus: 1, notes: null, changedAt: days(-11) }, { id: 3, oldStatus: 1, newStatus: 2, notes: "Price agreed", changedAt: days(-10) }, { id: 4, oldStatus: 2, newStatus: 3, notes: null, changedAt: days(-9) }] },
  { id: 2, clientProfileId: 1, title: "Menu photography refresh", description: "New photos for the delivery menu.", hasCustomization: false, status: 0, finalPrice: null, currency: "EGP", createdAt: days(-1), updatedAt: null, services: [{ id: 3, projectId: 2, serviceId: 1, serviceName: "Social media content", customizationDetails: null }], statusHistory: [{ id: 5, oldStatus: null, newStatus: 0, notes: null, changedAt: days(-1) }] },
];
const packages = [
  { id: 1, name: "Starter Presence", description: "Everything a small shop needs to stay visible.", durationMonths: 3, defaultPrice: 4500, pricePerPlatform: 0, isActive: true, items: [{ id: 1, marketingPackageId: 1, name: "Social posts", description: null, defaultQuantity: 24, isActive: true }, { id: 2, marketingPackageId: 1, name: "Stories", description: null, defaultQuantity: 36, isActive: true }] },
  { id: 2, name: "Growth Pack", description: "Posts, reels and ads for steady growth.", durationMonths: 6, defaultPrice: 0, pricePerPlatform: 5000, isActive: true, items: [{ id: 3, marketingPackageId: 2, name: "Social posts", description: null, defaultQuantity: 60, isActive: true }, { id: 4, marketingPackageId: 2, name: "Reels", description: null, defaultQuantity: 18, isActive: true }, { id: 5, marketingPackageId: 2, name: "Ad campaigns", description: null, defaultQuantity: 6, isActive: true }] },
];
const subs = [{ id: 1, projectId: 1, marketingPackageId: 1, packageName: "Starter Presence", priceAtPurchase: 4500, platforms: [], startDate: days(-8), endDate: days(82), status: 0, items: [] }];
const meetings = [{ id: 1, projectId: 1, clientProfileId: 1, proposedAt: days(3), status: 0, adminNotes: null, reviewedAt: null, createdAt: days(-1) }];
const tracks = [{ id: 1, name: "Content & Design", description: null, isActive: true }, { id: 2, name: "Video", description: null, isActive: true }];
const skills = [{ id: 1, name: "Copywriting", isActive: true, trackId: 1 }, { id: 2, name: "Graphic design", isActive: true, trackId: 1 }, { id: 3, name: "Video editing", isActive: true, trackId: 2 }];
let freelancerProfile = process.env.MOCK_NEW_FREELANCER ? null : { id: 1, firstName: "Omar", lastName: "Khaled", email: "freelancer@demo.com", title: "Content designer", about: "Five years designing social content for local brands.", trackId: 1, trackName: "Content & Design", skills: [{ skillId: 1, skillName: "Copywriting", proficiencyLevel: 2 }, { skillId: 2, skillName: "Graphic design", proficiencyLevel: 3 }] };
let fStatus = process.env.MOCK_NEW_FREELANCER ? { approvalStatus: 0, isAvailable: false } : { approvalStatus: 1, isAvailable: true };
const TEST_KEY = [0, 2, 1, 1, 3, 0, 1, 2, 0, 2];
const TEST_Q = ["Which of these repeats a piece of code several times?", "Which HTTP status code means that the page or item was not found?", "What is CSS used for?", "Which one stores several values in order?", "Which SQL command reads rows from a table?", "What does a Git commit do?", "What is an API?", "You will need two more days than the deadline allows. What is the best thing to do?", "What should you do before you deliver your work?", "Where should real passwords and secret keys be kept?"];
const TEST_O = [["A loop", "A comment", "A variable name", "A file extension"], ["200", "301", "404", "500"], ["Storing customer data", "Styling how a web page looks", "Running the server", "Sending emails"], ["A boolean", "An array (list)", "A comment", "A single number"], ["DROP", "ALTER", "DELETE", "SELECT"], ["Saves a snapshot of your staged changes in the repository history", "Deletes the project", "Uploads the site to the internet", "Installs packages"], ["A graphics card", "A way for two programs to talk to each other", "A kind of database password", "A design colour palette"], ["Say nothing and deliver late", "Deliver unfinished work without telling anyone", "Tell the team early, explain why and propose a new date", "Stop answering messages"], ["Test it and check it against the brief", "Deliver it immediately", "Ask the client to find the mistakes", "Delete the notes"], ["Inside the code in the repository", "In a message to a friend", "In settings outside the source code", "In the page footer"]];
let skillTest = { score: null, at: null };
const pendingFreelancers = [{ id: 7, fullName: "Nour Adel", email: "nour@demo.com", title: "Video editor", trackName: "Video", createdAt: days(-1) }];
const tasks = [
  { id: 1, projectId: 1, trackId: 1, title: "Design 12 Ramadan post templates", description: "Create 12 on-brand post templates in Arabic and English for the Ramadan offer.", rewardAmount: 1800, status: 2, publishedDeadline: days(5), extensionDeadline: null, assignedFreelancerId: 1, isAssignedToMe: true, requiredSkills: [{ skillId: 2, skillName: "Graphic design" }], files: [], statusHistory: [] },
  { id: 2, projectId: 1, trackId: 1, title: "Write captions for week 1", description: "Seven captions with hashtags.", rewardAmount: 700, status: 1, publishedDeadline: days(7), extensionDeadline: null, assignedFreelancerId: null, requiredSkills: [{ skillId: 1, skillName: "Copywriting" }], files: [], statusHistory: [] },
  { id: 3, projectId: 1, trackId: 1, title: "Story highlight covers", description: "Six highlight covers.", rewardAmount: 500, status: 5, publishedDeadline: days(-3), extensionDeadline: null, assignedFreelancerId: 1, isAssignedToMe: true, requiredSkills: [], files: [], statusHistory: [] },
];
const offers = [{ id: 1, taskId: 2, freelancerProfileId: 1, status: 0, sentAt: days(-1), respondedAt: null, taskTitle: "Write captions for week 1", taskDescription: "Seven captions with hashtags for the first week of the campaign.", taskRewardAmount: 700, taskPublishedDeadline: days(7) }];
const submissions = [{ id: 1, taskId: 3, submittedAt: days(-4), status: 1 }, { id: 2, taskId: 1, submittedAt: days(-1), status: 0 }];
const ledger = [{ id: 1, freelancerProfileId: 1, taskId: 3, entryType: 0, amount: 500, reason: "Task completed: Story highlight covers", createdAt: days(-3) }];
const portfolio = process.env.MOCK_NEW_FREELANCER ? [] : [{ id: 900, title: "Cafe rebrand", description: "Logo and social kit for a local cafe.", projectUrl: "https://example.com/cafe", isPublished: true, createdAt: days(-20), updatedAt: null, files: [] }];
const tickets = [{ id: 1, createdByUserId: "u-client", subject: "Invoice question", status: 1, priority: 1, createdAt: days(-2), closedAt: null, messages: [{ id: 1, senderUserId: "u-client", messageText: "Can I get an invoice for the Ramadan campaign?", sentAt: days(-2), files: [] }, { id: 2, senderUserId: "u-admin", messageText: "Of course — we will send it by tomorrow.", sentAt: days(-1), files: [] }] }];
const notifications = [
  { id: 1, userId: "u-client", title: "New reply on your support ticket", message: "Support replied to \"Invoice question\".", type: 3, isRead: false, createdAt: days(-1) },
  { id: 2, userId: "u-client", title: "Your project has a price", message: "A price of 12000 was set for \"Ramadan campaign\". Open the project to review it.", type: 1, isRead: false, createdAt: days(-2) },
  { id: 3, userId: "u-client", title: "Your meeting was accepted", message: "The meeting on 2026-12-30 10:00 UTC is confirmed. Join link: https://meet.example.com/abc", type: 1, isRead: true, createdAt: days(-3) },
  { id: 4, userId: "u-free", title: "Your delivery was approved", message: "Great work! The reward was added to your earnings.", type: 2, isRead: false, createdAt: days(-3) },
  { id: 5, userId: "u-free", title: "New task offer", message: "You have a new task offer. Open Offers to accept or decline it.", type: 2, isRead: false, createdAt: days(-1) },
  { id: 6, userId: "u-admin", title: "New project request", message: "A client requested a new project: \"Menu photography refresh\" (#3).", type: 1, isRead: false, createdAt: days(-1) },
  { id: 7, userId: "u-admin", title: "Task offer accepted", message: "A freelancer accepted the offer for task #1.", type: 2, isRead: false, createdAt: days(-2) },
];
const blocks = [{ id: 1, freelancerProfileId: 1, taskId: 1, reason: "Missed the delivery deadline.", startedAt: days(-2), endsAt: days(5) }];

const send = (res, code, body, extra = {}) => {
  res.writeHead(code, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "*", ...extra });
  res.end(body === undefined ? "" : JSON.stringify(body));
};
const problem = (res, code, detail) => send(res, code, { title: detail, status: code, detail });
const readBody = (req) => new Promise((r) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => { try { r(d ? JSON.parse(d) : {}); } catch { r({}); } }); });
const paged = (items, q) => { const size = Number(q.get("PageSize") ?? 10), page = Number(q.get("PageNumber") ?? q.get("Page") ?? 1); return { items: items.slice((page - 1) * size, page * size), totalCount: items.length, pageNumber: page, pageSize: size, totalPages: Math.max(1, Math.ceil(items.length / size)) }; };
const mkAuth = (u) => { const t = "t" + Math.random().toString(36).slice(2), r = "r" + Math.random().toString(36).slice(2); tokens.set(t, u.id); refresh.set(r, u.id); return { succeeded: true, data: { token: t, expiration: days(0.04), refreshToken: r, refreshTokenExpiration: days(7), user: { userId: u.id, email: u.email, fullName: u.fullName, roles: u.roles } }, errors: [] }; };

http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 204);
  const url = new URL(req.url, "http://x"); const p = url.pathname; const q = url.searchParams; const m = req.method;
  const body = ["POST", "PUT", "PATCH"].includes(m) ? await readBody(req) : {};
  const uid = tokens.get((req.headers.authorization ?? "").replace("Bearer ", "")); const me = users.find((u) => u.id === uid);
  const role = me?.roles[0]; let x;

  if (p === "/api/Auth/login") { const u = users.find((v) => v.email === String(body.email).toLowerCase() && v.password === body.password); return u ? send(res, 200, mkAuth(u)) : send(res, 400, { succeeded: false, data: null, errors: ["Invalid email or password."] }); }
  if (p === "/api/Auth/register") { if (users.some((v) => v.email === String(body.email).toLowerCase())) return send(res, 400, { succeeded: false, errors: ["This email is already registered."] }); const u = { id: "u" + nid(), email: String(body.email).toLowerCase(), firstName: body.firstName, lastName: body.lastName, fullName: `${body.firstName} ${body.lastName}`, roles: [body.role], isActive: true, createdAt: now(), password: body.password }; users.push(u); return send(res, 200, { succeeded: true, data: null, errors: [] }); }
  if (p === "/api/Auth/refresh") { const id = refresh.get(body.refreshToken); const u = users.find((v) => v.id === id); return u ? send(res, 200, mkAuth(u)) : send(res, 401, { succeeded: false, errors: ["expired"] }); }
  if (p === "/api/Auth/logout") return send(res, 200, {});
  if (p === "/api/solutions") return send(res, 200, solutions.filter((v) => v.isActive));
  if ((x = p.match(/^\/api\/solutions\/([a-z0-9-]+)$/))) { const v = solutions.find((y) => y.slug === x[1] && y.isActive); return v ? send(res, 200, v) : problem(res, 404, "Not found"); }
  if (!me) return problem(res, 401, "Unauthorized");

  if (p === "/api/notifications/unread-count") return send(res, 200, { count: notifications.filter((n) => n.userId === uid && !n.isRead).length });
  if (p === "/api/notifications" && m === "GET") return send(res, 200, notifications.filter((n) => n.userId === uid).reverse());
  if (p === "/api/notifications/read-all") { notifications.forEach((n) => n.userId === uid && (n.isRead = true)); return send(res, 200, { count: 1 }); }
  if ((x = p.match(/^\/api\/notifications\/(\d+)\/read$/))) { const n = notifications.find((v) => v.id === +x[1] && v.userId === uid); if (n) n.isRead = true; return n ? send(res, 204) : problem(res, 404, "Not found"); }
  if (p === "/api/account/me") { if (m === "PUT") { Object.assign(me, { firstName: body.firstName, lastName: body.lastName, fullName: `${body.firstName} ${body.lastName}` }); } return send(res, 200, { id: me.id, firstName: me.firstName, lastName: me.lastName, fullName: me.fullName, email: me.email, phoneNumber: null }); }
  if (p === "/api/account/change-password") return me.password === body.currentPassword ? (me.password = body.newPassword, send(res, 204)) : problem(res, 400, "Current password is incorrect.");

  if (p === "/api/client-profile/profile") return clientProfiles[uid] ? send(res, 200, clientProfiles[uid]) : problem(res, 404, "No profile");
  if (p === "/api/client-profile" && m === "POST") { clientProfiles[uid] = { id: nid(), ...body }; return send(res, 201, clientProfiles[uid]); }
  if (p === "/api/admin/solutions") { if (m === "POST") { const v = { id: nid(), ...body }; solutions.push(v); return send(res, 201, v); } return send(res, 200, solutions); }
  if ((x = p.match(/^\/api\/admin\/solutions\/(\d+)$/)) && m === "PUT") { const v = solutions.find((y) => y.id === +x[1]); Object.assign(v, body); return send(res, 200, v); }
  if (p === "/api/services") return send(res, 200, services.filter((s) => s.isActive));
  if (p === "/api/admin/services") { if (m === "POST") { const s = { id: nid(), isActive: true, ...body }; services.push(s); return send(res, 201, s); } return send(res, 200, services); }
  if ((x = p.match(/^\/api\/admin\/services\/(\d+)$/)) && m === "PUT") { Object.assign(services.find((s) => s.id === +x[1]), body); return send(res, 200, {}); }

  if (p === "/api/projects" && m === "GET") return send(res, 200, projects);
  if (p === "/api/projects" && m === "POST") { const pr = { id: nid(), clientProfileId: 1, hasCustomization: false, status: 0, finalPrice: null, createdAt: now(), updatedAt: null, ...body, services: (body.services ?? []).map((s) => ({ id: nid(), serviceId: s.serviceId, serviceName: services.find((v) => v.id === s.serviceId)?.name ?? "Service", customizationDetails: s.customizationDetails })), statusHistory: [{ id: nid(), oldStatus: null, newStatus: 0, notes: null, changedAt: now() }] }; projects.push(pr); return send(res, 201, pr); }
  if ((x = p.match(/^\/api\/(?:admin\/)?projects\/(\d+)$/))) { const pr = projects.find((v) => v.id === +x[1]); return pr ? send(res, 200, pr) : problem(res, 404, "Not found"); }
  if ((x = p.match(/^\/api\/admin\/projects\/(\d+)\/payment$/)) && m === "PATCH") { const v = projects.find((k) => k.id === +x[1]); if (!v || v.finalPrice == null) return problem(res, 409, "Set the price first"); if (body.paidAmount < 0 || body.paidAmount > v.finalPrice) return problem(res, 400, "Invalid amount"); v.paidAmount = body.paidAmount; return send(res, 200, v); }
  if (p === "/api/admin/projects") return send(res, 200, q.get("status") ? projects.filter((v) => v.status === +q.get("status")) : projects);
  if ((x = p.match(/^\/api\/admin\/projects\/(\d+)\/status$/))) { const pr = projects.find((v) => v.id === +x[1]); if (body.newStatus !== pr.status + 1 && body.newStatus !== 5) return problem(res, 409, "Statuses move one step at a time."); pr.statusHistory.push({ id: nid(), oldStatus: pr.status, newStatus: body.newStatus, notes: body.notes, changedAt: now() }); pr.status = body.newStatus; if (body.finalPrice) pr.finalPrice = body.finalPrice; return send(res, 200, pr); }
  if ((x = p.match(/^\/api\/projects\/(\d+)\/marketing$/))) { if (m === "POST") { const pk = packages.find((v) => v.id === body.marketingPackageId); if (subs.some((s) => s.projectId === +x[1] && s.marketingPackageId === pk.id && s.status === 0)) return problem(res, 409, "This project already has an active subscription to this package."); const s = { id: nid(), projectId: +x[1], marketingPackageId: pk.id, packageName: pk.name, priceAtPurchase: pk.pricePerPlatform > 0 ? pk.pricePerPlatform * (body.platforms || []).length : pk.defaultPrice, platforms: pk.pricePerPlatform > 0 ? body.platforms || [] : [], startDate: now(), endDate: days(30 * pk.durationMonths), status: 0, items: [] }; subs.push(s); return send(res, 201, s); } return send(res, 200, subs.filter((s) => s.projectId === +x[1])); }
  if ((x = p.match(/^\/api\/projects\/(\d+)\/marketing\/(\d+)\/cancel$/))) { subs.find((s) => s.id === +x[2]).status = 2; return send(res, 204); }
  if (p === "/api/marketing/packages") return send(res, 200, packages.filter((v) => v.isActive));
  if (p === "/api/admin/marketing/packages") { if (m === "POST") { const v = { id: nid(), isActive: true, items: [], ...body }; packages.push(v); return send(res, 201, v); } return send(res, 200, packages); }
  if ((x = p.match(/^\/api\/admin\/marketing\/packages\/(\d+)$/))) { const v = packages.find((k) => k.id === +x[1]); if (m === "DELETE") v.isActive = false; else if (m === "PUT") Object.assign(v, body); return send(res, m === "DELETE" ? 204 : 200, v); }
  if ((x = p.match(/^\/api\/admin\/marketing\/packages\/(\d+)\/items$/))) { const v = packages.find((k) => k.id === +x[1]); v.items.push({ id: nid(), marketingPackageId: v.id, description: null, isActive: true, ...body }); return send(res, 201, v); }

  if (p === "/api/meetings" && m === "GET") return send(res, 200, meetings);
  if (p === "/api/meetings" && m === "POST") { const v = { id: nid(), clientProfileId: 1, status: 0, adminNotes: null, reviewedAt: null, createdAt: now(), ...body }; meetings.push(v); return send(res, 201, v); }
  if (p === "/api/admin/meetings") return send(res, 200, meetings.filter((v) => v.status === +(q.get("status") ?? 0)));
  if ((x = p.match(/^\/api\/admin\/meetings\/(\d+)\/review$/))) { const v = meetings.find((k) => k.id === +x[1]); Object.assign(v, { status: body.status, adminNotes: body.adminNotes, meetingUrl: body.meetingUrl ?? null, reviewedAt: now() }); notifications.push({ id: nid(), userId: "u-client", title: "Meeting reviewed", message: "Your meeting request has a reply.", type: 1, isRead: false, createdAt: now() }); return send(res, 200, v); }

  if (p === "/api/support/tickets" && m === "GET") return send(res, 200, tickets.filter((t) => t.createdByUserId === uid));
  if (p === "/api/support/tickets" && m === "POST") { const t = { id: nid(), createdByUserId: uid, subject: body.subject, status: 0, priority: body.priority, createdAt: now(), closedAt: null, messages: [{ id: nid(), senderUserId: uid, messageText: body.initialMessage, sentAt: now(), files: [] }] }; tickets.push(t); return send(res, 201, t); }
  if (p === "/api/admin/support/tickets") return send(res, 200, q.get("status") ? tickets.filter((t) => t.status === +q.get("status")) : tickets);
  if ((x = p.match(/^\/api\/support\/tickets\/(\d+)$/))) { const t = tickets.find((v) => v.id === +x[1] && (role === "Admin" || v.createdByUserId === uid)); return t ? send(res, 200, t) : problem(res, 404, "Not found"); }
  if ((x = p.match(/^\/api\/support\/tickets\/(\d+)\/messages$/))) { const t = tickets.find((v) => v.id === +x[1]); t.messages.push({ id: nid(), senderUserId: uid, messageText: body.messageText, sentAt: now(), files: [] }); if (role === "Admin") { t.status = 1; notifications.push({ id: nid(), userId: t.createdByUserId, title: "New reply on your support ticket", message: `Support replied to “${t.subject}”.`, type: 3, isRead: false, createdAt: now() }); } return send(res, 201, t.messages.at(-1)); }
  if ((x = p.match(/^\/api\/support\/tickets\/(\d+)\/close$/))) { const t = tickets.find((v) => v.id === +x[1]); t.status = 2; t.closedAt = now(); return send(res, 200, t); }
  if ((x = p.match(/^\/api\/admin\/support\/tickets\/(\d+)\/status$/))) { const t = tickets.find((v) => v.id === +x[1]); t.status = body.status; return send(res, 200, t); }

  if (p === "/api/FreelancerProfile" && m === "POST") { if (freelancerProfile) return send(res, 400, { succeeded: false, errors: ["Freelancer profile already exists."] }); freelancerProfile = { id: 1, firstName: "New", lastName: "Freelancer", email: "new@demo.com", title: body.title, about: body.about, trackId: body.trackId, trackName: tracks.find((t) => t.id === body.trackId)?.name, skills: (body.skillIds ?? []).map((id) => ({ skillId: id, skillName: skills.find((k) => k.id === id)?.name ?? "", proficiencyLevel: 1 })) }; fStatus = { approvalStatus: 0, isAvailable: false }; pendingFreelancers.push({ id: 8, fullName: "New Freelancer", email: "new@demo.com", title: body.title, trackName: freelancerProfile.trackName, createdAt: now() }); return send(res, 200, { message: "ok" }); }
  if (p === "/api/FreelancerProfile/skill-test") {
    if (!freelancerProfile) return problem(res, 404, "No profile");
    if (m === "GET") { const next = skillTest.score != null && skillTest.score < 60 && Date.parse(skillTest.at) + 864e5 > Date.now() ? new Date(Date.parse(skillTest.at) + 864e5).toISOString() : null; return send(res, 200, { passMark: 60, lastScore: skillTest.score, lastTakenAt: skillTest.at, nextAttemptAt: next, questions: TEST_Q.map((t, i) => ({ id: i + 1, text: t, options: TEST_O[i] })) }); }
    if (!Array.isArray(body.answers) || body.answers.length !== 10) return send(res, 400, { message: "Please answer every question." });
    if (skillTest.score != null && skillTest.score < 60 && Date.parse(skillTest.at) + 864e5 > Date.now()) return send(res, 400, { message: "You can try the check again 24 hours after your last attempt." });
    const correct = body.answers.filter((a, i) => a === TEST_KEY[i]).length; skillTest = { score: Math.round(correct * 10), at: now() };
    return send(res, 200, { score: skillTest.score, correct, total: 10, passed: skillTest.score >= 60 });
  }
  if (p === "/api/FreelancerProfile/profile") { if (m === "PUT") { Object.assign(freelancerProfile, body); return send(res, 200, freelancerProfile); } return freelancerProfile ? send(res, 200, freelancerProfile) : problem(res, 404, "No profile"); }
  if (p === "/api/FreelancerProfile/status") return freelancerProfile ? send(res, 200, fStatus) : problem(res, 404, "No profile");
  if (p === "/api/FreelancerProfile/availability") { fStatus.isAvailable = body.isAvailable; return send(res, 200, fStatus); }
  if (p === "/api/Track" && m === "POST") { tracks.push({ id: nid(), name: body.name, description: body.description, isActive: true }); return send(res, 200, { succeeded: true, errors: [] }); }
  if ((x = p.match(/^\/api\/Track\/(\d+)$/)) && m === "PUT") { Object.assign(tracks.find((t) => t.id === +x[1]), body); return send(res, 200, { succeeded: true, errors: [] }); }
  if ((x = p.match(/^\/api\/(Track|Skill)\/(\d+)\/(activate|deactivate)$/))) { const l = x[1] === "Track" ? tracks : skills; const o = l.find((t) => t.id === +x[2]); if (o) o.isActive = x[3] === "activate"; return send(res, 200, { succeeded: true, errors: [] }); }
  if (p === "/api/Skill/admin") return send(res, 200, skills);
  if ((x = p.match(/^\/api\/Skill\/track\/(\d+)\/active$/))) return send(res, 200, skills.filter((k) => k.trackId === +x[1]));
  if (p === "/api/Skill" && m === "POST") { skills.push({ id: nid(), name: body.name, description: body.description, isActive: true, trackId: 0 }); return send(res, 200, { succeeded: true, errors: [] }); }
  if ((x = p.match(/^\/api\/Skill\/(\d+)$/)) && m === "PUT") { Object.assign(skills.find((t) => t.id === +x[1]), body); return send(res, 200, { succeeded: true, errors: [] }); }
  if ((x = p.match(/^\/api\/Skill\/track\/(\d+)\/(\d+)$/))) { const sk = skills.find((t) => t.id === +x[2]); if (sk) sk.trackId = m === "DELETE" ? 0 : +x[1]; return send(res, 200, { succeeded: true, errors: [] }); }
  if (p === "/api/FreelancerProfile/change-track" && m === "PATCH") { Object.assign(freelancerProfile, { trackId: body.trackId, trackName: tracks.find((t) => t.id === body.trackId)?.name }); return send(res, 200, { succeeded: true, errors: [] }); }
  if (p === "/api/freelancer/portfolio" && m === "GET") return send(res, 200, portfolio);
  if (p === "/api/freelancer/portfolio" && m === "POST") { portfolio.push({ id: nid(), ...body, isPublished: false, createdAt: now(), updatedAt: null, files: [] }); return send(res, 200, { succeeded: true, errors: [] }); }
  if ((x = p.match(/^\/api\/freelancer\/portfolio\/(\d+)(?:\/(publish|unpublish|files)(?:\/(\d+))?)?$/))) { const i = portfolio.findIndex((t) => t.id === +x[1]); const it = portfolio[i]; if (!it) return problem(res, 404, "Not found");
    if (x[2] === "publish" || x[2] === "unpublish") it.isPublished = x[2] === "publish";
    else if (x[2] === "files" && m === "POST") (body.fileIds ?? []).forEach((f) => it.files.push({ fileId: f, originalFileName: "work-sample.pdf", fileUrl: "", displayOrder: it.files.length }));
    else if (x[2] === "files" && m === "DELETE") it.files = it.files.filter((f) => f.fileId !== +x[3]);
    else if (m === "PUT") Object.assign(it, body); else if (m === "DELETE") portfolio.splice(i, 1);
    return send(res, 200, { succeeded: true, errors: [] }); }
  if (p === "/api/Track/active" || p === "/api/Track/admin") return send(res, 200, tracks);
  if ((x = p.match(/^\/api\/Skill\/(?:admin\/)?track\/(\d+)(?:\/active)?$/))) return send(res, 200, skills.filter((s) => s.trackId === +x[1]));
  if (p === "/api/task-offers/my-limit") return send(res, 200, { monthlyLimit: 10, acceptedThisMonth: 3, remaining: 7 });
  if (p === "/api/task-offers/my-offers") return send(res, 200, paged(offers, q));
  if ((x = p.match(/^\/api\/task-offers\/(\d+)\/respond$/))) { const o = offers.find((v) => v.id === +x[1]); o.status = body.accept ? 1 : 2; if (body.accept) { const t = tasks.find((v) => v.id === o.taskId); t.status = 2; t.assignedFreelancerId = 1; t.isAssignedToMe = true; } return send(res, 200, { offer: o }); }
  if (p === "/api/tasks/my-tasks") return send(res, 200, paged(tasks.filter((t) => t.isAssignedToMe), q));
  if ((x = p.match(/^\/api\/tasks\/(\d+)$/))) { const t = tasks.find((v) => v.id === +x[1]); return t ? send(res, 200, t) : problem(res, 404, "Not found"); }
  if ((x = p.match(/^\/api\/tasks\/(\d+)\/(files|revisions)$/))) return send(res, 200, []);
  if ((x = p.match(/^\/api\/tasks\/(\d+)\/withdraw$/))) { const t = tasks.find((v) => v.id === +x[1]); t.status = 1; t.isAssignedToMe = false; return send(res, 200, {}); }
  if (p === "/api/files") return send(res, 201, { id: nid(), originalFileName: "delivery.pdf", contentType: "application/pdf", sizeInBytes: 120000 });
  if (p === "/api/submissions/mine") return send(res, 200, submissions);
  if (p === "/api/submissions" && m === "POST") { const s = { id: nid(), taskId: body.taskId, submittedAt: now(), status: 0 }; submissions.push(s); tasks.find((v) => v.id === body.taskId).status = 3; return send(res, 201, s); }
  if (p === "/api/task-offers" && m === "GET") return send(res, 200, paged(offers.filter((o) => !q.get("TaskId") || o.taskId === +q.get("TaskId")), q));
  if ((x = p.match(/^\/api\/admin\/tasks\/(\d+)$/)) && m === "PUT") { const t = tasks.find((v) => v.id === +x[1]); Object.assign(t, { title: body.title, description: body.description, rewardAmount: body.rewardAmount, publishedDeadline: body.publishedDeadline }); return send(res, 200, t); }
  if ((x = p.match(/^\/api\/admin\/tasks\/(\d+)\/required-skills$/)) && m === "PUT") { const t = tasks.find((v) => v.id === +x[1]); t.requiredSkills = (body.skillIds ?? []).map((i) => ({ skillId: i, skillName: skills.find((k) => k.id === i)?.name })); return send(res, 200, t.requiredSkills); }
  if ((x = p.match(/^\/api\/admin\/tasks\/(\d+)\/deadline\/extend$/)) && m === "POST") { const t = tasks.find((v) => v.id === +x[1]); t.extensionDeadline = body.newDeadline; return send(res, 200, {}); }
  if ((x = p.match(/^\/api\/projects\/(\d+)$/)) && m === "PUT") { const pr = projects.find((v) => v.id === +x[1]); Object.assign(pr, { title: body.title, description: body.description, hasCustomization: body.hasCustomization }); return send(res, 200, pr); }
  if (p === "/api/admin/audit-logs" && m === "GET") { const rows = [["POST", "AdminSolutions.Create", "/api/admin/solutions", 201], ["PATCH", "AdminProjects.UpdateStatus", "/api/admin/projects/2/status", 200], ["PUT", "AdminTasks.Update", "/api/admin/tasks/2", 200], ["DELETE", "AdminSolutions.Delete", "/api/admin/solutions/4", 204]].map((r, i) => ({ id: i + 1, userId: "u1", userEmail: "admin@alalamia.com", role: "Admin", method: r[0], action: r[1], path: r[2], statusCode: r[3], ipAddress: "127.0.0.1", createdAt: days(-i / 24) })).filter((r) => !q.get("Method") || r.method === q.get("Method")); return send(res, 200, paged(rows, q)); }
  if (p === "/api/finance/summary") return send(res, 200, { freelancerProfileId: 1, totalEarnings: 500, totalDeductions: 0, netBalance: 500 });
  if (p === "/api/finance/ledger") return send(res, 200, ledger);

  if (p === "/api/admin/tasks" && m === "GET") return send(res, 200, paged(q.get("Status") ? tasks.filter((t) => t.status === +q.get("Status")) : tasks, q));
  if (p === "/api/admin/tasks" && m === "POST") { const t = { id: nid(), status: 0, extensionDeadline: null, assignedFreelancerId: null, requiredSkills: (body.requiredSkillIds ?? []).map((i) => ({ skillId: i, skillName: skills.find((s) => s.id === i)?.name })), files: [], statusHistory: [], ...body }; tasks.push(t); return send(res, 201, t); }
  if ((x = p.match(/^\/api\/admin\/tasks\/(\d+)$/))) { const t = tasks.find((v) => v.id === +x[1]); if (m === "DELETE") { t.status = 6; return send(res, 204); } return t ? send(res, 200, t) : problem(res, 404, "Not found"); }
  if ((x = p.match(/^\/api\/admin\/tasks\/(\d+)\/status$/))) { const t = tasks.find((v) => v.id === +x[1]); t.status = body.newStatus; if (body.newStatus === 1 && freelancerProfile && fStatus.approvalStatus === 1) offers.push({ id: nid(), taskId: t.id, freelancerProfileId: 1, status: 0, sentAt: now(), respondedAt: null, taskTitle: t.title, taskDescription: t.description, taskRewardAmount: t.rewardAmount, taskPublishedDeadline: t.publishedDeadline }); return send(res, 200, t); }
  if ((x = p.match(/^\/api\/admin\/tasks\/(\d+)\/eligible-freelancers$/))) return send(res, 200, [{ freelancerProfileId: 1, userId: "u-free", trackId: 1, acceptedThisMonth: 3, remainingThisMonth: 7 }]);
  if ((x = p.match(/^\/api\/admin\/tasks\/(\d+)\/assignment$/))) { const t = tasks.find((v) => v.id === +x[1]); return t?.assignedFreelancerId ? send(res, 200, { freelancerProfileId: 1, status: t.status, assignedAt: days(-2) }) : problem(res, 404, "None"); }
  if (p === "/api/admin/submissions") return send(res, 200, submissions);
  if ((x = p.match(/^\/api\/admin\/submissions\/(\d+)\/files$/))) return send(res, 200, [{ fileId: 1, fileName: "highlight-covers.pdf", sizeInBytes: 340000, contentType: "application/pdf" }]);
  if ((x = p.match(/^\/api\/admin\/submissions\/(\d+)\/review$/))) { const s = submissions.find((v) => v.id === +x[1]); s.status = body.decision === 0 ? 1 : body.decision === 1 ? 2 : 3; return send(res, 200, { id: nid(), decision: body.decision }); }
  if (p === "/api/admin/freelancer-blocks/active") return send(res, 200, blocks);
  if (/^\/api\/admin\/freelancer-blocks\/freelancers\/\d+\/history$/.test(p)) return send(res, 200, blocks);
  if (p === "/api/admin/freelancer-blocks" && m === "POST") { const b = { id: nid(), ...body }; blocks.push(b); return send(res, 200, { succeeded: true, data: b }); }
  if (p === "/api/account/deactivate" && m === "POST") return send(res, 204);
  if (p === "/api/admin/freelancers/pending") return send(res, 200, pendingFreelancers);
  if ((x = p.match(/^\/api\/admin\/freelancers\/(\d+)$/))) return send(res, 200, { skillTestScore: skillTest.score, portfolio: portfolio.map((v) => ({ title: v.title, description: v.description, projectUrl: v.projectUrl, isPublished: v.isPublished })), id: 7, firstName: "Nour", lastName: "Adel", email: "nour@demo.com", title: "Video editor", about: "Short-form video editor with a focus on food brands.", trackId: 2, trackName: "Video", skills: [{ skillId: 3, skillName: "Video editing", proficiencyLevel: 2 }] });
  if ((x = p.match(/^\/api\/admin\/freelancers\/(\d+)\/(approve|reject)$/))) { pendingFreelancers.splice(0); fStatus.approvalStatus = x[2] === "approve" ? 1 : 2; fStatus.isAvailable = x[2] === "approve"; return send(res, 200, {}); }
  if (p === "/api/admin/users") return send(res, 200, paged(users.filter((u) => (!q.get("Role") || u.roles.includes(q.get("Role"))) && (!q.get("Search") || (u.fullName + u.email).toLowerCase().includes(q.get("Search").toLowerCase()))).map(({ password, ...u }) => u), q));
  if ((x = p.match(/^\/api\/admin\/users\/(.+)\/status$/))) { users.find((u) => u.id === decodeURIComponent(x[1])).isActive = body.isActive; return send(res, 204); }
  return problem(res, 404, "Not found");
}).listen(PORT, () => console.log(`Mock Al-Alamia API on http://localhost:${PORT}`));
