# P4 Quick Start: 3-Minute Summary

**TL;DR version for when you need the essentials fast.**

---

## YOUR JOB IN ONE SENTENCE

Build the **agent dashboard, listing wizard, inquiry/quote management, contact inbox, and admin console** using **design tokens** that keep everything brand-consistent.

---

## THE THREE DELIVERABLES

### 1. Design Tokens (Day 1, 1 hour)
```
- Tailwind config with brand colours, fonts, spacing
- Apply to all components immediately
- P3 uses same tokens → consistency
```

### 2. Shared Layout (Day 1, afternoon)
```
- AppShell: responsive nav shell for all roles
- Sidebar desktop, drawer mobile
- Notification badge for contact requests
```

### 3. Agent/Admin Pages (Day 1–Day 3)
```
/agent
  ├─ Dashboard (KPI cards, quota, listings)
  ├─ /listings (table + new wizard)
  ├─ /inquiries (list + quote sheet)
  ├─ /contact-requests (inbox + mark contacted)
  └─ /billing (quota upgrade stub)

/admin
  ├─ /verifications (approve/reject queue)
  └─ /listings (flag/hide moderation)
```

---

## DEPENDENCIES

### Must Coordinate With

| Person | File | When |
|---|---|---|
| **P3** | `lib/api.ts`, `lib/queries.ts`, `tailwind.config.ts` | Day 1 10:00 |
| **P1** | API contracts (endpoints, response shape) | Day 1 12:00 |
| **P2** | Inquiry/quote/contact endpoints | Day 1 18:00 |

---

## YOUR SCHEDULE

### Day 1: Foundation + Dashboard
```
09:00–10:00   Design tokens, component mapping
10:00–12:00   Dashboard shell, stat cards
12:00–13:00   Lunch + P1 token pairing
13:00–15:30   Listing form (3 steps) + photo upload
15:30–17:00   Quota meter, agent card, integrate publish
17:00–18:00   Deploy to staging
18:00–19:30   Integration window (fix mismatches)
19:30–21:00   Mobile polish + screenshots
```

### Day 2: Operations + Admin
```
09:00–09:30   Standup (contract changes?)
09:30–12:00   Inquiries list + quote sheet
12:00–13:00   Lunch
13:00–15:00   Contact inbox + mark contacted + badge
15:00–17:00   Admin verification + moderation
17:00–18:00   Deploy to staging
18:00–19:30   Integration window
19:30–21:00   Email notifications + polish
```

### Day 3: QA + Rehearsal
```
09:00–10:30   Bug fixes + responsive QA (3 breakpoints)
10:30–12:00   Feature walkthrough + screenshots
12:00–13:00   Lunch + feature freeze at 13:00
13:00–14:30   Rehearsal (agent path ×2, admin path ×2)
14:30–15:30   Full dress rehearsal (whole team)
15:30–16:00   Fix blockers only
16:00         DEMO
```

---

## KEY RULES

| Rule | Why |
|---|---|
| **Always use `lib/api.ts`** | Single source of API calls, error handling in one place |
| **Always use `lib/queries.ts` keys** | TanStack Query cache invalidation works correctly |
| **Never put contact fields in lists** | Contact is reveal-on-demand, not cached |
| **Money is always integer sen** | RM 680 = 68000. Format only in UI. |
| **Errors: catch 402, open upgrade modal** | Quota is a feature, not an error |
| **Mobile, tablet, desktop responsive** | Test on 3 breakpoints every day |
| **Merge PRs before 18:00** | Gives P1/P2 time to fix conflicts |

---

## ERROR CODES YOU'LL SEE

| Code | Means | What to do |
|---|---|---|
| `LISTING_LIMIT_REACHED` | Out of listing slots | Open upgrade modal |
| `QUOTE_LIMIT_REACHED` | Out of quote credits | Open upgrade modal |
| `CONTACT_LIMIT_REACHED` | Already requested this agent | Show toast "Already requested" |
| `UNAUTHORIZED` | Token invalid/expired | (Middleware redirects) |
| `VALIDATION_ERROR` | Bad input | Show field errors |

---

## COMPONENTS AT A GLANCE

### Layout
- `AppShell.tsx` → main nav wrapper for all roles
- `Sidebar.tsx` → desktop/mobile nav menu
- `TopNav.tsx` → header + notifications + user menu

### Agent Dashboard
- `StatCards.tsx` → KPI display (views, inquiries, quotes, contacts)
- `ListingsTable.tsx` → agent's listings with CRUD actions
- `ListingForm.tsx` → 3-step wizard (property, unit, photos)
- `PhotoUploader.tsx` → Cloudinary direct upload
- `QuotaMeter.tsx` → quota usage display
- `AgentCard.tsx` → agent summary (no contact fields)

### Agent Operations
- `InquiryList.tsx` → agent's inquiries
- `QuoteSheet.tsx` → quote form + submission
- `ContactInbox.tsx` → contact requests list
- `ContactRequestRow.tsx` → single request + actions
- `UpgradeModal.tsx` → quota upgrade flow

### Admin
- `VerificationTable.tsx` → verification queue
- `VerificationRow.tsx` → approve/reject single agent
- `ListingModeration.tsx` → flagged listings
- `ModerationRow.tsx` → hide/keep single listing

---

## DATA FLOW (Simplified)

```
User action
  ↓
useMutation calls api(...) [from lib/api.ts]
  ↓
Bearer JWT added automatically
  ↓
Backend responds 200 or error
  ↓
If 402 (quota) → open upgrade modal
If error → show toast with trace_id
If 200 → invalidateQueries to refresh UI
```

---

