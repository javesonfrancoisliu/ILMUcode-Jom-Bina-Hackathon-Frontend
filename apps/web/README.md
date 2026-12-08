# @rentaja/web

Next.js 15 web application for **Rent Aja**, Malaysia's AI-powered student accommodation and compatible housemate matching platform.

For the full product overview, Backend API, and AWS Serverless production scalability roadmap, see:
- [Root Frontend README](../../README.md)
- [Backend Repository](https://github.com/javesonfrancoisliu/ILMUcode-Jom-Bina-Hackathon-Backend)
- [Live Web Demo](https://rentaja-web.vercel.app)

---

## Quick Start

```bash
npm install
cp .env.example .env.local
# configure Clerk, Cloudinary, and API URL in .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables

Create `apps/web/.env.local` from [`apps/web/.env.example`](.env.example):

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key
CLERK_SECRET_KEY=your_secret_key
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

---

## App Structure

- `app/(public)/` - Landing page (`/`) and Clerk sign-in / sign-up routes
- `app/(student)/` - Room discovery (`/discover`), room detail + compatible roommates (`/units/[id]`), onboarding (`/onboarding`, `/onboarding/student`), AI Match Studio (`/match`, `/match/[bundleId]`), and student inbox (`/inbox`)
- `app/(agent)/agent/` - Agent dashboard, REN verification profile, 3-step property/unit wizard (`/agent/listings/new`), listings table, inquiry inbox + `QuoteSheet`, contact requests, and billing allowance
- `app/(admin)/admin/` - Admin overview, REN verification approvals (`/admin/verifications`), and listing moderation (`/admin/listings`)
- `components/` - Feature UI (`listing`, `match`, `agent`, `admin`, `contact`, `student`, `auth`, `layout`) + shared `ui` primitives
- `lib/` - Typed API client (`api.ts`), TanStack Query keys (`queries.ts`), Zod schemas (`schemas.ts`), RBAC role/gate helpers (`auth.ts`), label/preference normalizers (`labels.ts`, `student-prefs.ts`, `agent-helpers.ts`), and unit tests (`*.test.ts`)

---

## Tech Stack

- **Framework & UI:** Next.js 15 (App Router), React 18, TypeScript 5, Tailwind CSS, shadcn/ui (`@radix-ui`), Lucide React, Recharts
- **Data & Validation:** TanStack Query v5, React Hook Form, Zod
- **Auth & Uploads:** Clerk (`@clerk/nextjs` Bearer JWTs via `middleware.ts` + `RoleGate`), Cloudinary unsigned uploads

---

## Quality Checks

```bash
npm run type-check
npm run lint
npm run build
node --test lib/*.test.ts
```
