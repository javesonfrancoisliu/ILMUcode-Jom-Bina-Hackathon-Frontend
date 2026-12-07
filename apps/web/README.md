# RentAja Frontend

Student accommodation marketplace frontend built with Next.js 15, TypeScript, Tailwind CSS, and shadcn/ui.

## 🚀 Quick Start

### Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Create a `.env.local` file:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_key
CLERK_SECRET_KEY=your_secret
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_preset
```

## 📁 Project Structure

- `app/` - Next.js App Router pages and layouts
  - `(public)/` - Public pages (landing, auth)
  - `(student)/` - Student authenticated pages (P3 owns)
  - `(agent)/` - Agent dashboard and tools (P4 owns)
  - `(admin)/` - Admin console (P4 owns)
- `components/` - React components
  - `ui/` - Base shadcn/ui primitives
  - `auth/` - Auth frames, status button, and `RoleGate` RBAC guard
  - `layout/` - Navigation and shells
  - `agent/` - Agent-specific components
  - `admin/` - Admin-specific components
  - `contact/` - Contact request components
  - `listing/` - Listing components and `PhotoGalleryLightbox`
- `lib/` - Utilities and helpers
  - `api.ts` - API client (P3 owns)
  - `queries.ts` - TanStack Query keys (P3 owns)
  - `schemas.ts` - Zod validation schemas (P3 owns)
  - `auth.ts` - Auth helpers and role routing/authorization (`resolveRoleHome`, `isRoleAuthorized`) (P3 owns)
  - `labels.ts` - Human-readable label formatters (`formatAmenityLabel`, `formatRoomTypeLabel`, `formatStatusLabel`, `formatBreakdownLabel`)
  - `student-prefs.ts` - Student onboarding preference normalizers, budget/commute validators, and gender preservation
  - `utils.ts` - Utility functions (`parseMoney`, `parseStrictInt`, money/date formatting)

## 🎨 Design Tokens

All styling uses Tailwind CSS with RentAja brand tokens:

- **Colours:** Navy, Blue, Teal, Amber
- **Typography:** Manrope (headings), Inter (body)
- **Spacing:** 8px grid system
- **Rounded:** 8px–16px per component type

See `tailwind.config.ts` for the full token system.

## 📱 Responsive Breakpoints

- **Mobile:** 320–767px (single column)
- **Tablet:** 768–1023px (two columns)
- **Desktop:** 1024–1439px (full layout)
- **Large:** 1440px+ (max content width)

## 🔧 Key Technologies

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **Forms:** React Hook Form + Zod
- **Data Fetching:** TanStack Query
- **Icons:** Lucide React
- **Auth:** Clerk
- **UI Components:** @radix-ui

## 📋 Pages

### Public
- `/` - Landing page with live stats strip
- `/sign-in`, `/sign-up` - Clerk auth routes (`middleware.ts` protects `/onboarding`, `/match`, `/agent`, `/admin`)

### Agent (P4 owns)
- `/agent` - Live dashboard (`GET /api/v1/agent/dashboard`, `/agent/quota`, `/agent/inquiries`, `/agent/contact-requests`)
- `/agent/profile` - REN verification badge and contact preferences (`GET/PATCH /api/v1/me/agent-profile`)
- `/agent/listings` - Listings table, edit/photo upload modal, and publish `402` quota modal (`GET /api/v1/agent/units`, `PATCH /api/v1/units/{id}`, `POST /api/v1/units/{id}/publish`)
- `/agent/listings/new` - 3-step create listing wizard with OpenStreetMap/Photon search & GPS reverse lookup (`GET /api/v1/geocode/search`, `GET /api/v1/geocode/reverse`), campus coordinate+address presets (`GET /api/v1/universities`), Step 1/2 `PATCH` draft recovery, and Cloudinary unsigned uploader
- `/agent/inquiries` - Inquiries, reply thread & `QuoteSheet` (`GET /api/v1/agent/inquiries`, `POST /api/v1/inquiries/{id}/messages`, `POST /api/v1/inquiries/{id}/quotes`)
- `/agent/contact-requests` - Contact inbox (`GET /api/v1/agent/contact-requests`, `POST /api/v1/agent/contact-requests/{id}/status`)
- `/agent/billing` - Live plan allowance (`GET /api/v1/billing/plan`)

### Admin (P4 owns)
- `/admin` - Admin overview and quick moderation queue
- `/admin/verifications` - Agent verification queue (`GET/PATCH /api/v1/admin/verifications`)
- `/admin/listings` - Listing moderation actions (`GET/PATCH /api/v1/admin/listings`)

### Student (P3 owns)
- `/discover` - Browse and filter live rooms (`GET /api/v1/units`)
- `/units/[id]` - Room detail, unit-scoped compatible roommates section & breakdown dialog, direct `ContactRevealSheet` for students, honest link to Match Studio, and duplicate-safe student inquiry panel (`GET /api/v1/units/{id}`, `GET /api/v1/units/{id}/roommates`, `GET/POST /api/v1/units/{id}/contact-request`, `GET/POST /api/v1/inquiries`)
- `/onboarding` - Initial sign-up role chooser (auto-redirects once `role_locked`, `POST /api/v1/me/role` -> `/onboarding/student` or `/agent/profile`)
- `/onboarding/student` - 3-step profile onboarding (`GET/PUT /api/v1/me/profile`, nullable `full_name`, phone, own gender, nationality, race with `Prefer not to say`, capitalized preset + custom languages/hobbies chips, partial draft saving, searchable `/api/v1/universities` picker, today+ move-in date & `commute_max_minutes` validation)
- `/match` - AI-powered Match Studio with automatic Postgres cache resume/invalidation and 1.5s polling and follow-up chat
- `/match/[bundleId]` - Bundle detail and no-store agent contact reveal
- `/inbox` - Student inquiries, reply thread & received quotes inbox (`GET /api/v1/inquiries`, `POST /api/v1/inquiries/{id}/messages`)

## 🤝 Collaboration

**P3 owns:**
- `lib/api.ts`
- `lib/queries.ts`
- `lib/schemas.ts`
- `lib/auth.ts`
- `middleware.ts`
- Student pages and navigation

**P4 owns:**
- `tailwind.config.ts`
- `components/ui/*`
- `components/layout/AppShell.tsx`
- Agent and admin pages
- Design system implementation

## 🧪 Testing

```bash
npm run build      # Production build
npm run lint       # ESLint
npm run type-check # TypeScript check
node --test lib/api.test.ts lib/auth.test.ts lib/schemas.test.ts lib/match-helpers.test.ts lib/agent-helpers.test.ts lib/universities.test.ts lib/labels.test.ts lib/student-prefs.test.ts lib/unit-inquiry.test.ts # API, auth, schema, label, and helper unit tests
```

## 📚 Documentation

See root-level documentation:
- `RentAja-Product-Documentation.md` - Product overview
- `RentAja-Tech-and-Wireframes.md` - Technical architecture
- `3-Day-Build-Plan.md` - Development timeline
- `P4-FRONTEND-IMPLEMENTATION-PLAN.md` - P4 implementation guide

---

**Built for the RentAja hackathon in 3 days. 🚀**
