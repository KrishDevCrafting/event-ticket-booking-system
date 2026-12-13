# Raw Prompts & AI Collaboration Transcript Export

- **Assessment:** Incubyte TDD Kata — Event Ticket Booking System (**StagePass**)
- **Candidate:** Krish Kumar (`KrishDevCrafting`)
- **AI Coding Partner:** Antigravity (Gemini)
- **Repository:** https://github.com/KrishDevCrafting/event-ticket-booking-system
- **Session Dates:** Dec 10 – Dec 13, 2026 (IST)
- **Live URL:** https://event-ticket-booking-system-umber.vercel.app
- **Conversation ID:** `c6fe8c6f-4756-499f-9f08-9f055bfd48d5`

---

## Verbatim User Prompts & Engineering Progression

### Phase 1 — Project Kickoff, Spec & Environment Setup (Dec 10, 2026)

#### Prompt 1 (`2026-12-10T23:13:44+05:30`)
> Hey Aarushi! Let's build my Incubyte assessment: "TDD Kata: Event Ticket Booking System" in this fresh repo (Backend: Node.js + Express + PostgreSQL + Prisma + Jest/Supertest; Frontend: React + Vite + Tailwind CSS).
>
> Strict Incubyte Rules we MUST follow from commit #1:
> 1. Strict Red-Green-Refactor TDD commit history (test: -> feat: -> refactor:).
> 2. Add the mandatory Co-authored-by trailer (after 2 blank lines) on every AI-assisted commit.
> 3. Implement all API endpoints & business rules:
>    - Auth: POST /api/auth/register, POST /api/auth/login (JWT + user/admin role)
>    - Events: POST/PUT/DELETE (Admin only, unique eventCode), GET /api/events, GET /api/events/search (name, venue, category, date range, price range)
>    - Bookings: POST /api/events/:id/book, POST /api/events/:id/add-seats (Admin only), GET /api/bookings/me, POST /api/bookings/:id/cancel (owner only, before event starts, cannot cancel twice, returns seats, stores ticketPrice snapshot)
> 4. Frontend SPA (Tailwind + React): Register/Login, Events Dashboard + Search/Filter, Book flow (disabled when sold out/past), My Bookings + Cancel, Admin UI.
> 5. Prepare README.md (including "My AI Usage", setup, test report, screenshots) and raw prompts/ transcript export before the Dec 13, 10:00 PM IST deadline.
>
> Let's start cleanly with the backend skeleton, PostgreSQL/Prisma setup, and our very first Red -> Green TDD commit!

#### Prompt 2 (`2026-12-10T23:17:44+05:30`)
> 4. AI Usage Policy (Important)
> We believe AI is a critical tool in the modern software development lifecycle. You are encouraged and expected to use AI tools. However, you must be transparent about it.
> • AI Co-authorship: For every commit where you used an AI tool (for generating boilerplate, writing tests, debugging, etc.), you must add the AI as a co-author.
> How to add a co-author: At the end of your commit message, add two empty lines, followed by the co-author trailer.
> git commit -m "feat: Implement user registration endpoint
> Used an AI assistant to generate the initial boilerplate for the
> controller and service, then manually added validation logic.
> Co-authored-by: AI Tool Name <AI@users.noreply.github.com>" this point

#### Prompt 3 (`2026-12-10T23:20:16+05:30`)
> Okay, we are using typeScript and antigravity@user.noreply.github.com look great Aarushi.

**Key Actions & Decisions:**
- Verified Node `v22.22.0`, PostgreSQL `5432`, and created separate `event_booking_dev` and `event_booking_test` databases manually via `psql`/`createdb`.
- Pinned stable Prisma `6.19.3` + TypeScript `5.9.3` + Express `5.3.0` + Jest `30.5.2` + `ts-jest` `29.4.15` to avoid RC/peer-dependency mismatches.
- Discovered that default `git commit` collapses consecutive blank lines (`--cleanup=strip`), so all commits switched to `git commit --cleanup=verbatim` to guarantee strictly two empty lines before `Co-authored-by: Antigravity <antigravity@users.noreply.github.com>`.
- Completed initial skeleton (`de3c11b`) and first Red (`64280f9`) → Green (`7924900`) TDD cycle for `POST /api/auth/register` (7/7 tests passing).

