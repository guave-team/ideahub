# IdeaHub · CSCC

The idea platform of the CSCC club. Members **propose** ideas (projects, events, improvements), the **admin reviews** them, and the community **votes and discusses** the approved ones.

Built from the specification `IdeaHub_CSCC.pdf` (4 tables, business rules BR01–BR15, 10 acceptance criteria).

![Home page](docs/screenshots/home.png)

| Idea page | Admin dashboard | Mobile |
|---|---|---|
| ![Idea page](docs/screenshots/idea.png) | ![Admin dashboard](docs/screenshots/admin.png) | ![Mobile](docs/screenshots/mobile.png) |

---

## Features

| Who | Can do |
|---|---|
| **Visitor** (not logged in) | Browse approved ideas, search, filter by category, sort by recent or popular, read discussions and public profiles |
| **Member** (after sign-up) | + propose ideas, follow them in *My ideas*, edit or withdraw them, vote, comment, edit their profile and picture |
| **Admin** | + approve or reject (with a reason) pending ideas, pin, archive or restore ideas, delete any comment |

How the specification's business rules are applied:

| Rule | How it is applied |
|---|---|
| BR01: unique username and email | Database unique constraints (case-insensitive) |
| BR02: new accounts are members | The role can never come from a form. Admins are named with `npm run make-admin` |
| BR03: new ideas start as *pending* | The server sets the status, never the form |
| BR04: only approved ideas are public | Feed, search, profiles and sitemap all filter on `APPROVED` |
| BR05: log in to vote or comment | Checked on the server for every action |
| BR06/BR07: one vote per member, can be removed | Database unique key on (user, idea). Tested with 5 simultaneous votes |
| BR08: members edit or delete their own comments | Ownership checked inside the database query |
| BR09: only admins review | The role is re-checked on the server for every admin action |
| BR10/BR11: pin approved ideas only, pinned first | Database CHECK constraint plus feed ordering |
| BR12: a rejection needs a reason | Form validation plus a database CHECK constraint |
| BR13/BR14: authors edit their ideas, which then go back to review | Every edit sets the idea back to *pending* (and unpinned) |
| BR15: archived ideas are frozen | No votes, comments or edits on archived ideas |

Also included:
- **Offline detection:** a banner, and forms keep the typed text.
- **Friendly error pages.**
- **SEO:** link previews, sitemap, robots.txt.
- **Security headers.**
- **Accessible design:** Lighthouse accessibility 100.

---

## Tech stack and why

| Part | Tool | Why this one |
|---|---|---|
| Website + server | **Next.js 16** (React 19) | One project for pages *and* server logic, so there's no separate API to build. Server code (database, secrets) never reaches the browser. Fast pages thanks to prerendering and caching |
| Language | **TypeScript** | Types are checked before the code runs, which catches mistakes early |
| Database | **PostgreSQL** | Relational data (users → ideas → votes/comments), plus constraints that enforce the rules even if the code has a bug |
| Database access | **Prisma 7** | Typed queries and versioned migrations (the database history is in `prisma/migrations`) |
| Accounts | **Better Auth** | Secure password hashing (scrypt), sessions in the database, login by email *or* username |
| Validation | **Zod** | The same rules check every form on the server |
| Design | **Tailwind CSS + shadcn/ui** | Accessible ready-made components, with the CSCC colours and logo |
| Pictures | **Vercel Blob** | Profile pictures in production (checked by file content, 2 MB max) |
| Tests | **Playwright** | 31 tests that use the site like a real person in a real browser |
| Hosting | **Vercel + Neon** | Free plans, automatic deployment from GitHub, PostgreSQL in the cloud |

---

## Run it on your computer

You need **Node.js 20 or newer** (`node -v`) and **Git**.

```bash
git clone <repository-url>
cd ideahub
npm install                 # installs the packages and generates the database client
cp .env.example .env        # then fill in .env (see below)
npm run db:start            # starts a local PostgreSQL database (Prisma Dev)
npx prisma dev ls           # shows the database URLs: copy them into .env
npm run db:migrate          # creates the tables
npm run db:seed             # adds the example data from the PDF
npm run dev                 # opens the site at http://localhost:3000
```

In `.env`:
- Set `DATABASE_URL` and `SHADOW_DATABASE_URL` to the two URLs shown by `npx prisma dev ls`.
- Set `BETTER_AUTH_SECRET` to a long random string. You can generate one with `npx @better-auth/cli secret`.
- Keep `BETTER_AUTH_URL="http://localhost:3000"`.

### Test accounts (local example data only)

| Username | Password | Role |
|---|---|---|
| `admin` | `password123` | Admin |
| `ahmed` | `password123` | Member |
| `sara` | `password123` | Member |

The admin finds pending ideas under **Admin** in the top bar. The button shows how many ideas are waiting.

### Useful commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the site in development mode |
| `npm run build` then `npm start` | Build and run the production version |
| `npm run test:e2e` | Run the 31 browser tests (uses Microsoft Edge, takes a few minutes) |
| `npm run lint` | Check the code style |
| `npm run db:seed` | Reset the local database to the example data (**deletes everything**; refused in production) |
| `npm run db:studio` | Open a visual editor for the database |
| `npm run make-admin -- <username>` | Make a member an admin (add `--remove` to undo). Refuses to remove the last admin |

---

## Project structure

```
prisma/
  schema.prisma      the 4 tables of the PDF (+ login tables)
  migrations/        database history, including the rule checks
  seed.ts            example data from the PDF
src/
  app/               pages: one folder = one web address (/admin, /profile, /ideas/[id]…)
  components/        reusable pieces (idea card, forms, header…)
  server/            server-only code: business rules, database queries, login
  lib/               shared helpers: validation (Zod), formatting
scripts/make-admin.ts
tests/e2e/           browser tests (Playwright)
docs/                plan and screenshots
```

**Where the rules live:** `src/server/ideas/rules.ts` describes the life of an idea (who can move it from which status to which status). The database constraints in `prisma/migrations` back it up.

---

## Security notes

- Passwords are hashed with scrypt and never stored in plain text.
- Secrets live only in `.env`, which is never committed.
- The browser never talks to the database. Every action is checked again on the server: login, role, ownership and status.
- Public pages are cached. Private data (your votes, your ideas) is never cached.
- Uploaded pictures are checked by their real content, not their file name.