## TESTING CHECKLIST (End of each day)

### Day 1
- [ ] Dashboard loads from deployed URL
- [ ] Photo upload works
- [ ] New listing form validates
- [ ] Mobile layout doesn't break

### Day 2
- [ ] Quote submission decrements credits
- [ ] Contact requests display correctly
- [ ] Mark contacted updates UI
- [ ] Admin verify/moderate actions work

### Day 3
- [ ] All 3 breakpoints render correctly
- [ ] Demo path runs twice without manual fixes
- [ ] No console errors
- [ ] No API 500 errors

---

## IF TIME IS TIGHT: CUT ORDER

1. ✅ Agent dashboard (must have)
2. ✅ Listings + wizard (must have)
3. ✅ Inquiries + quotes (must have — demo won't work without)
4. ✅ Contact inbox (must have — demo needs this)
5. ✅ Responsive (must have — mobile must work)
6. Admin verification (nice to have)
7. Admin moderation (nice to have)
8. Billing checkout (can stub)
9. Loading skeletons (can use spinners)
10. Empty states (can be simple text)

---

## BRAND COLOURS TO USE EVERYWHERE

```
Navy:          #173B65  → text, accents
Blue:          #3478C8  → buttons, links, active state
Teal:          #168F83  → success, secondary
Amber:         #F2B544  → warnings

Background:    #F5F7FA  → page background
Text Primary:  #172B43  → headings, labels
Text Secondary: #64748B → descriptions, metadata
Text Muted:    #94A3B8  → disabled, hints
Border:        #E2E8F0  → lines, dividers
```

---

## FONTS

```
Headings (H1, H2, H3): Manrope, bold
Body text (labels, descriptions): Inter, regular
Size scale:
  H1: 32px
  H2: 24px
  H3: 18px
  Body: 16px
  Small: 14px
  Caption: 12px
```

---

## ICON LIBRARY

**Always use Lucide React. No emoji, no other libraries.**

```typescript
import { 
  Home, Building2, Mail, MessageSquare, 
  Eye, Users, FileText, CreditCard,
  Plus, Download, Trash2, Edit,
  AlertCircle, CheckCircle, XCircle,
  Loader, Calendar, Clock, MapPin,
} from 'lucide-react';
```

---

## FILE STRUCTURE YOU'LL CREATE

```
apps/web/
├── app/(agent)/agent/page.tsx
├── app/(agent)/agent/listings/page.tsx
├── app/(agent)/agent/listings/new/page.tsx
├── app/(agent)/agent/inquiries/page.tsx
├── app/(agent)/agent/contact-requests/page.tsx
├── app/(agent)/agent/billing/page.tsx
├── app/(admin)/admin/verifications/page.tsx
├── app/(admin)/admin/listings/page.tsx
│
├── components/layout/AppShell.tsx
├── components/layout/Sidebar.tsx
├── components/layout/TopNav.tsx
│
├── components/agent/StatCards.tsx
├── components/agent/InquiryList.tsx
├── components/agent/QuoteSheet.tsx
├── components/agent/UpgradeModal.tsx
│
├── components/admin/VerificationTable.tsx
├── components/admin/ListingModeration.tsx
│
├── components/contact/ContactInbox.tsx
├── components/contact/ContactRequestRow.tsx
│
├── components/listing/ListingForm.tsx
├── components/listing/PhotoUploader.tsx
├── components/listing/QuotaMeter.tsx
├── components/listing/AgentCard.tsx
│
├── components/ui/button.tsx
├── components/ui/card.tsx
├── components/ui/dialog.tsx
├── components/ui/[shadcn primitives]
│
└── tailwind.config.ts
```

---

## INTEGRATION CHECKLIST

### Before starting
- [ ] Confirm API base URL with P1
- [ ] Confirm JWT format with P1
- [ ] Confirm Clerk setup with P3
- [ ] Confirm Cloudinary upload preset with P3

### Day 1 10:00
- [ ] Design tokens frozen
- [ ] Tailwind config committed
- [ ] P3 has access to tokens

### Day 1 18:00
- [ ] Frontend deployed to staging
- [ ] Can fetch from staging API
- [ ] Dashboard loads with real data (or mocked if backend not ready)

### Day 2 18:00
- [ ] All agent pages deployed
- [ ] All admin pages deployed
- [ ] Demo path works end-to-end

### Day 3 15:00
- [ ] Demo rehearsal successful ×2
- [ ] No console errors
- [ ] All 3 breakpoints working

---

## TIPS FOR SUCCESS

1. **Build incrementally.** Don't wait for all endpoints; use mocked data on Day 1, wire real endpoints on Day 2.

2. **Test responsive early.** Don't polish on mobile later; test mobile on Day 1 morning.

3. **Ask for help fast.** If an endpoint is missing, tell P1 immediately, don't hack around it.

4. **Coordinate with P3.** Agree on AppShell structure before 10:00 Day 1.

5. **Prioritize demo path.** If squeezed for time, finish agent inquiries/quotes before admin console.

6. **Use brand colours.** Don't guess shades; use the exact hex values.

7. **Commit regularly.** Small PRs are easier to review and merge.

8. **Merge before 18:00.** Gives backend time to react to changes.

---

## ONE FINAL THING

**You're not building a perfect product in 3 days. You're building a working, integrated, responsive demo that shows the value.**

Focus on:
- ✅ It works
- ✅ It's on-brand
- ✅ It's responsive
- ✅ No console errors
- ✅ Demo path complete

Skip:
- ❌ Animations
- ❌ Perfect empty states
- ❌ 100% accessibility audit
- ❌ Dark mode

---

**Let's go build.** 🚀
