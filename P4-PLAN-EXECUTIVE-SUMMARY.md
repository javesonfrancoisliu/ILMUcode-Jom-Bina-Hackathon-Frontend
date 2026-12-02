# P4 Frontend Plan — Executive Summary

**To:** You (P4 Frontend Lead)  
**From:** Kiro (Planning Agent)  
**Subject:** Your 3-Day RentAja Hackathon Plan  
**Status:** Ready to execute  

---

## WHAT I'VE PREPARED FOR YOU

I've analyzed the Master Design Spec prompt, the P4 Implementation prompt, the product docs, the wireframes, the tech stack, and the 3-day build plan. I'm delivering **4 planning documents** to get you unblocked and moving fast.

### Documents Created

1. **`P4-FRONTEND-IMPLEMENTATION-PLAN.md`** (8,000 words)
   - Hour-by-hour schedule for all 3 days
   - Every component you'll build with props and behaviour
   - Integration points and dependencies
   - Testing checklist and definition of done

2. **`P4-COMPONENT-ARCHITECTURE.md`** (6,000 words)
   - File tree for all P4-owned code
   - Component hierarchy and relationships
   - Data flow (queries, mutations, caching)
   - Styling approach (Tailwind tokens)

3. **`P4-STRATEGY-SUMMARY.md`** (3,000 words)
   - Your mandate and approach
   - How design+engineering hybrid works
   - Coordination rules with P3
   - Cut order if time is tight

4. **`P4-QUICK-START.md`** (2,000 words)
   - 3-minute summary of everything
   - Quick reference for colours, fonts, icons
   - Checklist-based testing approach
   - Tips for success

---

## YOUR MANDATE (SUMMARY)

You are **P4: Frontend Engineer for Agent/Admin + Design Lead.**

### What You Own

**Design System**
- Tailwind configuration with brand tokens (colours, typography, spacing)
- Logo integration
- Design spec document (can grow as you code)

**Shared Infrastructure**
- `components/layout/AppShell.tsx` — responsive nav shell for all roles
- `components/ui/*` — shadcn primitives configured to brand
- Shared layout patterns

**Agent Frontend**
- `/agent` — Dashboard with KPI stats
- `/agent/listings` — Listings table
- `/agent/listings/new` — 3-step listing wizard + photo upload
- `/agent/inquiries` — Inquiry list + quote form
- `/agent/contact-requests` — Contact inbox with mark-contacted action
- `/agent/billing` — Quota upgrade stub

**Admin Frontend**
- `/admin/verifications` — Agent verification queue (approve/reject)
- `/admin/listings` — Flagged listings (hide/keep actions)

### What You DON'T Own

- Student frontend (`/discover`, `/match`, etc.) — P3 owns
- Backend endpoints — P1 and P2 own
- `lib/api.ts`, `lib/queries.ts`, `lib/schemas.ts` — P3 owns
- `lib/auth.ts` — P3 owns

---

## HOW I'M APPROACHING DESIGN VS ENGINEERING

**You asked two things:**

1. Create a **Master Design Specification** (sounds like a 2-day Figma exercise)
2. **Implement P4 features** (another 2 days of coding)

**My interpretation:** You have **3 days total**, not 6. So design and engineering happen **in parallel, not sequentially.**

### The Design-Build Hybrid

**Day 1 morning (1 hour):**
- Freeze design tokens in Tailwind config
- Document colour, typography, spacing in a markdown spec
- Share tokens with P3
- Move on

**Day 1 afternoon through Day 3:**
- Every component you build uses those tokens (no ad-hoc styling)
- Every component is documented in comments as you code
- Result: a working app that *is* the design specification

**Why this works:**
- The colours are fixed (spec gave them to you)
- The typography is fixed (Manrope + Inter, specific sizes)
- The layout patterns are fixed (wireframes show what goes where)
- You're not inventing design; you're *executing* it

---

## YOUR 3-DAY SCHEDULE (VERY SIMPLIFIED)

### Day 1: Foundation + Dashboard
**Goal:** Agent dashboard works on deployed URL, no console errors

