# RentAja — P4 Frontend Agent/Admin + Design Implementation Plan

**Role:** Frontend Engineer for Agent/Admin interfaces and shared design system  
**Team:** P1 (Backend Lead), P2 (Backend/AI), P3 (Frontend—Student), P4 (You)  
**Duration:** 3 days (Day 1–3: 09:00–21:00, Day 3: 09:00–16:00 + demo)  
**Goal:** Working, demo-safe end-to-end path with professional, responsive agent and admin interfaces

---

## EXECUTIVE SUMMARY: YOUR APPROACH

### What P4 Owns

1. **Design System & Tokens** (Day 1 morning)
   - Master brand colours, typography, spacing, shadows
   - Tailwind configuration with design tokens
   - Logo integration (primary, stacked, monochrome)
   - Empty states and loading skeletons

2. **Shared Frontend Infrastructure** (Day 1 morning–afternoon)
   - `components/layout/AppShell.tsx` — shared navigation shell for all roles
   - `components/ui/*` — shadcn primitives configured to brand
   - Responsive navigation (desktop sidebar, mobile top nav)
   - Notification badge for agent contact requests

3. **Agent Frontend** (Day 1 afternoon through Day 2)
   - Dashboard `/agent` with KPI cards, quota meter, quick actions
   - Listings `/agent/listings` table with CRUD operations
   - Listing creation wizard `/agent/listings/new` (3-step form)
   - Photo uploader (Cloudinary direct upload)
   - Inquiry management `/agent/inquiries` with quote sheet
   - Contact inbox `/agent/contact-requests` with status updates
   - Billing stub `/agent/billing` for quota upgrades

4. **Admin Frontend** (Day 2 afternoon)
   - Verification queue `/admin/verifications` with approve/reject
   - Listing moderation `/admin/listings` with hide/keep actions
   - Basic audit logging UI

5. **Quality & Polish** (Day 3)
   - Mobile/tablet/desktop responsive verification
   - Loading, error, and empty states on every screen
   - Demo data prep and screenshot assets
   - Console error fixes and final visual QA

### What P4 Does NOT Own

- Student frontend routes (`/discover`, `/match`, `/onboarding/student`)
- `lib/api.ts`, `lib/auth.ts`, `lib/queries.ts`, `lib/schemas.ts` (P3 owns)
- Backend endpoints (P1 and P2 own)
- Verification badge logic (P2 owns)

### Critical Integration Rules

1. **Single API client:** All network calls go through `lib/api.ts` (P3 owns)
2. **Query keys:** Use TanStack Query keys from `lib/queries.ts` (P3 owns)
3. **Shared components:** Coordinate with P3 on any changes to shared files
4. **Contact privacy:** Contact fields NEVER cached or sent in list/bundle payloads
5. **Money:** Always integer sen; format as RM in UI only
6. **Errors:** 402 on quota → open upgrade modal; 409 on contact limit → show message

---

## DAY 1: DESIGN FOUNDATION & AGENT DASHBOARD

### 09:00–10:00 — Design Tokens & Component Mapping

**Goals:**
- Create master design tokens document
- Map wireframes to React components
- Coordinate token design with P3
- Define responsive breakpoints

**Deliverables:**

1. **docs/design-system/MASTER-DESIGN-SPEC.md**
   ```markdown
   # RentAja Master Design Specification
   
   ## 1. Brand Colours
   - Primary: Navy (#173B65), Blue (#3478C8), Teal (#168F83), Amber (#F2B544)
   - Background: Main (#F5F7FA), White, Pale Blue, Soft Teal, Warm Cream
   - Text: Primary (#172B43), Secondary (#64748B), Muted (#94A3B8)
   - Semantic: Success, Warning, Error, Information
   
   ## 2. Typography
   - Headings: Manrope (H1 32px, H2 24px, H3 18px, H4 16px)
   - Body: Inter (body-lg 18px, body 16px, body-sm 14px)
   - Caption: 12px, medium grey
   - Line heights: headings 1.2, body 1.5
   
   ## 3. Spacing & Layout
   - Base unit: 8px
   - Card padding: 24px (desktop), 16px (mobile)
   - Page margin: 32px (desktop), 16px (mobile)
   - Sidebar width: 280px
   - Max content width: 1200px
   
   ## 4. Component Defaults
   - Border radius: buttons/inputs 10px, cards 12–16px, dialogs 16px
   - Shadow: subtle elevation only
   - Icons: Lucide React, 20px default, 2px stroke
   ```

2. **Tailwind configuration start**
   ```javascript
   // tailwind.config.ts
   export default {
     theme: {
       colors: {
         'brand-navy': '#173B65',
         'brand-blue': '#3478C8',
         'brand-teal': '#168F83',
         'brand-amber': '#F2B544',
         'bg-main': '#F5F7FA',
         'text-primary': '#172B43',
         'text-secondary': '#64748B',
         'text-muted': '#94A3B8',
         'border': '#E2E8F0',
       },
       fontFamily: {
         sans: ['Inter', 'sans-serif'],
         display: ['Manrope', 'sans-serif'],
       },
     },
   };
   ```

