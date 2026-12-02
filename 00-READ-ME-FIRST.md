# RentAja P4 Frontend Plan — Start Here

**You are P4: Frontend Engineer for Agent/Admin + Design Lead**

This folder contains your complete 3-day implementation plan. Read in this order:

---

## 📋 READ THESE IN ORDER

### 1. **P4-PLAN-EXECUTIVE-SUMMARY.md** (5 min read)
**Start here.** One-page summary of your mandate, schedule, priorities, and what success looks like.
- What you own and don't own
- 3-day schedule (simplified)
- Priority pyramid
- Key coordination rules
- Brand colours to memorize

### 2. **P4-QUICK-START.md** (10 min read)
**Reference during the build.** TL;DR version with checklists, quick reference, component list, and tips.
- 3-minute mandate summary
- Schedule overview
- Error codes to handle
- Component list at a glance
- Testing checklist
- Cut order if time is tight
- Brand colours + fonts + icons

### 3. **P4-FRONTEND-IMPLEMENTATION-PLAN.md** (30 min read + bookmark)
**The detailed playbook.** Hour-by-hour schedule with every component, prop, state, endpoint, and integration point.

**Sections:**
- Executive summary: your approach
- Day 1: Design tokens → Dashboard → Forms → Deployment
- Day 2: Inquiries → Quotes → Contact → Admin → Polish
- Day 3: QA → Rehearsal → Demo
- Integration points and dependencies
- API contracts and error codes
- Shared file ownership
- Definition of done

**Use as:** Your main reference during the 3-day build. Bookmark and return to this.

### 4. **P4-COMPONENT-ARCHITECTURE.md** (25 min read + bookmark)
**Component specifications.** Full file tree, component hierarchy, props, state, and data flow.

**Sections:**
- Complete file structure for all P4-owned code
- Each component with props and behaviour
- Layout component hierarchy
- Agent dashboard structure
- Inquiry/quote flow
- Contact inbox flow
- Admin verification flow
- Data flow and query keys
- Error handling strategy
- Styling approach (Tailwind tokens)

**Use as:** Reference when writing component code. Jump to the specific component you're building.

### 5. **P4-STRATEGY-SUMMARY.md** (15 min read)
**Your approach and philosophy.** How design + engineering work together in a hackathon.

**Sections:**
- Your mandate (1 sentence)
- Three deliverables you're making
- Why design-as-you-code works for this
- How you're coordinating with P3
- File ownership agreement
- Prioritization within P4's scope
- How you're handling the Master Spec requirement
- Definition of done
- Commitment and what you won't do

**Use as:** Reference if you feel lost or need to remember the "why" behind your approach.

---

## 🎯 BEFORE YOU START CODING (Day 1 09:00)

**Checklist:**

- [ ] Read `P4-PLAN-EXECUTIVE-SUMMARY.md` (5 min)
- [ ] Read `P4-QUICK-START.md` (10 min)
- [ ] Skim `P4-FRONTEND-IMPLEMENTATION-PLAN.md` sections for Day 1
- [ ] Bookmark all these files
- [ ] Prepare Tailwind config file template
- [ ] Prepare shadcn/ui component directory
- [ ] Have figma/wireframes open in another window
- [ ] Have Slack open for quick coordination with P3

**At 09:00:**
- Start with design tokens (1 hour)
- Build AppShell (2 hours)
- Then dashboard (2 hours)

---

## 📂 DOCUMENT BREAKDOWN

| Document | Length | Purpose | Read when |
|---|---|---|---|
| `P4-PLAN-EXECUTIVE-SUMMARY.md` | 5 min | Overview + priorities | First thing |
| `P4-QUICK-START.md` | 10 min | Checklist + reference | First thing or during build |
| `P4-FRONTEND-IMPLEMENTATION-PLAN.md` | 30 min | Detailed playbook | Main reference during build |
| `P4-COMPONENT-ARCHITECTURE.md` | 25 min | Component specs | When building components |
| `P4-STRATEGY-SUMMARY.md` | 15 min | Philosophy + approach | If lost or need clarity |

**Total reading time:** ~1.5 hours before you start coding.

---

## 🔑 KEY TAKEAWAYS (Memorize These)

### Your Mandate
```
Build the agent dashboard, listing wizard, inquiries, quotes, 
contact inbox, and admin console using design tokens that 
keep everything brand-consistent and responsive.
```

### Your Schedule
```
Day 1: Design tokens → Dashboard → Forms → Deploy
Day 2: Inquiries → Quotes → Contact inbox → Admin → Deploy
Day 3: QA → Rehearsal → Demo
```

### Your Priority
```
Tier 1 (must have): Dashboard, listings, quotes, contact inbox
Tier 2 (should have): Admin, responsive layout
Tier 3 (nice to have): Polish, animations, skeletons
```

### Your Collaboration Rules
```
- P3 owns lib/api.ts, lib/queries.ts, tailwind.config (you sync tokens)
- P1 owns backend, API contracts
- P2 owns inquiries, quotes, contact endpoints
- Agree on contracts by 10:00 Day 1
- Merge PRs before 18:00 each day
- Never put contact fields in list/bundle payloads
```

### Your Brand Colours
```
Navy #173B65    Blue #3478C8    Teal #168F83    Amber #F2B544
Background #F5F7FA    Text #172B43    Secondary #64748B
```

