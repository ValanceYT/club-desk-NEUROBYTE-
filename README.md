# Club Desk

**A shared event, task, and blocker workspace for college clubs.**

Club work usually lives across group chats, spreadsheets, and “who was supposed to
handle that?” conversations. Club Desk gives the secretary, team leads, and
volunteers one place to see what is coming up, who owns the next step, and what
is actually stopping progress.

Built for **PS-01: Club Desk** with React, TypeScript, Tailwind CSS, and Lucide.
The app is local-first: it runs with no backend, account system, or API key.

---

## Why it exists

The demo answers three questions a club keeps asking before an event:

1. **How ready are we?** Each event shows completed, overdue, and blocked work.
2. **Who is doing what?** Every task has an owner, due date, priority, and notes.
3. **What is stuck?** A blocked task requires a reason and a named person who can
   unblock it, so blockers are visible on the dashboard instead of buried in chat.

Managers can create events and tasks, assign owners, and resolve blockers.
Members can move, note, and flag their own work without being able to edit the
whole board. The same rules are enforced in the UI and in the data layer.

---

## Feature tour

### Dashboard (`/`)
- Active-blocker panel pinned above the fold, with age and resolution owner.
- Upcoming events with readiness, task counts, overdue work, and owners.
- Personal work summary, club-wide status counts, and recent activity.
- Quick links into an event workspace or directly into a task drawer.

### Events (`/events`)
- **List**, **Grid**, **Calendar**, and **Timeline** views.
- Filter by **Upcoming**, **Past**, or **All**.
- Readiness per event, owner avatars, category badges, and blocked/overdue signals.

### Event workspace (`/events/:eventId`)
- Kanban board with **To Do**, **In Progress**, **Blocked**, and **Done** columns.
- Native drag-and-drop on desktop; the task drawer provides the same status
  controls on touch devices.
- List view for dense scanning, plus “All tasks” and “Mine” filters.
- Add/edit tasks with owner, due date, status, priority, and context.
- Opening a task shows progress notes, the activity trail, blocker details, and
  manager-only edit/delete actions.
- Dropping a card into **Blocked**, or choosing Blocked in the drawer, opens the
  blocker form. A reason and resolution owner are required.

### My Tasks (`/tasks`)
- Everything assigned to the active member, grouped by urgency.
- Search, status filters, overdue and due-soon counts.
- Opens the same global task drawer used everywhere else.

### Blockers (`/blockers`)
- Every active blocker with its event, age, owner, resolution owner, and latest note.
- Managers can resolve a blocker in one click; the task returns to **In Progress**.
- Recently resolved blockers stay visible for accountability.

### Settings (`/settings`)
- Switch demo identity and role.
- Light/dark appearance, persisted with the workspace.
- Permission matrix for the current role.
- Storage details and **Reset demo data**.

### Responsive shell
- Desktop sidebar, mobile drawer, and a fixed mobile bottom navigation bar.
- Tested at **390 × 844** with no horizontal overflow on every route.
- Keyboard support for dialogs/drawers, focus restoration, visible focus rings,
  and reduced-motion handling.

---

## Roles and permissions

Use the role switcher in the top bar (or Settings → Switch account) to try each
role. There is no password.

| Capability | Secretary / Admin | Team Lead | Member |
| --- | :---: | :---: | :---: |
| Create and edit events | Yes | Yes | No |
| Create, assign, edit, delete tasks | Yes | Yes | No |
| Update status on any task | Yes | Yes | Own tasks only |
| Add progress notes | Yes | Yes | Own tasks only |
| Flag a blocker | Yes | Yes | Own tasks only |
| Resolve blockers | Yes | Yes | No |

Managers can also add a task directly into a Kanban column. Members see a
read-only task drawer for work they do not own and a clear hint explaining why a
control is locked.

---

## Demo workspace

The first load seeds six members, four events, and 38 tasks. Dates are generated
relative to the day the app is opened, so the demo always contains:

- upcoming events, including **Annual Tech Fest — Synapse ’26** and
  **AI & Robotics Hands-On Workshop**;
- a past event, **Freshers’ Orientation & Club Fair**;
- work that is overdue, due soon, in progress, blocked, and done;
- realistic blockers with resolution owners and progress notes.

**Suggested demo identities**

| Person | Role | Good for showing |
| --- | --- | --- |
| Riya Sharma | Secretary / Admin | Full manager flow, resolving blockers |
| Ananya Rao | Team Lead | Manager flow with an event-lead perspective |
| Meera Iyer | Member | Member task updates, notes, flagging a blocker |
| Aditi Menon | Member | Operations work across events |
| Rohan Kapoor | Member | Design/outreach tasks and a blocked asset |
| Dev Patel | Member | Technical tasks and workshop work |

Use **Settings → Reset demo data** to restore the seed while keeping the current
theme. Storage can also be cleared in the browser.

---

## Getting started

**Requirements:** Node.js **20.19+** (Node 22 or newer recommended) and npm.

```bash
npm install
npm run dev
```

Open <http://127.0.0.1:3000/>.

### Production preview

```bash
npm run build
npm start
```

`npm start` runs a dependency-free Node server (`server.mjs`) that serves the
production bundle from `dist/` with SPA fallback, so deep links such as
`/events/synapse-26` work on refresh. It listens on `127.0.0.1:3000` by default.

```bash
PORT=8080 HOST=0.0.0.0 npm start   # macOS/Linux
$env:PORT=8080; npm start          # PowerShell
```

Vite’s preview server is also available:

```bash
npm run preview
```

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR on port 3000 |
| `npm run build` | Type-check and build the production bundle into `dist/` |
| `npm start` | Serve the built bundle with SPA fallback |
| `npm run preview` | Preview the production build with Vite |
| `npm run lint` | ESLint (flat config, React hooks rules) |
| `npm run typecheck` | TypeScript project build, strict mode |
| `npm test` | Vitest unit suite, one run |
| `npm run test:watch` | Vitest in watch mode |
| `npm run check` | Lint → typecheck → tests → production build |

`npm run check` is the full quality gate used before delivery.

### Environment

The app needs **no secrets**. `.env.example` documents the only optional setting:

```bash
VITE_STORAGE_KEY=club-desk:v1
```

Override the key to keep separate demo workspaces on the same origin. Invalid or
missing stored data falls back to the seeded workspace instead of crashing.

---

## Architecture

```
src/
├── main.tsx                     React entry point
├── App.tsx                      Routes and provider composition
├── index.css                    Tailwind layers, CSS tokens, base styles
├── types.ts                     Domain model, display metadata, state version
├── data/
│   ├── seed.ts                  Relative-date demo workspace
│   └── seed.test.ts
├── store/
│   ├── reducer.ts               Pure, validated state transitions
│   ├── ClubDeskProvider.tsx     Actions, permissions, persistence, theme
│   ├── clubDeskContext.ts       Typed context + useClubDesk hook
│   └── reducer.test.ts
├── lib/
│   ├── date.ts                  Formatting, relative dates, overdue logic
│   ├── metrics.ts               Derived summaries and event readiness
│   ├── permissions.ts           Single role/permission matrix
│   ├── storage.ts               Safe localStorage adapter and validation
│   ├── validation.ts            Event/task/note/blocker input validation
│   ├── activity.ts              Activity trail helpers
│   └── utils.ts                 Shared className helpers
├── components/
│   ├── layout/                  Shell, sidebar, mobile nav/drawer, role switcher
│   ├── ui/                      Buttons, badges, fields, modals, drawer, toast
│   └── tasks/                   Task drawer, task bits, global drawer host
├── features/
│   ├── dashboard/               Dashboard view
│   ├── events/                  Event list/grid/calendar/timeline + workspace/Kanban
│   ├── tasks/                   My Tasks, task form, blocker form
│   ├── blockers/                Active and recently resolved blockers
│   ├── settings/                Identity, theme, permission matrix, reset
│   └── misc/                    Not-found view
└── hooks/
    └── useDialogBehavior.ts     Focus trap, Escape handling, scroll lock
```

### Data and state

`ClubDeskState` contains members, events, tasks (with notes and optional blocker),
activity entries, the active member, and the theme. All mutations go through
validated actions in `ClubDeskProvider`, which:

- check permissions before changing state;
- normalise input through `lib/validation.ts`;
- generate activity entries for task/blocker changes;
- persist the state under `club-desk:v1`;
- keep the UI usable if localStorage is unavailable or full.

The reducer stays pure, which is why most business rules are covered by fast unit
tests. Stored payloads are structurally validated on load, including relational
references and the invariant that a blocked task must have a blocker record.

### Design system

- Apple-like light canvas (`#F5F5F7`), white surfaces, `#FBFBFD` sidebar.
- Hairline borders, restrained shadows, system font stack, tabular numerals.
- Apple blue (`#0071E3`) plus semantic green/amber/red tokens.
- Optional dark theme using the same hierarchy without neon or glass effects.
- Lucide icons only; no decorative emoji or gradients.
- Responsive layouts with explicit `min-w-0`, wrapping, and overflow handling.

---

## Testing

The suite currently covers **73 tests** across seven files:

| Area | Coverage |
| --- | --- |
| `date.test.ts` | ISO math, formatting, due/overdue language, ages |
| `metrics.test.ts` | Status counts, readiness, upcoming/overdue selectors |
| `permissions.test.ts` | Manager/member matrix and ownership rules |
| `storage.test.ts` | Save/load, malformed payloads, relational validation, quota failure |
| `validation.test.ts` | Events, tasks, notes, blockers, input limits |
| `seed.test.ts` | Required events, relative dates, blockers, overdue/upcoming mix |
| `reducer.test.ts` | Task lifecycle, blockers, activity, resets, invalid transitions |

Browser verification was performed against the production build:

- all routes render with no console errors;
- task create/edit/move, notes, blocker flag/resolve, event create/edit, all four
  event views, role switching, theme persistence, and demo reset;
- **390 × 844** viewport: no horizontal overflow on `/`, `/events`,
  `/events/synapse-26`, `/tasks`, `/blockers`, `/settings`, or the 404 route.

```bash
npm run check
```

---

## Pushing to GitHub

Initialize and publish the repository once `npm run check` is green:

```bash
git init
git add .
git commit -m "Build Club Desk event and task workspace"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

For an existing repository:

```bash
git add .
git commit -m "Polish Club Desk demo"
git push
```

---

## Notes and limits

- This is a **local-first demo**: data lives in one browser, not on a server.
  Clearing site data or using another browser starts a fresh seeded workspace.
- There is no authentication. The role switcher is deliberately open so reviewers
  can inspect every permission path.
- Date labels are relative to “today” so the demo stays realistic over time. The
  test suite uses a fixed reference date for deterministic assertions.
- The included production server is intentionally minimal; deploy `dist/` to any
  static host with SPA fallback (Netlify, Vercel, GitHub Pages, etc.).