3. **Component ownership matrix**
   ```
   P3 owns:
   - components/match/* (AgentTrace, BundleCard, ScoreBar)
   - components/listing/UnitCard.tsx
   - Student onboarding forms
   
   P4 owns:
   - components/layout/AppShell.tsx
   - components/listing/{ListingForm, QuotaMeter, AgentCard, PhotoUploader}
   - components/contact/{ContactInbox, ContactRequestRow, ContactRevealSheet}
   - components/agent/{StatCards, ListingsTable, InquiryList, QuoteSheet}
   - components/admin/{VerificationTable, ListingModeration}
   - components/ui/* (all shadcn primitives)
   
   Shared agreement:
   - Any change to AppShell requires P3 sign-off
   - Query keys defined once in lib/queries.ts, used by both
   - Design tokens frozen by 10:00 — no mid-hackathon changes
   ```

**Time checkpoint:** 10:00
- Design tokens documented
- Component ownership agreed
- Tailwind config started
- **Coordinate with P3** on shared tokens

---

### 10:00–12:00 — Agent Dashboard Shell & StatCards

**Goals:**
- Build the agent dashboard structure
- Create KPI stat cards with mocked data
- Implement the quota meter placeholder
- Set up route protection for `/agent`

**Deliverables:**

1. **`app/(agent)/agent/page.tsx`** — Dashboard entry point
   ```typescript
   // - Route guard (middleware.ts checks role='agent')
   // - Fetch GET /agent/dashboard (mocked on Day 1)
   // - Render layout: stat cards, quota chips, listings table, quick actions
   // - Loading and error states
   ```

2. **`components/agent/StatCards.tsx`** — KPI display
   ```typescript
   // Props: { views, inquiries, quotes, contacts }
   // Render 4 cards (2×2 grid desktop, 1×4 mobile)
   // Each card: icon, number, label, subtle accent colour
   // Example: { icon: Eye, label: 'Views', value: '1,284' }
   ```

3. **`components/listing/QuotaMeter.tsx`** — Quota visualization
   ```typescript
   // Props: { used, limit, planName, type: 'listing' | 'quote' }
   // Display: circular progress (listings) + bar (quotes)
   // Show: "4/5 listings", "6/10 quotes"
   // Upgrade button if used === limit
   ```

4. **Initial mocked data structure**
   ```typescript
   // Mocked GET /agent/dashboard response
   {
     "agent_name": "Faizal Properties",
     "plan": "FREE",
     "stats": {
       "views": 1284,
       "inquiries": 37,
       "quotes": 12,
       "contacts": 8
     },
     "quota": {
       "listings": { "used": 4, "limit": 5 },
       "quotes": { "used": 6, "limit": 10 }
     },
     "recent_listings": [
       { "id": "un_1", "name": "Room 3", "rent_sen": 68000, "status": "published" }
     ]
   }
   ```

**Time checkpoint:** 12:00
- Agent dashboard loads with mocked data
- StatCards render correctly on desktop and mobile
- Quota meter displays usage
- No API calls yet (all mocked)

---

### 12:00–13:00 — Lunch + Token Pairing

**During lunch:** P1 and P3 spend 15 minutes ensuring the token format matches the API response structure. P4 is free.

---

### 13:00–15:30 — ListingForm (3-Step Wizard) & PhotoUploader

**Goals:**
- Build the listing creation wizard (3 steps)
- Implement Cloudinary direct upload flow
- Create photo preview and reorder UI
- Handle validation and draft save

**Deliverables:**

1. **`components/listing/ListingForm.tsx`** — Main wizard wrapper
   ```typescript
   // State management: React Hook Form + Zod (mirror Pydantic schema on backend)
   // Step 1: Property info (name, location, area)
   // Step 2: Unit details (rent, deposit, availability, lease, gender policy)
   // Step 3: Amenities, photos, house rules, publish/draft buttons
   
   // Actions:
   // - Save draft: POST /units (status='draft')
   // - Publish: POST /units/{id}/publish (after all 3 steps)
   // - Handle 402 LISTING_LIMIT_REACHED error
   ```

2. **`components/listing/PhotoUploader.tsx`** — Cloudinary integration
   ```typescript
   // Flow:
   // 1. User selects file → preview thumbnail
   // 2. Direct upload to Cloudinary (unsigned preset, no server secret in browser)
   // 3. Upload progress bar (0–100%)
   // 4. Success: show thumbnail, enable reorder/delete
   // 5. Min 3 photos, max 10
   
   // Props: { photos: Photo[], onAdd, onRemove, onReorder }
   // Return: array of { url, position } after reordering
   ```

3. **Zod validation schema**
   ```typescript
   // Schema mirrors backend Pydantic
   const ListingSchema = z.object({
     property_name: z.string().min(1),
     unit_name: z.string().min(1),
     rent_sen: z.number().int().positive(),
     deposit_months: z.number().int().min(1),
     available_from: z.string().date(),
     min_lease_months: z.number().int().min(1),
     gender_policy: z.enum(['any', 'female_only', 'male_only']),
     amenities: z.array(z.string()),
     photos: z.array(z.object({ url: z.string() })).min(3).max(10),
     house_rules: z.string(),
   });
   ```

4. **Draft persistence**
   ```typescript
   // - Auto-save draft every 2 seconds if form has unsaved changes
   // - Display: "Saved to draft" or "Saving…" or "Failed to save"
   // - On unmount, ask "Save draft before leaving?" if dirty
   ```

**Time checkpoint:** 15:30
- ListingForm renders all 3 steps
- PhotoUploader accepts and displays photos
- Cloudinary unsigned upload works in dev
- Form validation passes for valid input
- Draft save works (mocked endpoint or real if P1 ready)