#### Prompt 4 (`2026-12-10T23:30:17+05:30`)
> Okay, I will do it tomorrow.

---

### Phase 2 — Full Backend TDD & GitHub Repository Setup (Dec 11, 2026)

#### Prompt 5 (`2026-12-11T21:59:47+05:30`)
> hey

#### Prompt 6 (`2026-12-11T22:03:46+05:30`)
> Okay let's what we done now explain me in details and what's left.

#### Prompt 7 (`2026-12-11T22:06:48+05:30`)
> Okay first we do the backend stuff.

**Key Actions & Decisions:**
- Reviewed existing `auth.service.ts`, Prisma schema, and remaining roadmap.
- Completed strict Red → Green → Refactor cycles for:
  - `POST /api/auth/login`, `GET /api/auth/me`, `authenticate` & `requireAdmin` (`0b43c7e` → `67e0564` → `1dd0d33`)
  - Events CRUD (`POST/GET/PUT/DELETE /api/events`) with booked-seat invariants (`ea7cc19` → `6c22716` → `9120170`)
  - Event Search (`GET /api/events/search`) with route ordering before `/:id`, case-insensitive text matching, and inclusive date/price ranges (`344654f` → `7ffd89f` → `9a567e9`)
  - Transactional Booking & Admin Add Seats (`POST /api/events/:id/book`, `POST /api/events/:id/add-seats`) with PostgreSQL conditional row decrement & concurrency race test (`4bbffe5` → `7ca692d` → `cfa0457`)
  - My Bookings & Cancel (`GET /api/bookings/me`, `POST /api/bookings/:id/cancel`) with ownership check, pre-event cutoff, concurrent double-cancel protection, seat restoration, and `ticketPrice` snapshot (`46ce5ea` → `d9782d0`)
  - JSON 404 fallback (`c446e3d` → `2f824d1`) and idempotent `prisma/seed.ts` (`bad0505`).
- Verified 58/58 backend tests passing, `95.79%`+ coverage, `tsc` build clean, and audited all 20 commit trailers.

#### Prompt 8 (`2026-12-11T22:30:16+05:30`)
> should we need to commit?

#### Prompt 9 (`2026-12-11T22:35:15+05:30`)
> Okay let's create the repo

#### Prompt 10 (`2026-12-11T22:40:43+05:30`)
> Okay, great but why antigravity show in the contribution

**Key Actions & Decisions:**
- Created public GitHub repository `KrishDevCrafting/event-ticket-booking-system` via `gh repo create` and pushed `main` (`git push -u origin main`, working around snap `gh` confinement on `git-remote-https`).
- Clarified why `Co-authored-by:` trailers surface Antigravity under GitHub Contributors in compliance with Section 4 of the Incubyte AI Usage Policy.

---

### Phase 3 — Frontend SPA TDD Implementation (Dec 11, 2026)

#### Prompt 11 (`2026-12-11T22:43:45+05:30`)
> Okay let's jump on the frontend

**Key Actions & Decisions:**
- Retrieved Modern Web Guidance best practices (`dialog`, `light-dismiss-a-dialog`, `forms`, `autofill-sign-in-form`, `autofill-sign-up-form`, `accessibility`) before authoring UI components.
- Scaffolded React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + Vitest (`c81ec32`, `11454ed`).
- Executed 3 Red → Green → Refactor TDD cycles for Frontend:
  - AuthContext, Navbar, Login, Register (`7f03db4` → `f8a1f62` → `5b800fb`)
  - Events Dashboard, Search Filters, native `<dialog>` Booking Modal (`810d0ed` → `d520a6a` → `1d97668`), catching and fixing controlled numeric input clearing so users can backspace cleanly before typing seat counts.
  - My Bookings Cancel flow & Admin Event Console (`3abb35f` → `1b07d8b` → `a40d640`) with in-dialog error alerts for top-layer `<dialog>` modals.

#### Prompt 12 (`2026-12-11T23:39:40+05:30`)
> we will do it tomorrow how much left?

---

### Phase 4 — End-to-End Verification, Debugging & StagePass Dual-Theme Redesign (Dec 12, 2026)

#### Prompt 13 (`2026-12-12T21:27:19+05:30`)
> Hey aarushi.