### Your Error Codes
```
402 LISTING_LIMIT_REACHED → open upgrade modal
402 QUOTE_LIMIT_REACHED → open upgrade modal
409 CONTACT_LIMIT_REACHED → show toast "already requested"
422 VALIDATION_ERROR → show field errors
Any other → toast with trace_id
```

---

## 📊 WHAT SUCCESS LOOKS LIKE

### End of Day 1
✅ Dashboard works on deployed URL  
✅ Photo upload works  
✅ Mobile layout intact  
✅ No console errors  

### End of Day 2
✅ Inquiries → quotes works  
✅ Contact inbox works  
✅ Full demo path works end-to-end  

### End of Day 3
✅ Demo rehearsal successful ×2  
✅ Responsive on 3 breakpoints  
✅ 8-minute demo runs smoothly  

---

## 💡 QUICK REFERENCE

### Component Checklist
- [ ] StatCards (KPI display)
- [ ] ListingsTable (agent's listings)
- [ ] ListingForm 3-step (property, unit, photos)
- [ ] PhotoUploader (Cloudinary)
- [ ] QuotaMeter (quota display)
- [ ] AgentCard (agent summary, no contact)
- [ ] InquiryList (inquiries for agent)
- [ ] QuoteSheet (quote form)
- [ ] ContactInbox (contact requests)
- [ ] ContactRequestRow (single request + actions)
- [ ] VerificationTable (admin queue)
- [ ] ListingModeration (flagged listings)
- [ ] AppShell (responsive nav)

### File Ownership
- **P4 owns:** components/agent/*, components/admin/*, components/listing/*, components/contact/*, components/layout/*, tailwind.config.ts
- **P3 owns:** lib/api.ts, lib/queries.ts, lib/schemas.ts, lib/auth.ts, middleware.ts
- **Shared agreement:** AppShell structure, design tokens, route protection

### Testing Checklist
- [ ] Mobile 375px viewport
- [ ] Tablet 768px viewport
- [ ] Desktop 1024px viewport
- [ ] No horizontal overflow
- [ ] No broken images
- [ ] No missing icons
- [ ] No console errors

---

## 🚀 HOW TO USE THESE DOCUMENTS

**Moment 1: Before coding (Day 1 09:00)**
1. Read `P4-PLAN-EXECUTIVE-SUMMARY.md`
2. Read `P4-QUICK-START.md`
3. Bookmark `P4-FRONTEND-IMPLEMENTATION-PLAN.md`

**Moment 2: During Day 1 (09:00–10:00)**
- Reference Day 1 09:00–10:00 section in Implementation Plan
- Create design tokens using the colour palette in Quick Start
- Build AppShell based on Architecture document

**Moment 3: During Day 1 (10:00–17:00)**
- Reference relevant component section in Architecture
- Reference relevant section in Implementation Plan for the day
- Use Quick Start for colour/font/icon reference

**Moment 4: During Day 2–3**
- Same as Moment 3
- If lost, re-read Strategy Summary or Executive Summary

**Moment 5: Day 3 rehearsal**
- Use Testing Checklist from Quick Start
- Review Definition of Done in Implementation Plan

---

## ❓ IF YOU'RE CONFUSED

| Question | Find in |
|---|---|
| What do I own? | Executive Summary or Strategy Summary |
| What's my schedule? | Executive Summary or Implementation Plan |
| What components do I build? | Architecture or Implementation Plan |
| What are the brand colours? | Quick Start |
| What errors do I handle? | Quick Start or Implementation Plan |
| How do I talk to P3? | Strategy Summary |
| How do I talk to P1/P2? | Implementation Plan: Integration section |
| What's my priority? | Executive Summary or Strategy Summary |
| What if time is tight? | Quick Start: Cut Order |
| Is this component P4 or P3? | Architecture: File Structure |

---

## 📞 DURING THE HACKATHON

**Slack channels to watch:**
- General sync at 09:00, 13:00, 09:30 (Day 2 & 3)
- Ping P3 immediately if you need API or query key questions
- Ping P1 immediately if endpoint not ready
- Ping P2 immediately if inquiry/quote/contact endpoint not ready

**You are not alone.** This is a 4-person team. Ask questions early.

---

## ⏰ TIME ESTIMATE FOR THIS PLAN

- **Reading all 5 docs:** ~1.5 hours
- **Bookmarking and organizing:** 15 minutes
- **Total prep time:** 2 hours max

That's worth it. You'll code 3x faster because you know exactly what to build.

---

## 🎓 WHAT YOU'LL HAVE AFTER 3 DAYS

✅ Working agent dashboard  
✅ Working listing wizard (3 steps + photo upload)  
✅ Working inquiry management + quotes  
✅ Working contact inbox  
✅ Working admin verification + moderation (stretch)  
✅ All responsive on mobile, tablet, desktop  
✅ Brand-consistent design (tokens everywhere)  
✅ No console errors  
✅ Integrated with P3's student side  
✅ 8-minute demo that tells the story  

---

**You've got everything you need. Now go build.** 🚀

---

## 📄 Document Index

1. **00-READ-ME-FIRST.md** (this file)
2. **P4-PLAN-EXECUTIVE-SUMMARY.md** ← Start here
3. **P4-QUICK-START.md** ← Bookmark this
4. **P4-FRONTEND-IMPLEMENTATION-PLAN.md** ← Main reference
5. **P4-COMPONENT-ARCHITECTURE.md** ← Component specs
6. **P4-STRATEGY-SUMMARY.md** ← Philosophy

---

**Questions before 09:00?** Ask now. After that, you're in build mode. 

Go build. 💪