---

### 15:30–17:00 — QuotaMeter, AgentCard, and Publish Integration

**Goals:**
- Finish quota meter component
- Create agent card component (displays agent info without contact fields)
- Wire publish button to backend
- Display 402 error handling

**Deliverables:**

1. **`components/listing/QuotaMeter.tsx`** — Enhanced version
   ```typescript
   // Show both listings and quotes quota in one view
   // Display: "4/5 listings (1 slot left)"
   // Display: "6/10 quotes (Starter allows 20)"
   // If limit reached: show "Upgrade to Starter" button
   // Click upgrade → open UpgradeModal
   ```

2. **`components/listing/AgentCard.tsx`** — Agent display (no contact fields yet)
   ```typescript
   // Props: { agent: AgentSummary }
   // Display: name, agency, verification badge (checkmark), REN number, response time
   // NEVER display: phone, WhatsApp, email (only appear after contact-request)
   // Location: on unit detail pages and bundle detail pages
   
   // Example render:
   // [ ✓ Faizal Properties ] REN 12345 | Replies in ~2h
   ```

3. **`app/(agent)/agent/listings/page.tsx`** — Listings table
   ```typescript
   // - GET /agent/units (mocked on Day 1)
   // - Display table: name, rent, status, inquiries count, action menu
   // - Action menu: edit, pause, archive, view
   // - Add button to create new listing
   // - Loading state: skeleton table rows
   ```

4. **`app/(agent)/agent/listings/new/page.tsx`** — Listing creation route
   ```typescript
   // - Render ListingForm
   // - Handle publish response:
   //   - 201: success → redirect to /agent/listings
   //   - 402 LISTING_LIMIT_REACHED: open upgrade modal
   //   - Other errors: show toast with trace_id
   ```

5. **Error handling for 402**
   ```typescript
   // In ListingForm or parent:
   // if (error instanceof ApiError && error.body.code === 'LISTING_LIMIT_REACHED') {
   //   open UpgradeModal
   // }
   ```

**Time checkpoint:** 17:00
- QuotaMeter and AgentCard render correctly
- Listings table shows mocked data
- ListingForm integrates with new and edit routes
- Publish button ready (may hit mocked endpoint)

---

### 17:00–18:00 — Deployment & Integration Window

**Goals:**
- Deploy web to Vercel (or staging equivalent)
- Test agent dashboard on deployed URL
- Verify cross-domain fetch to API works
- Fix any CORS or token issues

**Actions:**

1. **Frontend deploy checklist**
   - [ ] No console errors
   - [ ] `NEXT_PUBLIC_API_URL` set to staging API
   - [ ] `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` set
   - [ ] Cloudinary config added
   - [ ] Build passes (`npm run build`)

2. **Cross-domain testing**
   - [ ] Fetch from Vercel → Render API works (Bearer JWT)
   - [ ] 401 on invalid token (test manually)
   - [ ] CORS headers present
   - [ ] Contact with P1 if issues

3. **Coordinate with P1 and P2**
   - Confirm API contract matches implementation
   - Verify error envelope format
   - Check if real endpoints ready or still mocking

**Time checkpoint:** 18:00
- Both web and API deployed and green
- Dashboard loads from deployed URLs

---

### 18:00–19:30 — Integration Window

**Activity:**
- Fix API contract mismatches (if backend not ready)
- Test dashboard data flow end-to-end
- Adjust mock data if needed
- Pair with P3 on shared component issues

**Example issues to handle:**
- API response doesn't match mocked shape → adapt frontend
- CORS blocked → coordinate with P1
- Token expired → verify Clerk integration
- Styling doesn't match brand → check tailwind config

---

### 19:30–21:00 — Polish & Screenshot Assets

**Goals:**
- Mobile-responsive adjustments for dashboard
- Loading and error states
- Prepare README assets

**Actions:**

1. **Responsive testing**
   - [ ] Dashboard on mobile (320px): sidebar → mobile nav, cards stack
   - [ ] Dashboard on tablet (768px): 2-column layout
   - [ ] Dashboard on desktop (1024px+): 4-column layout
   - [ ] No horizontal overflow anywhere

2. **States to implement**
   - Loading skeleton for stat cards
   - Empty state if no listings
   - Error state with retry button

3. **Screenshot preparation**
   - Capture dashboard on desktop
   - Capture dashboard on mobile
   - Capture empty state

---

## END OF DAY 1

**Checklist:**

- [ ] Design tokens documented and integrated into Tailwind
- [ ] AppShell component built (skeleton, responsive)
- [ ] Agent dashboard page loads with mocked data
- [ ] StatCards, QuotaMeter, AgentCard render correctly
- [ ] ListingForm wizard complete (all 3 steps)
- [ ] PhotoUploader accepts and previews photos
- [ ] Listings table page loads with mocked data
- [ ] New listing route `/agent/listings/new` renders form
- [ ] Frontend deployed to staging
- [ ] No console errors on deployed dashboard
- [ ] Mobile responsive on 3 breakpoints
- [ ] Pull request created (~300 lines) and merged before 18:00

---

## DAY 2: AGENT OPERATIONS & ADMIN

### 09:00–09:30 — Standup & API Contract Confirmation