#### Prompt 14 (`2026-12-12T21:33:57+05:30`)
> wait-wait things are going fast first test the api and the frontend.

#### Prompt 15 (`2026-12-12T21:38:33+05:30`)
> ready

#### Prompt 16 (`2026-12-12T21:57:41+05:30`)
> Okay why i could not scroll with the mouse?

#### Prompt 17 (`2026-12-12T22:00:07+05:30`)
> Nope on the register page we could scoll downward

**Key Actions & Decisions:**
- Ran full Backend (`58/58` tests, `96.07%` statements, `100%` functions) and Frontend (`9/9` tests) verification plus live Chrome DevTools E2E verification across all 7 flows with 0 application console/network errors.
- Diagnosed user's mouse-scroll observation on `/register` by inspecting live viewport and `scrollHeight` metrics (`1440x900` viewport vs `803px` Register page height — no overflow below the fold, while `/` scrolled smoothly at `1301px` height and `/register` scrolled smoothly when tested at `1366x559`).

#### Prompt 18 (`2026-12-12T22:24:07+05:30`) + Uploaded `stitch_modern_dual_theme_ui.zip`
> I want that UI for this project.

**Key Actions & Decisions:**
- Extracted and analyzed the uploaded Stitch design (`StagePass`, emerald `#005F49` / coral `#9A442D` light theme and forest `#101412` / mint `#7CD8B8` dark theme, `Sora` + `Public Sans` + `Fira Code` typography).
- Followed TDD (`ec3f2d5` Red → `2545a96` Green) to add `ThemeContext` dark-mode persistence, Tailwind v4 `@custom-variant dark` + `@theme` tokens, `CategoryArtwork` SVG stage covers, editorial split hero with featured event spotlight, category quick-filter chips, `+/-` seat stepper in `BookingModal`, and dual-theme consistency across Login, Register, My Bookings, and Admin Console.
- Re-verified all `12/12` Vitest tests, `vite build`, and live Chrome E2E flows across Light and Dark modes, capturing final screenshots in `docs/screenshots/`.
- Generated `README.md`, `docs/AI_PROMPTS_TRANSCRIPT.md`, audited every commit's `Co-authored-by:` trailer, and pushed final deliverables to GitHub.

---

### Phase 5 — Animations, Cloud PostgreSQL & Live Vercel Production Deployment (Dec 12 – Dec 13, 2026)

#### Prompt 19 (`Dec 12, 2026`)
> we will submit tomorrow just add few animation and live on the vercel.

#### Prompt 20 (`2026-12-13T18:55:43+05:30`)
> process.env.DATABASE_URL;
> process.env.DATABASE_URL_POOLED;
> process.env.POSTGRES_URL;
> process.env.PRISMA_DATABASE_URL; this what I get

#### Prompt 21 (`2026-12-13T19:01:34+05:30`)
> Okay Everything is done.

**Key Actions & Decisions:**
- Added StagePass motion transitions (`animate-stage-enter` staggered cards, `<dialog>` `@starting-style` + `allow-discrete` top-layer transitions, and reduced-motion accessibility compliance) backed by frontend TDD tests (`ec3f2d5` / animation tests, `13/13` frontend Vitest passing).
- Configured a unified **Vercel Services (Beta)** deployment (`vercel.json` routing `/` to the Vite React SPA and `/api/*` to Express `src/app.ts`) alongside **Prisma Postgres** (`DATABASE_URL_POOLED` for serverless queries, direct `DATABASE_URL` for `prisma migrate deploy`, and `rhel-openssl-3.0.x` binary targets) via TDD commits (`992cd8f`, `57c50f6`, `aa71953`, `33aa4c9`).
- Caught and resolved an unbuilt static SPA issue on initial deploy (`36dfdf8`: added `vite` explicitly to `frontend/devDependencies` and set `framework: "vite"`, `buildCommand`, and `outputDirectory` on `services.frontend`).
- Verified live production endpoints (`/`, `/login`, `/admin`, `/assets/*`, `/api/health`, `/api/events`, Auth login, transactional booking + snapshot + cancellation seat restoration) on `https://event-ticket-booking-system-umber.vercel.app`, and ran final test + coverage suites (`9/9` backend suites / `62/62` tests at `96.13%` statements, `4/4` frontend test files / `13/13` tests).
