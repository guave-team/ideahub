# IdeaHub — Project Plan

Source of truth for requirements: `IdeaHub_CSCC.pdf` (CSCC Tech Department system design).

## What we are building
A club website where members propose ideas, the admin approves or rejects them,
and the community votes and comments on approved ideas. The admin can pin or archive ideas.

## Decisions
| Topic | Decision |
|---|---|
| Language of the site | English |
| Categories | Project, Event, Improvement, Other |
| Database | Built by us from the PDF's ERD (users, ideas, votes, comments), seeded with the PDF's example records |
| AI | Not included (not in the requirements) |

## Technology stack
| Part | Tool |
|---|---|
| Frontend + backend | Next.js + TypeScript |
| Design | Tailwind CSS + shadcn/ui |
| Database | PostgreSQL (hosted on Neon) |
| Database access (ORM) | Prisma |
| Login and roles | Better Auth |
| Data validation | Zod |
| Profile pictures | Vercel Blob |
| Tests | Playwright |
| Hosting | Vercel + GitHub |

## Meeting concepts
| Concept | Needed? | Proposed technology |
|---|---|---|
| Filtering | Yes | Server-side filtering with URL parameters (category, sort, status) |
| Connection detection | Yes (light) | Browser online/offline events + failed-request detection → offline banner |
| Caching | Partly | Automatic browser/CDN caching; never cache private data; no Redis |
| Search optimization | Yes | PostgreSQL full-text search + indexes + debounced search box + pagination |
| SEO | Basic | Page titles, link previews, sitemap, robots.txt |
| Google integration | Not now | Optional later (Google sign-in) once the leader clarifies |

## Build order (feature by feature)
1. Setup — project, Git, database, example data
2. Design — colors, layout, navigation
3. F1 Public feed + idea details
4. F2 Sign up, login, roles
5. F3 Propose an idea + My Ideas
6. F4 Admin dashboard (approve, reject, pin, archive)
7. F5 Voting
8. F6 Comments + moderation
9. F7 Search, filters, sorting
10. F8 Profile + picture
11. F9 Offline detection + error handling
12. F10 Performance, caching, SEO
13. Testing, deployment, documentation

Each feature: explain → build → explain the code → verify → review and approval.

## Progress
- [x] Task 1.1 — Next.js project created and running locally
- [x] Task 1.2 — Database: Prisma schema (PDF ERD), migrations with rule checks (BR06/BR10/BR12), seed data (PDF p.5). Local DB via `npm run db:start`; Neon at deployment
- [x] Phase 2 — Design system: shadcn/ui (Base UI), site header/footer
- [x] F1 — Public feed (approved only, pinned first, 20 per page) and idea details page with discussion; cached with `use cache` + tag `ideas`
- [x] F2 — Accounts with Better Auth: sign up (username, email, password), log in by email or username, log out; role locked to MEMBER on sign-up (BR02); seed users log in with "password123"
- [x] F3 — Propose an idea (Zod validation, always PENDING), My Ideas (status, dates, counts, rejection reason), edit → back to review + unpinned, withdraw (pending/rejected deleted, approved archived). Browser tests: `npm run test:e2e` (Playwright + Edge)
- [x] F4 — Admin dashboard (/admin): status tabs with counts, approve, reject with required reason, pin/unpin (approved only), archive/restore; admin role checked on the server for every action (tested with a replayed request)
- [x] F5 — Voting on the idea page: vote / remove vote with instant (optimistic) button, one vote per member (DB unique + skipDuplicates, tested with 5 simultaneous requests), approved ideas only (archived frozen)
- [x] F6 — Comments: post (approved ideas only), edit/delete own (BR08), admin deletes any; archived ideas frozen (BR15). Fixed: login check marked as request-time work (io()) so pages prerender cleanly
- [x] F7 — Search (case-insensitive, title + description, 300 ms debounce), category filter, recent/popular sort; all in the URL; pinned always first; approved only (BR04)
- [x] F8 — Profile: edit name, username (unique), bio; picture upload checked by file contents (JPEG/PNG/WebP, 2 MB) to Vercel Blob in production, public/uploads in dev; public profile /u/[username] with approved ideas only, no email
- [x] F9 — Offline banner; friendly error pages (error.tsx with Try again, global-error.tsx); every form keeps the typed text and shows a clear message when offline (votes roll back)
- [x] F10 — SEO and performance: link previews (Open Graph + generated image), canonical URLs, sitemap.xml (approved ideas only), robots.txt, noindex on private pages, security headers. Lighthouse (production build): performance 93–99, accessibility 100, best practices 100
- [x] Redesign — CSCC logo and colours (blue, ink black, yellow marker), bold display font, home hero + "How it works", click-spark effect
- [x] Admin visibility — pending count on the Admin button + home notice for admins
- [x] make-admin command — `npm run make-admin -- <username> [--remove]`, refuses removing the last admin
- [x] README — setup, test accounts, features and rules, tech choices
- [ ] Deployment — GitHub + Vercel + Neon