**Activity:**
- Quick sync with P1, P2, P3
- Confirm any endpoint changes
- Check real API availability
- Identify blockers

---

### 09:30–12:00 — Agent Inquiries & Quote Submission

**Goals:**
- Build inquiry list page
- Implement quote submission sheet
- Display credit meter and remaining quotes
- Handle quote submission and credit decrement

**Deliverables:**

1. **`components/agent/InquiryList.tsx`** — Inquiry listing
   ```typescript
   // Data source: GET /agent/inquiries
   // Display: student name, university, unit, inquiry message, date, status
   // Show match score if available
   // Click inquiry → open QuoteSheet
   
   // Props: { inquiries: Inquiry[], onSelectInquiry }
   // States: loading, empty, error
   ```

2. **`components/agent/QuoteSheet.tsx`** — Quote form
   ```typescript
   // A sheet/modal that appears when inquiry is selected
   // Form fields:
   //   - Rent (RM, integer sen) — prefilled with unit rent
   //   - Deposit (months) — prefilled with unit deposit
   //   - Move-in date — prefilled with student's date if available
   //   - Included utilities — checkboxes (wifi, water, parking, etc.)
   //   - Additional notes — textarea
   //   - Expiration — default 72 hours
   
   // On submit: POST /inquiries/{id}/quotes
   // Success: show "Quote sent", decrement visible credit count
   // Error 402 QUOTE_LIMIT_REACHED: open upgrade sheet to buy credits
   // Error 422: show field validation errors
   
   // Props: { inquiry: Inquiry, onSuccess }
   // Return: none (closes on success)
   ```

3. **`app/(agent)/agent/inquiries/page.tsx`** — Inquiries page
   ```typescript
   // - Fetch GET /agent/inquiries
   // - Display credit meter: "6/10 quotes · Buy 10 for RM20"
   // - Render InquiryList
   // - On inquiry click: show QuoteSheet
   // - Loading and error states
   ```

4. **Quote submission flow**
   ```typescript
   // 1. Agent sees inquiry with match score and student message
   // 2. Clicks "Send quote"
   // 3. QuoteSheet opens with prefilled rent/deposit
   // 4. Agent adjusts if needed, adds notes
   // 5. Clicks "Send quote"
   // 6. Spinner during submission
   // 7. Success: "Quote sent!" notification, credit count updates
   // 8. If error 402: "You're out of quotes. Upgrade to send more."
   ```

**Time checkpoint:** 12:00
- Inquiry list renders with mocked data
- QuoteSheet form validates input
- Quote submission to real endpoint works
- Credit meter updates after successful quote
- 402 error opens upgrade modal

---

### 12:00–13:00 — Lunch

---

### 13:00–15:00 — Contact Inbox & Status Updates

**Goals:**
- Build contact request inbox page
- Implement row component with student info
- Create status update mutation (mark contacted)
- Add notification badge to AppShell

**Deliverables:**

1. **`components/contact/ContactInbox.tsx`** — Inbox page wrapper
   ```typescript
   // - Fetch GET /agent/contact-requests
   // - Display 3 tabs: All, New, Contacted, Closed
   // - Render ContactRequestRow for each request
   // - Loading, empty, error states
   
   // Props: { status: 'all' | 'new' | 'contacted' | 'closed' }
   // State: selected request for inline actions
   ```

2. **`components/contact/ContactRequestRow.tsx`** — Row display
   ```typescript
   // Show:
   //   - Student name
   //   - University
   //   - Unit (property + room)
   //   - Request timestamp (relative: "12 min ago")
   //   - Request status (new = ● dot)
   //   - Student phone (if share_phone=true in request)
   
   // Actions:
   //   - Call button (tel: deep link)
   //   - WhatsApp button (wa.me deep link)
   //   - Mark contacted button (POST /agent/contact-requests/{id}/status)
   //   - Mark closed button (if already contacted)
   
   // Props: { request: ContactRequest, onStatusChange }
   ```

3. **`app/(agent)/agent/contact-requests/page.tsx`** — Page
   ```typescript
   // Route: /agent/contact-requests
   // Tabs to filter by status
   // Render ContactInbox
   // Invalidate query cache after status mutation
   ```

4. **Status update mutation**
   ```typescript
   // POST /agent/contact-requests/{id}/status
   // Body: { "status": "contacted" | "closed" }
   // Response: 200 { status }
   // On success: 
   //   - Invalidate qk.contacts()
   //   - Show notification "Marked as contacted"
   //   - Move row to "Contacted" tab if filtering
   ```

5. **Notification badge in AppShell**
   ```typescript
   // In layout/AppShell.tsx:
   // - Query: GET /agent/contact-requests?status=new
   // - If count > 0: show red badge with number on "Contact requests" nav item
   // - Invalidate badge after status change
   // - Poll every 30 seconds (or on focus return)
   
   // Props: { unreadCount: number }
   // Render: [ Contact requests ]●3
   ```

**Time checkpoint:** 15:00
- Contact inbox page loads and displays requests
- ContactRequestRow renders correctly
- Mark contacted mutation works
- Badge appears in AppShell when new requests exist
- Mobile layout: stacked, no truncation

---

### 15:00–17:00 — Admin Console (Verification & Moderation)

**Goals:**
- Build verification queue page
- Build listing moderation page
- Implement approve/reject and hide/keep actions
- Add confirmation dialogs and reason capture

**Deliverables:**

