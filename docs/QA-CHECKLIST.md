# QA checklist (run by Person 1 before every release)

Test on the real site, with one admin, one client and one freelancer account. Mark each line with date and result.

## Session
- [ ] Sign in as each role; refresh the page: still signed in
- [ ] Sign out; the back button does not show private pages
- [ ] A client cannot open `/app/admin` or `/app/freelancer`; each role is redirected home

## Client
- [ ] Create a project and request a solution; the admin gets exactly one notification and the client none
- [ ] Marketing package subscription, support ticket, file upload under 10 MB, rejection of a 12 MB file

## Freelancer
- [ ] Register, complete the profile, wait for approval, add a portfolio item with a file
- [ ] A published task appears in the feed only for matching track and skills
- [ ] Accept an offer; a second freelancer then cannot accept the same task
- [ ] Reject an offer; it disappears from the feed and the admin can see the rejection
- [ ] Submit delivery, request revision, resubmit, approval, earnings updated

## Admin
- [ ] Approve and block a freelancer; deactivate a client
- [ ] Create, publish, edit, reassign and cancel a task
- [ ] Finance totals equal the sum of the task rewards paid
- [ ] Tracks, skills, services, marketing packages: create, edit, hide

## Platform
- [ ] 390 px phone width: every page usable, no horizontal scroll
- [ ] No console errors on any page
- [ ] No secret in the page source or network responses
