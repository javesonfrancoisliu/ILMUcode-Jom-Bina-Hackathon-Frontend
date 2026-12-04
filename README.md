# RentAja — ILMUcode Jom Bina Hackathon

Student accommodation marketplace. This repository contains the **frontend** (Next.js 15 + TypeScript + Tailwind CSS + shadcn/ui) built for the ILMUcode Jom Bina hackathon.

> Find the room. Find the roommate. Get the agent.

---

## Current status

| Area | State |
|---|---|
| Frontend scaffold | ✅ Done — route groups, design tokens, shared components |
| Type-check (`tsc --noEmit`) | ✅ Passing |
| Production build (`next build`) | ✅ Passing (all routes prerender) |
| Dev server | ✅ `npm run dev` → http://localhost:3000 |
| Real API wiring | ⏳ Pending — pages currently use mock data |
| Backend (`apps/api`) | ⏳ Not in this repository yet |

---

## Repository structure

```text
.
├─ apps/
│  └─ web/                     # Next.js frontend
│     ├─ app/
│     │  ├─ layout.tsx         # root layout
│     │  ├─ (public)/page.tsx          → /
│     │  ├─ (student)/discover/        → /discover
│     │  ├─ (agent)/agent/             → /agent, listings, inquiries, …
│     │  └─ (admin)/admin/             → /admin, verifications, listings
│     ├─ components/           # ui, layout, agent, admin, contact, listing
│     └─ lib/                  # api, auth, queries, schemas, utils
├─ docs/
│  └─ design/
│     └─ rentaja_ui_student/   # student UI design exports (HTML/SVG mockups)
├─ RentAja-Product-Documentation.md
├─ RentAja-Tech-and-Wireframes.md
├─ 3-Day-Build-Plan.md
└─ README.md
```

The `(public)`, `(student)`, `(agent)`, `(admin)` folders are Next.js **route groups** — the parentheses do not appear in the URL.

---

## Getting started

```bash
cd apps/web
npm install
npm run dev        # http://localhost:3000

# other scripts
npm run build      # production build
npm run type-check # TypeScript check
npm run lint       # ESLint
```

### Environment variables

Create `apps/web/.env.local` (see `apps/web/.env.example`):

```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_key
CLERK_SECRET_KEY=your_secret
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_preset
```

---

## Implemented (frontend)

**Public**
- `/` — landing page

**Student**
- `/discover` — room discovery grid

**Agent**
- `/agent` — dashboard
- `/agent/listings` — listings table
- `/agent/listings/new` — listing wizard
- `/agent/inquiries` — inquiries & quotes
- `/agent/contact-requests` — contact inbox
- `/agent/billing` — plans & upgrade

**Admin**
- `/admin` — dashboard
- `/admin/verifications` — agent verification queue
- `/admin/listings` — flagged listing moderation

Shared: `AppShell`, shadcn/ui primitives, design tokens (`tailwind.config.ts`), and `lib/api.ts` / `lib/queries.ts` / `lib/schemas.ts` helpers.

---

## Pending requirements

### Backend / platform
- [ ] FastAPI service under `apps/api` (currently absent from this repository)
- [ ] PostgreSQL schema, Alembic migrations, and seed script
- [ ] Auth: Clerk JWT verification (Bearer token, no cookies) and `users` resolution
- [ ] Units / properties CRUD, photo upload (Cloudinary), publish + quota (402)
- [ ] Match run service (rules-only first, then DeepSeek tool loop with fallback)
- [ ] Inquiries, quotes, and credit ledger
- [ ] Contact-request reveal gating (30-day cooldown, daily cap)
- [ ] Billing (Stripe test) and email notifications (Resend)
- [ ] Admin verification / moderation endpoints and audit log

### Frontend
- [ ] Student onboarding (`/onboarding/student`)
- [ ] Match Studio (`/match`) with run polling
- [ ] Bundle detail (`/match/[bundleId]`)
- [ ] Unit detail (`/units/[id]`)
- [ ] Inbox (`/inbox/[threadId]`)
- [ ] Sign-in route (Clerk) and `middleware.ts` route guards
- [ ] Agent onboarding / profile and verification
- [ ] Replace mock data with real API calls through `lib/api.ts`

### Quality & ops
- [ ] Unit / integration tests
- [ ] CI (lint, type-check, test, build)
- [ ] Deployment (Vercel web, Render API)
- [ ] Resolve `npm audit` findings (8 reported: 1 moderate, 7 high)

---

## Documentation

- [`RentAja-Product-Documentation.md`](./RentAja-Product-Documentation.md) — product overview
- [`RentAja-Tech-and-Wireframes.md`](./RentAja-Tech-and-Wireframes.md) — architecture, data model, API contract
- [`3-Day-Build-Plan.md`](./3-Day-Build-Plan.md) — delivery plan and work allocation
- [`docs/design/rentaja_ui_student/`](./docs/design/rentaja_ui_student) — student UI design exports