1. **`components/admin/VerificationTable.tsx`** — Verification queue
   ```typescript
   // Data source: GET /admin/verifications?status=pending
   // Display: agent name, agency, REN, SSM, submission date, status
   // Actions: Approve button, Reject button
   
   // On Approve:
   //   - PATCH /admin/verifications/{id}
   //   - Body: { "status": "approved", "decision_at": ISO8601 }
   //   - Show "Approved" check
   
   // On Reject:
   //   - Open confirmation dialog
   //   - Capture reason (dropdown or text)
   //   - PATCH /admin/verifications/{id}
   //   - Body: { "status": "rejected", "rejection_reason": "...", "decision_at": ISO8601 }
   //   - Remove row (or show "Rejected")
   
   // Props: none
   // State: loading, error, filters
   ```

2. **`components/admin/ListingModeration.tsx`** — Flagged listings
   ```typescript
   // Data source: GET /admin/listings?flagged=true
   // Display: property name, agent, listing status, flag reason, photo duplicate count, pricing outlier indicator, report count
   // Actions: Hide button, Keep button
   
   // On Hide:
   //   - Confirm: "Hide this listing?"
   //   - PATCH /admin/listings/{id}
   //   - Body: { "status": "hidden", "moderation_note": "..." }
   //   - Show "Listing hidden"
   
   // On Keep:
   //   - PATCH /admin/listings/{id}
   //   - Body: { "status": "published", "moderation_note": "..." }
   //   - Remove from flagged list
   
   // Props: none
   // State: loading, error, filters
   ```

3. **`app/(admin)/admin/verifications/page.tsx`** — Verification route
   ```typescript
   // Role guard: admin only (middleware)
   // Render VerificationTable
   ```

4. **`app/(admin)/admin/listings/page.tsx`** — Moderation route
   ```typescript
   // Role guard: admin only
   // Render ListingModeration
   ```

5. **Confirmation dialogs**
   ```typescript
   // Use shadcn Dialog component
   // Reject verification:
   //   - Title: "Reject agent verification?"
   //   - Reason dropdown: ["Invalid REN", "Incomplete SSM", "Duplicate account", "Other"]
   //   - Buttons: [Reject] [Cancel]
   
   // Hide listing:
   //   - Title: "Hide this listing?"
   //   - Optional note: textarea
   //   - Buttons: [Hide] [Cancel]
   ```

**Time checkpoint:** 17:00
- Verification queue page loads and displays agents
- Approve action works
- Reject dialog appears and captures reason
- Listing moderation page loads with flagged listings
- Hide and Keep actions work
- Admin pages render on desktop (mobile less critical for admin)

---

### 17:00–18:00 — Deploy & Integration

**Goals:**
- Deploy all agent and admin pages to staging
- Run end-to-end demo path: agent dashboard → new listing → inquiries → contact inbox
- Test admin paths

**Checklist:**

- [ ] All agent routes deployed and accessible
- [ ] All admin routes deployed and accessible
- [ ] New listing wizard publishes successfully (or hits 402 if quota full)
- [ ] Inquiry submission sends quote (or hits 402 if credits low)
- [ ] Contact inbox updates status correctly
- [ ] Admin can approve verification
- [ ] No console errors
- [ ] No API errors (check trace_id if issues)

---

### 18:00–19:30 — Integration Window & Bug Fixes

**Activity:**
- P2 + P4 pair on agent-path issues (inquiries, quotes, notifications)
- P1 + P3 pair on student-path issues
- Fix API contract mismatches
- Adjust UI based on real data shape

---

### 19:30–21:00 — Resend Notifications & Visual Polish

**Goals:**
- Integrate email notifications (if P2 ready)
- Final visual QA on agent pages
- Prepare demo data

**Actions:**

1. **Email notifications** (if Resend configured)
   - When agent receives a contact request → email to agent.email
   - Subject: "New contact request from [student name] for [unit]"
   - Link to `/agent/contact-requests`
   - Already handled by P2 backend; P4 just verifies it works

2. **Visual polish**
   - [ ] All agent pages follow brand colours
   - [ ] Spacing consistent (8px grid)
   - [ ] Icons from Lucide React, 20px size
   - [ ] Empty states: "No inquiries yet"
   - [ ] Loading states: skeleton loaders
   - [ ] Error states: "Failed to load. Retry?"
   - [ ] Mobile: tested on 375px viewport

3. **Demo data prep**
   - Create seeded agent account with 5 properties
   - Create seeded student accounts
   - Seed contact requests and inquiries
   - Verify sandbox/staging data looks realistic

---

## END OF DAY 2

**Checklist:**

- [ ] Agent inquiries list page works
- [ ] QuoteSheet form validates and submits
- [ ] Credit meter displays and decrements
- [ ] 402 QUOTE_LIMIT_REACHED error shows upgrade option
- [ ] Contact inbox page displays requests
- [ ] Contact request row renders correctly
- [ ] Mark contacted mutation works and updates UI
- [ ] Badge in AppShell shows unread count
- [ ] Admin verification queue page works
- [ ] Approve/Reject actions work
- [ ] Admin moderation page works
- [ ] Hide/Keep actions work
- [ ] All pages deployed and tested on staging
- [ ] No console errors
- [ ] Email notifications sent (if configured)
- [ ] Pull request created (~350 lines) and merged before 18:00

---