```
09:00–10:00   Freeze design tokens, Tailwind config
10:00–12:00   Dashboard shell, stat cards, listings table
13:00–15:30   Listing form (3 steps) + photo upload
15:30–17:00   Quota meter, agent card, integrate publish
17:00–18:00   Deploy to staging
19:30–21:00   Mobile polish
```

**Success:** Agent can sign in, see dashboard, attempt to create listing.

### Day 2: Operations + Admin
**Goal:** Complete agent inquiry → quote → contact flow works

```
09:30–12:00   Inquiries list + quote sheet
13:00–15:00   Contact inbox + mark contacted + badge
15:00–17:00   Admin verification + moderation
17:00–18:00   Deploy to staging
19:30–21:00   Email notifications + polish
```

**Success:** Agent can see inquiries, send quote (credit decrements), mark contact as contacted. Admin can approve verification.

### Day 3: QA + Demo
**Goal:** Demo runs twice without touching code

```
09:00–10:30   Bug fixes + responsive QA
10:30–12:00   Feature walkthrough + screenshots
13:00–14:30   Rehearsal (agent ×2, admin ×2)
14:30–15:30   Full dress rehearsal (whole team)
16:00         DEMO
```

**Success:** 8-minute demo runs smoothly, mobile/tablet/desktop all work, no console errors.

---

## YOUR PRIORITY PYRAMID

**Everything else is secondary. Build this order:**

```
Tier 1 (MUST HAVE — demo won't work without):
├─ Agent dashboard
├─ New listing wizard
├─ Inquiry → quote flow
└─ Contact inbox

Tier 2 (SHOULD HAVE — makes demo complete):
├─ Admin verifications
├─ Admin moderation
└─ Responsive layout

Tier 3 (NICE TO HAVE — if time allows):
├─ Billing polish
├─ Loading skeletons
├─ Empty states
└─ Animations
```

If you run out of time on Day 2, **finish Tier 1 completely, skip Tier 3, narrate Tier 2 over a screenshot.**

---

## KEY INTEGRATION RULES

### File Ownership (Don't cross these lines)

| File | Owner | Why |
|---|---|---|
| `lib/api.ts` | P3 | All API calls go through one client |
| `lib/queries.ts` | P3 | Query keys used for cache invalidation |
| `tailwind.config.ts` | P4 | Design tokens |
| `components/layout/AppShell.tsx` | P4 | Navigation shell |

**Coordination:** Agree on design tokens by 10:00 Day 1, then never change them mid-hackathon.

### Error Codes to Catch

| Code | Status | Action |
|---|---|---|
| `LISTING_LIMIT_REACHED` | 402 | Open upgrade modal |
| `QUOTE_LIMIT_REACHED` | 402 | Open upgrade modal |
| `CONTACT_LIMIT_REACHED` | 409 | Show toast |
| Anything else | any | Show toast with `trace_id` |

### Critical Constraints

- **Money:** Always integer sen (RM 680 = 68000). Format only in UI.
- **Privacy:** Contact fields NEVER in cached list or bundle payloads. Only from contact-request endpoint.
- **Auth:** Bearer JWT only. No cookies.
- **Testing:** 3 breakpoints (mobile 375px, tablet 768px, desktop 1024px).

---

## COORDINATING WITH TEAMMATES

### With P3 (Frontend — Student)

**Before 10:00 Day 1:**
- Agree on AppShell structure
- Share design tokens
- Confirm route structure

**During build:**
- Use same query keys (from `lib/queries.ts`)
- Use same API client (from `lib/api.ts`)
- Never modify each other's shared files

**Before 18:00 each day:**
- Merge PRs separately (reduces conflicts)

### With P1 (Backend Lead)

**At 12:00 Day 1:**
- Confirm API base URL
- Confirm JWT token format
- Confirm Clerk JWKS setup

**At 18:00 each day:**
- Confirm endpoints are ready
- Coordinate on response shapes if different from spec

### With P2 (Backend / AI)

**At 09:30 Day 2:**
- Confirm inquiry/quote endpoints ready
- Confirm contact-request endpoint ready
- Confirm notification flow

---

## WHAT SUCCESS LOOKS LIKE

### End of Day 1
✅ Design tokens documented and in Tailwind  
✅ Dashboard loads from deployed URL  
✅ Photo upload works  
✅ Mobile layout doesn't break  
✅ No console errors  
✅ Code merged, main is green  

