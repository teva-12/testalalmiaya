# Team workflow

Four people, one product, two repositories (web and API). Every change goes through a branch and a pull request. Nobody pushes to `main` or `develop`.

## Roles

| Person | Owns | Branch prefix |
|---|---|---|
| Person 1 | Integration, platform, QA and releases: API contract, auth/session, notifications, CI, publishing, end-to-end testing | `person-1/` |
| Person 2 | Client side and the Solutions showcase | `person-2/` |
| Person 3 | Freelancer side: profile, portfolio, task feed, offers, delivery, earnings | `person-3/` |
| Person 4 | Admin console: full control of clients, freelancers, tasks, money, support, marketing | `person-4/` |

Person 1 reviews every pull request. Each person also reviews pull requests that touch their own area.

## Branches

- `main`: what is published. Only Person 1 merges here, from `develop`, as a release.
- `develop`: the integration branch. Always builds, always passes CI.
- `person-N/<topic>`: short-lived work branches cut from `develop`, one topic each (`person-3/offer-accept-reject`). Rebase on `develop` before opening the pull request.

## Pull requests

1. Open against `develop` using the template. Small and focused: one topic, under about 400 changed lines where possible.
2. CI must be green (`npm run typecheck`, `npm run build`).
3. At least one approval, always including Person 1 for shared code (`web/src/api`, `web/src/auth`, `web/src/ui`, `.github`).
4. Squash merge. The title says what the change does, in the imperative: `Add accept and reject to the offer card`.
5. A change to an API endpoint or DTO needs the matching backend pull request linked in the description, merged first.

## Releases

Person 1 merges `develop` into `main` after the full regression pass in `docs/QA-CHECKLIST.md`, then publishes (see `docs/PUBLISHING.md`). Hotfixes branch from `main` as `person-1/hotfix-<topic>` and are merged back into `develop`.

## Rules that do not bend

- No secrets, passwords, tokens or connection strings in git, in screenshots or in chat. They live in the host's own configuration only.
- Security files on the host (`appsettings.Production.json`, JWT key, connection strings) are edited only on the host.
- A module that talks to the API is tested against the real API before it is called done, not only against `web/mock`.
- Each person works only in their own area. A change outside it is agreed with its owner first.

## Setting this up on GitHub (one time, repository owner)

1. Settings, Collaborators: add each teammate with the **Admin** role.
2. Settings, Branches: protect `main` and `develop`: require a pull request, require the `web-ci / build` check, require one approval, dismiss stale approvals, block force pushes and deletions.
3. Edit `.github/CODEOWNERS` with the four usernames.
4. Settings, Pull Requests: allow squash merging only, delete head branches after merge.
5. Repeat for the API repository.