## DAY 3: QA, REHEARSAL & DEMO

### 09:00–10:30 — Bug Triage & Responsive QA

**Goals:**
- Fix critical bugs found during Day 2 integration
- Test responsive layout on 3 breakpoints
- Verify no broken images, missing icons, missing text

**Testing checklist:**

1. **Desktop (1024px+)**
   - Dashboard: 4 stat cards in grid
   - Listings table: full width, no truncation
   - Form: 3 columns if appropriate
   - Sidebar: visible
   - Quota chips: side-by-side

2. **Tablet (768px)**
   - Dashboard: 2×2 stat cards
   - Listings table: single column or 2 columns
   - Form: 1 column, stacked
   - Sidebar: collapsible
   - Quota chips: stacked

3. **Mobile (375px)**
   - Dashboard: 1 column, all cards stack
   - Listings table: 1 column with side scroll or card layout
   - Form: 1 column
   - Sidebar: mobile drawer
   - Quota chips: stacked vertically

**Bug triage:**
- [ ] No horizontal overflow anywhere
- [ ] No broken images
- [ ] No missing icons
- [ ] All text readable (no truncation without reason)
- [ ] Touch targets >= 44px on mobile
- [ ] All links and buttons clickable

---

### 10:30–12:00 — Feature Walkthrough & Screenshot Prep

**Activity:**

1. **Agent path walkthrough**
   - Sign in as agent
   - View dashboard
   - Create new listing (or navigate to existing)
   - View inquiries
   - Send a quote
   - View contact requests
   - Mark request as contacted

2. **Admin path walkthrough**
   - Sign in as admin
   - Approve an agent verification
   - Reject another verification with reason
   - View flagged listings
   - Hide a listing

3. **Screenshot capture**
   - Dashboard (desktop, mobile, tablet)
   - New listing wizard (all 3 steps)
   - Inquiries with quote sheet
   - Contact inbox
   - Admin verification queue
   - Admin moderation

4. **Demo script prep**
   - Write 1-2 bullet points for each screen
   - Identify what P4 will demo (agent and admin paths)
   - Coordinate with P3 on overall flow

---

### 12:00–13:00 — Lunch + Feature Freeze

**At 13:00, feature freeze begins. No new endpoints, no new screens, only fixes.**

---

### 13:00–14:30 — Rehearsal (Agent + Admin Path)

**Activity:**
- Run agent path twice (dashboard → listing → inquiries → contact inbox)
- Run admin path twice (verify → moderate)
- Time each run
- Identify any manual workarounds or issues

**Rehearsal script:**

**Agent demo (5 minutes):**
1. Sign in with agent account
2. Land on dashboard, show KPI stats
3. Navigate to Listings
4. Show listing creation wizard
5. Navigate to Inquiries, show QuoteSheet
6. Navigate to Contact requests, mark one as contacted
7. Show contact request badge in sidebar

**Admin demo (3 minutes):**
1. Sign in with admin account
2. Navigate to Verifications, approve one
3. Navigate to Listings, hide a flagged listing

**Issues to watch for:**
- [ ] All endpoints respond (no 500s)
- [ ] Data loads within 2 seconds
- [ ] No console errors
- [ ] Forms submit and show success
- [ ] Navigation works smoothly
- [ ] Responsive layout intact

---

### 14:30–15:30 — Dress Rehearsal (Full Team)

**Activity:**
- Entire team runs the demo together
- Timed: 8 minutes total
- No ad-libbing, follow the script
- Identify any blockers

**Full demo script (8 minutes):**

| Time | Who | What | Screen |
|---|---|---|---|
| 0:00–1:00 | P3 | Landing page intro | `/` |
| 1:00–2:00 | P3 | Student sign-in + onboarding | `/onboarding/student` |
| 2:00–3:30 | P3 | Match Studio, see 3 bundles | `/match` |
| 3:30–4:30 | P3 | Bundle detail, request agent contact, see phone/WA/email | `/match/[bundleId]` |
| 4:30–5:30 | P4 | Agent sign-in, view dashboard | `/agent` |
| 5:30–6:30 | P4 | Agent inquiries, send quote | `/agent/inquiries` |
| 6:30–7:00 | P4 | Agent contact inbox, mark contacted | `/agent/contact-requests` |
| 7:00–7:30 | P1 | Quota 402, upgrade; Admin approve verification | `/agent/billing`, `/admin/verifications` |
| 7:30–8:00 | P2 | Why it's reliable: privacy rules, AI fallback, quota lock | — |

**Success criteria:**
- [ ] No manual database edits
- [ ] No dev-tools fixes
- [ ] No manual restarts
- [ ] All data fresh (seed run before rehearsal)
- [ ] No console errors
- [ ] Runs in ~8 minutes

---

### 15:30–16:00 — Fix Critical Blockers Only

**Activity:**
- If dress rehearsal failed, fix only the blockers that prevent the demo path
- Do NOT polish, do NOT add features
- If unfixable, narrate over a screenshot

**Examples of fixable blockers:**
- API not responding → check Render logs, restart if needed
- Form validation too strict → adjust schema
- Styling broken → fix Tailwind config

**Examples of unfixable blockers (escalate or skip):**
- Backend endpoint not built → narrate or use recording
- Fundamental architecture issue → scope out that part
- Payment integration not ready → show screenshot

---

### 16:00 — DEMO TIME

