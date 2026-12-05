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
| Real API wiring | ✅ Live — Public, Student, Agent (`/agent`, `/agent/profile`, `/agent/listings`, `/agent/listings/new`, `/agent/inquiries`, `/agent/contact-requests`, `/agent/billing`), and Admin (`/admin`, `/admin/verifications`, `/admin/listings`) wired via `lib/api.ts` |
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
- `/` — landing page with live `GET /api/v1/stats/public`
- `/sign-in`, `/sign-up` — Clerk authentication pages (`middleware.ts` protects `/onboarding`, `/match`, `/agent`, `/admin`)

**Student**
- `/discover` — live room discovery grid with filters and cursor pagination (`GET /api/v1/units`)
- `/units/[id]` — room detail and inquiry submission (`GET /api/v1/units/{id}`, `POST /api/v1/inquiries`)
- `/onboarding/student` — 3-step student onboarding (`GET/PUT /api/v1/me/profile`)
- `/match` — Match Studio with 1.5s polling, deterministic fallback banner, and follow-up chat (`POST /api/v1/matches/run`, `GET /api/v1/matches/runs/{id}`, `POST /api/v1/matches/runs/{id}/chat`)
- `/match/[bundleId]` — bundle detail and no-store contact reveal (`GET /api/v1/matches/{bundleId}`, `POST /api/v1/units/{id}/contact-request`)

**Agent**
- `/agent` — live KPIs, listing/quote quota meters, recent inquiries, and contact requests (`GET /api/v1/me/agent-profile`, `/agent/dashboard`, `/agent/quota`, `/agent/inquiries`, `/agent/contact-requests`)
- `/agent/profile` — REN verification status and consent-gated contact channel settings (`GET/PATCH /api/v1/me/agent-profile`)
- `/agent/listings` — agent listings table, inline details/photo edit, publish action, and `402` quota modal (`GET /api/v1/agent/units`, `PATCH /api/v1/units/{id}`, `POST /api/v1/units/{id}/photos`, `POST /api/v1/units/{id}/publish`)
- `/agent/listings/new` — 3-step property/unit wizard with unsigned Cloudinary uploader and publish flow (`POST /api/v1/properties`, `POST /api/v1/units`, `POST /api/v1/units/{id}/photos`, `POST /api/v1/units/{id}/publish`)
- `/agent/inquiries` — live student inquiries inbox and `QuoteSheet` (`GET /api/v1/agent/inquiries`, `POST /api/v1/inquiries/{id}/quotes`)
- `/agent/contact-requests` — student contact reveal inbox with call/WhatsApp links and status actions (`GET /api/v1/agent/contact-requests`, `POST /api/v1/agent/contact-requests/{id}/status`)
- `/agent/billing` — live plan limits and quote allowance (`GET /api/v1/billing/plan`, `GET /api/v1/agent/quota`)

**Admin**
- `/admin` — live pending verification count, verified agents count, and moderation overview
- `/admin/verifications` — approve/reject REN agent verifications (`GET/PATCH /api/v1/admin/verifications`)
- `/admin/listings` — publish, pause, and archive moderation actions (`GET/PATCH /api/v1/admin/listings`)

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
- [x] Student onboarding (`/onboarding/student`)
- [x] Match Studio (`/match`) with run polling
- [x] Bundle detail (`/match/[bundleId]`)
- [x] Unit detail (`/units/[id]`)
- [ ] Inbox (`/inbox/[threadId]`)
- [x] Sign-in route (Clerk) and `middleware.ts` route guards
- [ ] Agent onboarding / profile and verification
- [ ] Replace remaining agent/admin mock data with real API calls through `lib/api.ts`

### Quality & ops
- [x] API client, match helper, and Zod schema unit tests (`node --test apps/web/lib/*.test.ts`)
- [ ] CI (lint, type-check, test, build)
- [ ] Deployment (Vercel web, Render API)
- [ ] Resolve `npm audit` findings (8 reported: 1 moderate, 7 high)

---

## Documentation

- [`RentAja-Product-Documentation.md`](./RentAja-Product-Documentation.md) — product overview
- [`RentAja-Tech-and-Wireframes.md`](./RentAja-Tech-and-Wireframes.md) — architecture, data model, API contract
- [`3-Day-Build-Plan.md`](./3-Day-Build-Plan.md) — delivery plan and work allocation
- [`docs/design/rentaja_ui_student/`](./docs/design/rentaja_ui_student) — student UI design exports
