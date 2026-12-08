# Rent Aja - Frontend Web Application

> Malaysia's first AI-powered agentic matching platform for compatible student housemates and verified accommodation.

- **Frontend Repository:** [ILMUcode-Jom-Bina-Hackathon-Frontend](https://github.com/javesonfrancoisliu/ILMUcode-Jom-Bina-Hackathon-Frontend)
- **Backend Repository:** [ILMUcode-Jom-Bina-Hackathon-Backend](https://github.com/javesonfrancoisliu/ILMUcode-Jom-Bina-Hackathon-Backend)
- **Live Production Demo:** [rentaja-web.vercel.app](https://rentaja-web.vercel.app)

---

## About Rent Aja

**Rent Aja** is Malaysia's first AI-powered agentic matching platform designed to help students find compatible housemates and secure suitable accommodation together.

With over **1.26 million** students across universities, polytechnics, and community colleges, and an estimated **47.1%** experiencing roommate conflicts, nearly **590,000** students face challenges in finding a compatible living environment. Rent Aja addresses this problem by intelligently analyzing lifestyle preferences, budgets, living habits, location requirements, and housing needs to match students with like-minded housemates and accommodation that best fits their collective preferences. By reducing compatibility issues and minimizing the risk of unsuitable housing choices, Rent Aja creates a smarter, more reliable, and stress-free student housing experience, helping students find not just a room, but the right people to live with.

Rent Aja provides a comprehensive ecosystem for both students and property agents through a wide range of intelligent features:
- **Students:** Role-locked onboarding (`student` / `agent`), searchable Malaysian campus selector, lifestyle & affinity onboarding (with privacy-first optional fields), unit discovery with filters & gallery lightbox, unit-scoped compatible roommate cards with score breakdown dialogs, AI **Match Studio** generating curated unit + housemate bundles with compatibility explanations, AI-assisted follow-up match chat, inquiry & quote inbox threads, and verified agent contact reveals.
- **Property Agents:** Verified agent onboarding (REN number & consent-gated channels), 3-step property/unit wizard with OpenStreetMap/Photon geocoding & Cloudinary image uploads, listings management with publish quota tracking (`402` quota guardrails), inquiry inbox with `QuoteSheet` builder, and contact-request inbox.
- **Platform Admins:** Dedicated admin console for agent REN verification approvals and listing moderation, backed by server-side RBAC, validation guardrails, and anti-abuse cooldowns.

---

## Live Architecture & Tech Stack

### Hackathon MVP Stack (Live)

| Layer | Technology | Role |
|---|---|---|
| **Web Framework** | Next.js 15 (App Router), React 18, TypeScript 5 | Multi-role route groups `(public)`, `(student)`, `(agent)`, `(admin)` |
| **UI & Styling** | Tailwind CSS, shadcn/ui (`@radix-ui`), Lucide React, Recharts | Responsive mobile-first layouts, accessible dialogs, and agent charts |
| **State & Validation** | TanStack Query v5, React Hook Form, Zod | Typed API caching, optimistic updates, client/server contract safety |
| **Auth & Media** | Clerk (`@clerk/nextjs`), Cloudinary unsigned upload | Bearer JWT authentication (`middleware.ts` + `RoleGate`), room photo hosting |
| **Backend API & AI** | FastAPI + PostgreSQL 16 (Render), ILMU (`ilmu-glm-5.3`) / DeepSeek fallback | Lives in [ILMUcode-Jom-Bina-Hackathon-Backend](https://github.com/javesonfrancoisliu/ILMUcode-Jom-Bina-Hackathon-Backend) |
| **Deployment** | Vercel (`rentaja-web.vercel.app`) + Render | Live end-to-end deployment |

---

## Production Architecture & Scalability Roadmap

To move beyond hackathon scale into high availability across campuses and borders, Rent Aja is designed to run on a **fully serverless AWS production architecture**:

```mermaid
flowchart LR
    Client["Next.js Web App"] -->|"HTTPS"| CloudFront["Amazon CloudFront + WAF"]
    CloudFront -->|"Static Assets & Listing Media"| S3["Amazon S3 (OAC)"]
    Client -->|"Campus SSO / OIDC"| Cognito["Amazon Cognito"]
    CloudFront -->|"Bearer JWT API Calls"| APIGW["Amazon API Gateway"]
    APIGW -->|"FastAPI / Serverless Compute"| Lambda["AWS Lambda"]
    Lambda -->|"Single-Table / GSI + TransactWriteItems"| DDB[("Amazon DynamoDB")]
    Lambda -->|"Async Match Tasks"| SQS["Amazon SQS"]
    SQS -->|"AI Matching & Chat"| Bedrock["Amazon Bedrock (Guardrails)"]
```

### Target AWS Serverless Production Stack

| Layer | MVP Today | Production AWS Target | Scalability Advantage |
|---|---|---|---|
| **CDN & Web Hosting** | Vercel + Cloudinary | **Amazon CloudFront + Amazon S3** (+ WAF) | Global edge PoPs, private buckets via OAC, direct presigned photo uploads |
| **Identity & RBAC** | Clerk JWT (`student`, `agent`, `admin`) | **Amazon Cognito** | Native API Gateway authorizers + seamless university `.edu` SAML/OIDC SSO |
| **Backend Compute** | Render Python service | **API Gateway + AWS Lambda** (+ SQS) | Scale-to-zero economics, zero cold-sleep gaps, automatic semester-intake concurrency |
| **Database** | Render PostgreSQL 16 | **Amazon DynamoDB** | Single-digit millisecond queries, On-Demand scaling, `TransactWriteItems` atomic quotas |
| **AI Reasoning** | External LLM APIs | **Amazon Bedrock** + Guardrails | Enterprise IAM security, regional residency, enforced privacy & PII guardrails |

### Expansion Stages: Uni -> City -> Region -> Worldwide

1. **Stage 1 - Single University Pilot (Live Today):** Curated campus catalog, verified REN agent workflows, rules-validated AI bundle matching, and unit-scoped roommate discovery running live on Vercel + Render.
2. **Stage 2 - Citywide & National Multi-University (Malaysia):** Integrate `.edu.my` identity federation in **Amazon Cognito**, shard **DynamoDB** by `CAMPUS#<id>` and `CITY#<id>` GSIs for sub-10ms searches, and absorb peak semester photo uploads on **S3 + CloudFront**.
3. **Stage 3 - Regional Southeast Asia:** Localize currencies, tenancy policies, and commuter distances across ASEAN university hubs using **Amazon Bedrock** regional endpoints and asynchronous **SQS** match pipelines.
4. **Stage 4 - Worldwide Multi-Region:** Deploy **DynamoDB Global Tables**, Route 53 latency-based routing, and edge **CloudFront** delivery alongside region-pinned **Bedrock** guardrails to meet PDPA/GDPR compliance globally.

---

## Implemented Routes & Features

### Public
- `/` - Product landing page with live marketplace metrics (`GET /api/v1/stats/public`)
- `/discover` - Published room discovery grid with campus/budget/room filters and cursor pagination (`GET /api/v1/units`)
- `/units/[id]` - Listing detail, photo lightbox, unit-scoped compatible roommates grid + score breakdown dialog (`GET /api/v1/units/{id}/roommates`), student inquiry thread, and verified agent contact reveal
- `/sign-in`, `/sign-up` - Clerk auth routes protected via `middleware.ts`

### Student
- `/onboarding` & `/onboarding/student` - Persistent role gate (`POST /api/v1/me/role`) and 3-step profile wizard with university picker, budget/move-in rules, lifestyle habits, and privacy-safe affinity preferences
- `/match` - AI **Match Studio** with live polling, curated unit + roommate bundles, deterministic fallback resilience, and follow-up match chat
- `/match/[bundleId]` - Bundle breakdown and consent-gated, cooldown-enforced agent contact reveal
- `/inbox` - Student inquiry threads and received agent quotes

### Agent
- `/agent` - KPI overview, listing/quote quota meters, recent inquiries, and contact requests
- `/agent/profile` - REN verification badge and consent toggles for contact channels
- `/agent/listings` & `/agent/listings/new` - 3-step property/unit wizard with OpenStreetMap/Photon search, campus coordinates, Cloudinary photo uploader, inline edits, and `402` publish quota guardrails
- `/agent/inquiries` - Student inquiry replies and `QuoteSheet` builder
- `/agent/contact-requests` - Revealed contact request status workflow
- `/agent/billing` - Live plan quota and allowance summary

### Admin
- `/admin`, `/admin/verifications`, `/admin/listings` - Live agent REN verification queue and listing moderation actions

---

## Repository Structure

```text
.
├─ apps/
│  └─ web/                     # Next.js 15 App Router web client
│     ├─ app/
│     │  ├─ layout.tsx
│     │  ├─ icon.svg
│     │  ├─ (public)/          # /, /sign-in, /sign-up
│     │  ├─ (student)/         # /discover, /units/[id], /onboarding, /match, /inbox
│     │  ├─ (agent)/agent/     # /agent, /profile, /listings, /inquiries, /contact-requests, /billing
│     │  └─ (admin)/admin/     # /admin, /verifications, /listings
│     ├─ components/           # ui, auth, layout, listing, match, agent, admin, contact, student
│     └─ lib/                  # api client, TanStack queries, Zod schemas, auth, labels, unit tests
├─ docs/design/                # UI design system & HTML/SVG reference exports
├─ RentAja-Product-Documentation.md
├─ RentAja-Tech-and-Wireframes.md
├─ 3-Day-Build-Plan.md
└─ README.md
```

---

## Quick Start

```bash
cd apps/web
npm install
cp .env.example .env.local
# populate .env.local (see Environment Variables below)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To point locally at the Backend API, start [ILMUcode-Jom-Bina-Hackathon-Backend](https://github.com/javesonfrancoisliu/ILMUcode-Jom-Bina-Hackathon-Backend) on `http://localhost:8000`.

### Environment Variables (`apps/web/.env.local`)

Only [`apps/web/.env.example`](apps/web/.env.example) is tracked; `.env*` files remain git-ignored.

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key
CLERK_SECRET_KEY=your_secret_key
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

---

## Verification & Tests

```bash
npm --prefix apps/web run type-check
npm --prefix apps/web run lint
npm --prefix apps/web run build
node --test apps/web/lib/*.test.ts
```

All unit tests (`apps/web/lib/*.test.ts`), ESLint rules, TypeScript checks, and production Next.js builds must pass before shipping changes.