**Setup (5 min before):**
- [ ] Close all unused browser tabs
- [ ] Clear browser cache (or use incognito)
- [ ] Pre-warm API (`/healthz`)
- [ ] Load all pages in background tabs
- [ ] Have screenshots as backup

**During demo:**
- Speak clearly, slow pace
- Pause after key transitions
- Highlight the main value prop: "Find room, find roommates, contact agent"
- Celebrate wins (data loads, quota enforcement, admin verification)

**After demo:**
- [ ] Applaud teammates
- [ ] High-fives
- [ ] Celebrate — you built it in 3 days!

---

## END OF DAY 3

**Completion checklist:**

- [ ] Dashboard renders correctly on all breakpoints
- [ ] New listing wizard accepts photos and publishes
- [ ] Quota 402 error shows upgrade modal
- [ ] Inquiries list loads and QuoteSheet submits
- [ ] Contact inbox marks requests as contacted
- [ ] Badge shows unread count
- [ ] Admin verifications queue works
- [ ] Admin listing moderation works
- [ ] All mobile, tablet, desktop layouts pass QA
- [ ] No console errors
- [ ] No 500 errors from API
- [ ] Demo rehearsal runs twice without manual fixes
- [ ] Demo runs smoothly for 8 minutes
- [ ] All features responsive (no horizontal overflow)

---

## KEY INTEGRATION POINTS & DEPENDENCIES

### Shared Files (Coordinate with P3)

| File | Owner | Usage |
|---|---|---|
| `lib/api.ts` | P3 | All network calls |
| `lib/queries.ts` | P3 | Query keys, TanStack Query hooks |
| `lib/schemas.ts` | P3 | Zod schemas (mirror Pydantic) |
| `lib/auth.ts` | P3 | Token retrieval, Clerk integration |
| `tailwind.config.ts` | P4 | Design tokens |
| `components/layout/AppShell.tsx` | P4 | Shared navigation shell |
| `middleware.ts` | P3 | Route guards |

### API Contracts (From P1 & P2)

| Endpoint | Method | Purpose | P4 usage |
|---|---|---|---|
| `GET /agent/dashboard` | GET | Dashboard KPIs | StatCards, QuotaMeter |
| `GET /agent/units` | GET | List agent's units | ListingsTable |
| `POST /units` | POST | Create draft unit | ListingForm |
| `PATCH /units/{id}` | PATCH | Update unit | ListingForm |
| `POST /units/{id}/publish` | POST | Publish unit (quota enforced) | ListingForm, UpgradeModal (402) |
| `POST /units/{id}/photos` | POST | Add photos (after Cloudinary upload) | PhotoUploader |
| `GET /agent/inquiries` | GET | List inquiries | InquiryList |
| `POST /inquiries/{id}/quotes` | POST | Send quote (credits decremented) | QuoteSheet |
| `GET /agent/contact-requests` | GET | List contact requests | ContactInbox |
| `POST /agent/contact-requests/{id}/status` | POST | Mark contacted/closed | ContactRequestRow |
| `GET /admin/verifications` | GET | List pending verifications | VerificationTable |
| `PATCH /admin/verifications/{id}` | PATCH | Approve/reject agent | VerificationTable |
| `GET /admin/listings` | GET | List flagged listings | ListingModeration |
| `PATCH /admin/listings/{id}` | PATCH | Hide/keep listing | ListingModeration |

### Error Codes to Handle

| Code | Status | Handler |
|---|---|---|
| `LISTING_LIMIT_REACHED` | 402 | Open UpgradeModal for listings |
| `QUOTE_LIMIT_REACHED` | 402 | Open UpgradeModal for quotes |
| `CONTACT_LIMIT_REACHED` | 409 | Show toast: "Already requested this agent" |
| `CONTACT_DISABLED` | 409 | Show toast: "Agent hasn't enabled contact" |
| `UNAUTHORIZED` | 401 | Redirect to sign-in |
| `FORBIDDEN` | 403 | Show 403 page |
| `VALIDATION_ERROR` | 422 | Show field-level errors from `details` |
| Anything else | any | Show toast with `trace_id` |

---

## PRIORITY & CUT ORDER

**If time is limited, prioritize in this order:**

1. ✅ Agent dashboard (Day 1)
2. ✅ Listing management (Day 1)
3. ✅ Photo uploader (Day 1)
4. ✅ Inquiries & quotes (Day 2)
5. ✅ Contact inbox (Day 2)
6. Admin verification (Day 2 — lower priority)
7. Admin moderation (Day 2 — lower priority)
8. Billing polish (Day 3 — lowest priority)

**If running out of time on Day 2:**
- Finish inquiries/quotes fully (core demo path)
- Finish contact inbox fully
- **Skip admin console or build it as a stub** (approve button on mock data)
- Narrate the admin path over a screenshot

**If running out of time on Day 3:**
- Skip polish, focus on working functionality
- Use skeleton loaders for loading states
- Keep empty states simple ("No data yet")
- Merge responsive CSS but don't perfect it

---

## DEFINITION OF DONE: P4 COMPLETE