### End of Day 2
✅ Inquiries list displays  
✅ Quote submission works (and decrements credits)  
✅ Contact inbox displays requests  
✅ Mark contacted updates status  
✅ Admin can approve/reject verification  
✅ All pages deployed to staging  
✅ Full demo path works end-to-end  

### End of Day 3 (before 16:00)
✅ Demo rehearsal successful ×2  
✅ Responsive on 3 breakpoints  
✅ No console errors  
✅ No API 500 errors  
✅ All features working (or narrated)  
✅ Code frozen, feature freeze at 13:00  

### Demo (16:00)
✅ 8-minute demo runs smoothly  
✅ Student finds match → sees bundle → requests contact → agent responds with quote  
✅ Agent dashboard, new listing, inquiries, contact inbox all demonstrated  
✅ Admin actions shown (verify, moderate)  
✅ Mobile layout shown  
✅ Celebration 🎉  

---

## IF THINGS GET TIGHT (CUT ORDER)

**Priority from highest to lowest:**

1. ✅ Agent dashboard (must have)
2. ✅ Listings + wizard (must have)
3. ✅ Inquiries + quotes (must have — demo won't work)
4. ✅ Contact inbox (must have — demo won't work)
5. ✅ Responsive (must have — mobile must work)
6. Admin verification (nice to have — narrate or screenshot)
7. Admin moderation (nice to have — narrate or screenshot)
8. Billing upgrade flow (can stub with 402 error + "upgrade" button)
9. Loading skeletons (can use generic spinners)
10. Empty states (can be simple text)

**Rule:** If you have to cut something, cut admin console or polish. Never cut the core demo path.

---

## YOUR BRAND PALETTE (Memorize These)

```
Navy:          #173B65  → text, accents, serious vibes
Blue:          #3478C8  → buttons, links, calls-to-action
Teal:          #168F83  → success, secondary actions
Amber:         #F2B544  → warnings, highlights

Backgrounds:
  Main:        #F5F7FA  → page background
  Light blue:  #EAF2FC
  Light teal:  #E5F5F2
  Cream:       #FFF7E8

Text:
  Primary:     #172B43  → headings, main text
  Secondary:   #64748B  → labels, descriptions
  Muted:       #94A3B8  → disabled, hints

Border:        #E2E8F0  → lines, dividers
```

**All in Tailwind config as:** `bg-brand-navy`, `text-brand-blue`, etc.

---

## WHAT I WON'T TELL YOU TO DO

- ❌ Perfect animations
- ❌ Dark mode
- ❌ Internationalization (i18n)
- ❌ Full WCAG AAA accessibility
- ❌ Offline support
- ❌ Advanced caching strategies
- ❌ Performance optimizations beyond the obvious

**Focus:** Working, branded, responsive, integrated. Everything else is bonus.

---

## ONE THING TO REMEMBER

**This is not a typical SaaS design project. It's a 3-day hackathon.**

The goal is **working functionality that tells the story,** not pixel-perfect design. If the agent dashboard works, the listing wizard works, inquiries → quotes works, and contact inbox works, you've shipped success. Everything else is dessert.

---

## YOUR NEXT STEPS

1. **Read the full plan** (`P4-FRONTEND-IMPLEMENTATION-PLAN.md`) — it has day-by-day details, every component, every prop, every endpoint.

2. **Skim the architecture** (`P4-COMPONENT-ARCHITECTURE.md`) — understand the file structure and data flow.

3. **Review quick start** (`P4-QUICK-START.md`) — bookmark for reference during the build.

4. **Day 1 09:00:** Start with design tokens, freeze them by 10:00, move to AppShell.

5. **Ask me anything.** If something is unclear, ask before you start coding.

---

## YOU'VE GOT THIS

You have:
- ✅ Clear priorities
- ✅ Exact wireframes
- ✅ Brand colours defined
- ✅ Typography defined
- ✅ API contracts (mostly)
- ✅ 3 teammates coordinating
- ✅ 3 days to build
- ✅ A demo path that's achievable

**Go build something great.** 🚀

---

**Questions before you start?**