✅ Design tokens integrated into Tailwind  
✅ AppShell responsive on 3 breakpoints  
✅ Agent dashboard renders with real API data  
✅ Listing wizard (3 steps) works  
✅ Photo uploader works  
✅ Quota meter displays  
✅ Publish button enforces quota (402 error)  
✅ Inquiries list displays  
✅ QuoteSheet submits and credits decrement  
✅ Contact inbox displays requests  
✅ Mark contacted mutation works  
✅ Notification badge updates  
✅ Admin verifications page works  
✅ Admin moderation page works  
✅ All pages follow brand identity  
✅ Mobile, tablet, desktop layouts pass QA  
✅ No console errors  
✅ No 500 errors from API  
✅ Agent demo path runs twice without manual fixes  
✅ Full 8-minute demo completes smoothly  

---

## QUICK REFERENCE

### File Structure (P4-owned)

```
apps/web/
├── app/
│   ├── (agent)/
│   │   ├── agent/
│   │   │   ├── page.tsx                     # dashboard
│   │   │   ├── listings/
│   │   │   │   ├── page.tsx                 # listings table
│   │   │   │   └── new/page.tsx             # new listing wizard
│   │   │   ├── inquiries/page.tsx
│   │   │   ├── contact-requests/page.tsx
│   │   │   └── billing/page.tsx
│   ├── (admin)/
│   │   ├── admin/
│   │   │   ├── verifications/page.tsx
│   │   │   └── listings/page.tsx
├── components/
│   ├── ui/                                  # shadcn primitives
│   ├── layout/
│   │   └── AppShell.tsx                     # main navigation shell
│   ├── listing/
│   │   ├── ListingForm.tsx                  # 3-step wizard
│   │   ├── PhotoUploader.tsx                # Cloudinary upload
│   │   ├── QuotaMeter.tsx                   # quota display
│   │   ├── AgentCard.tsx                    # agent summary (no contact)
│   │   └── ListingsTable.tsx                # agent's listings
│   ├── contact/
│   │   ├── ContactInbox.tsx                 # contact requests list
│   │   ├── ContactRequestRow.tsx            # single request row
│   │   └── ContactRevealSheet.tsx           # (P3 may own this)
│   ├── agent/
│   │   ├── StatCards.tsx                    # KPI display
│   │   ├── InquiryList.tsx                  # inquiries list
│   │   ├── QuoteSheet.tsx                   # quote form
│   │   └── UpgradeModal.tsx                 # quota upgrade
│   └── admin/
│       ├── VerificationTable.tsx            # verification queue
│       └── ListingModeration.tsx            # flagged listings
├── tailwind.config.ts                       # design tokens
└── lib/
    └── (use P3-owned files: api, auth, queries, schemas)
```

### Tailwind Token Mapping (Example)

```javascript
// tailwind.config.ts
export default {
  theme: {
    extend: {
      colors: {
        'brand': {
          'navy': '#173B65',
          'blue': '#3478C8',
          'teal': '#168F83',
          'amber': '#F2B544',
        },
        'bg': {
          'main': '#F5F7FA',
          'pale-blue': '#EAF2FC',
          'soft-teal': '#E5F5F2',
        },
        'text': {
          'primary': '#172B43',
          'secondary': '#64748B',
          'muted': '#94A3B8',
        },
        'semantic': {
          'success': '#16845B',
          'warning': '#B7791F',
          'error': '#D64545',
          'info': '#2563EB',
        },
      },
      fontFamily: {
        'display': ['Manrope', 'sans-serif'],
        'sans': ['Inter', 'sans-serif'],
      },
      fontSize: {
        'display': ['32px', { lineHeight: '1.2' }],
        'h1': ['28px', { lineHeight: '1.2' }],
        'h2': ['24px', { lineHeight: '1.2' }],
        'body': ['16px', { lineHeight: '1.5' }],
        'body-sm': ['14px', { lineHeight: '1.5' }],
        'caption': ['12px', { lineHeight: '1.4' }],
      },
      spacing: {
        'xs': '4px',
        'sm': '8px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
      },
      borderRadius: {
        'sm': '8px',
        'md': '10px',
        'lg': '12px',
        'xl': '16px',
      },
    },
  },
};
```

### Component Props Template

```typescript
// Example component structure
interface StatCardsProps {
  stats: {
    icon: LucideIcon;
    label: string;
    value: string | number;
    trend?: { direction: 'up' | 'down'; percent: number };
  }[];
  loading?: boolean;
  error?: Error;
}

export function StatCards({ stats, loading, error }: StatCardsProps) {
  if (loading) return <SkeletonCards count={4} />;
  if (error) return <ErrorState onRetry={() => {}} />;
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <stat.icon className="w-6 h-6 text-brand-blue" />
          <p className="text-text-secondary text-sm">{stat.label}</p>
          <p className="text-2xl font-semibold text-text-primary">{stat.value}</p>
        </Card>
      ))}
    </div>
  );
}
```

---

## NOTES & REMINDERS

- **Money:** All amounts in integer sen (RM 680 = 68000)
- **Privacy:** Contact fields NEVER in cached list or bundle payloads
- **API:** Use Bearer JWT, no cookies
- **Errors:** Always include `trace_id` in error handling
- **Polling:** Stop on unmount; use `refetchInterval: false` when complete
- **Git:** Push to new branch, PRs under ~400 lines, merge before 18:00
- **Cloudinary:** No secrets in browser code; use unsigned preset only
- **Admin:** Role-checked on backend; frontend just renders UI

---

**You've got this. Build with confidence, ask P3 for help with shared code, and celebrate wins. See you on the other side of the demo.** 🚀
