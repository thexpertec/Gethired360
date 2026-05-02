# Overview

GetHired360 is a comprehensive recruitment platform designed to connect candidates with job opportunities and provide recruiters with a robust Applicant Tracking System (ATS). It features a full 12-section candidate profile dashboard, a complete candidate portal, and an admin ATS dashboard for managing jobs, applicants, and pipeline. The platform aims to streamline recruitment for job seekers and employers, leveraging a green/black color scheme. The project's ambition is to become a leading platform in the IT recruitment market through smart matching algorithms and an intuitive user experience.

# User Preferences

I prefer to work iteratively, focusing on one feature or section at a time. Please ask for confirmation before making significant changes to the existing codebase or introducing new major features. Provide clear explanations for any complex logic or architectural decisions. I value well-structured and readable code.

# System Architecture

The project is built as a pnpm monorepo using TypeScript, Node.js 24, and pnpm.

## UI/UX Decisions
The platform adheres to a green/black color scheme. The frontend uses React with Vite, TailwindCSS, shadcn/ui, React Query, react-hook-form, and Framer Motion.
The candidate portal includes a 13-section landing page, detailed job listings with filters, and pages for login, registration, dashboard, print-ready CV, recruiter-shared profile view, help center, contact, privacy, and terms. A `SiteLayout` wrapper manages two navigation modes: public website pages use a shared `Header` and `Footer`, while candidate portal pages use a `Navbar`. The `Header`/`Footer` are excluded from the `CandidateCV` page, `AdminLogin`, and all employer portal pages.
The candidate dashboard features 12 profile sections and 5 portal sections. The admin dashboard provides a full ATS experience with job, candidate, and skills management, including rich text editors and section-wise saving.
The employer portal uses a blue color scheme, with dedicated registration, login, and dashboard pages, including company profile management and quick actions.

## Technical Implementations
The backend API is built with Express 5. PostgreSQL is used as the database, managed by Drizzle ORM. Zod is used for validation with `drizzle-zod`. API codegen from an OpenAPI spec is handled by Orval. esbuild is used for CJS bundle builds.

## Feature Specifications
- **Candidate Profile:** A comprehensive 12-section profile with AI insights, education, experience, skills, certifications, projects, job preferences, and privacy settings.
- **Job Portal:** ATS-style job listings with match scoring, application tracking, saved jobs, notifications, and a cover letter generator.
- **Smart Match Scoring:** A 2-level algorithm (65% Core, 25% Preference, 10% Experience) provides match scores (5-99%).
- **Admin ATS:** Job CRUD, applicant pipeline management, activity logging, candidate views, skill categorization (CRUD, bulk import), employers management (CRUD, search, job linking), lead management (CRUD, Excel import, responsible person, per-lead requirements), user roles with permissions matrix, and user management.
- **Employer Portal:** Employer registration/login, dashboard with company profile, and quick actions.
- **Services Page:** Displays three hiring packages, a "Why Choose" section, a "How It Works" process, and a CTA footer.
- **Job Requirement / Proposal Page:** Public page (`/proposal/:id`) displaying an employer requirement document with inline editing, job stage pipeline, employer info, job details with skills picker, package selection, payment info, and comments section.
- **Authentication:** Candidate and Employer authentication use email-based login with localStorage. Admin authentication uses server-side token-based JWT-like tokens with a 24-hour expiry.
- **Admin Candidates Table:** Global profile status, hiring stage, and skill-based classifications with inline editing, auto-save, and filter panel. Includes a "Login" button to impersonate candidates.
- **Job Application Profile Completeness:** Backend validation ensures required fields are complete before application submission. Frontend displays warnings and disables submission until complete.
- **Education Grade Display:** All education grades are displayed as percentages; backend `normalizePercentage()` converts GPA/CGPA.
- **Email & Phone Verification:** OTP-based verification for candidate email and phone.
- **Interview Evaluation System:** Comprehensive evaluation form with 6 sections, evaluation summary in job applicant tables, and auto-sync of decisions to application status.
- **Email Notification System:** SMTP email service via Nodemailer with DB-first configuration for settings and templates. Supports trigger-based sending with admin-manageable toggles.
- **Requirements Payment & T&C Module:** Adds payment-related columns to `employer_requirements` table including proposed charges, charge type, payment status, and a JSONB array for payment records.
- **Chat Inbox & Lead Capture:** Unified inbox for WhatsApp, Facebook Messenger, Instagram DMs, and website chat. Features channel accounts, conversations, chat messages, signature verification, rate limiting, and inbound message ingestion with auto-lead creation. Admin UI for managing conversations and channel settings. Includes spam controls and data hygiene mechanisms.

## System Design Choices
The monorepo structure separates `artifacts` (deployable applications) from `lib` (shared libraries). Each package is a composite TypeScript project. The database schema includes tables for candidate profiles, education, experience, skills, certifications, projects, job preferences, privacy/security settings, profile insights, documents, master skill tables, portal tables, admin-specific tables, and employer tables.

# External Dependencies

- **Database:** PostgreSQL
- **ORM:** Drizzle ORM
- **API Framework:** Express 5
- **Validation:** Zod, `drizzle-zod`
- **API Codegen:** Orval
- **Frontend Framework:** React
- **Build Tool:** Vite, esbuild
- **Styling:** TailwindCSS
- **UI Components:** shadcn/ui
- **State Management/Data Fetching:** React Query
- **Form Management:** react-hook-form
- **Animations:** Framer Motion
- **Rich Text Editor:** Tiptap
- **HTML Sanitization:** DOMPurify
- **Email Service:** Nodemailer
### For Employers Landing Page + Lead-Capture Popup
- **Page:** `artifacts/recruitment-platform/src/pages/ForEmployers.tsx` mounted at `/for-employers` (alias `/hire`).
- **Sections:** Hero, Stats Bar, Pain Points, 6-Step Procedure (collect industry leaders → match → screen → interview → assess → detailed hiring), What You Save, Smart Features, Testimonials, Pricing Tease, FAQ, Final CTA.
- **Every CTA opens a lead-capture popup** (`components/LeadInquiryDialog.tsx`) instead of routing away. The popup collects Name, Phone, Company Name (required) plus optional Email and City. Subtitle: "One of our representatives will call you to collect your requirements and share the best candidate options."
- **On submission** the popup transitions to a success state inside the same dialog with a primary CTA "Register & Submit Requirements" → `/employer-register` so the visitor can self-serve while waiting for the call. A secondary "I'll wait for the call" closes the dialog.
- **Responsive:** modal uses `w-[calc(100vw-1.5rem)] max-w-md sm:max-w-lg max-h-[92vh] overflow-y-auto` for tablet/mobile fit, with `inputMode` and `autoComplete` hints on every field.
- **Backend:** `POST /api/public/lead-inquiry` (in `artifacts/api-server/src/routes/public.ts`, mounted at `/api/public`). Public, unauthenticated. Inserts into `leads` table with `source` set to the originating CTA (e.g. "Hero — Submit Your Hiring Need", "FAQ", "Final CTA"). Validates name/phone/company, fires admin notification email when `ADMIN_NOTIFICATION_EMAIL` is set.
- **Abuse controls:** `rateLimit` from `lib/messaging.ts` — 5 submissions / minute / IP and 30 / hour / IP, returning 429.
- **Header nav:** "For Employers" link added to the public site `Header.tsx`.

### Sales Officer Role + Auto-Assignment of Leads
- **Role:** A "Sales Officer" entry in the `roles` table is auto-seeded by the API server on startup (`ensureSalesOfficerRole()` in `artifacts/api-server/src/lib/leadAssignment.ts`). Default permissions: `dashboard.view`, `leads.view/create/edit`. Edit it in **Admin → Roles** like any other role.
- **How it works:** Any admin user assigned this role (via the User Management page, "Permission Role" dropdown) is part of the round-robin pool. The user's `isActive` flag controls participation — deactivating someone immediately removes them from the rotation; reactivating puts them back in.
- **Algorithm (round-robin):** New leads are assigned to the active sales officer with the **fewest existing leads**. Ties are broken by **least-recently-assigned**, then by user id (deterministic). The pool is recomputed on every assignment so the distribution stays balanced even when officers are added/removed mid-stream.
- **Atomic claim:** The UPDATE that records the assignee is guarded by `assigned_admin_user_id IS NULL`, so concurrent calls on the same lead can't double-assign or send duplicate notification emails. (Across many *different* leads in the same tick the distribution is eventually balanced rather than strictly per-request balanced — fine for sales-lead volumes.)
- **Lead schema:** Added `assigned_admin_user_id` (FK to admin_users.id, nullable) and `assigned_at` columns to `leads` table. The existing `responsible_person` varchar is kept in sync with the chosen officer's name so the existing Leads admin UI continues to display the assignee badge.
- **Trigger points:** Auto-assignment runs (fire-and-forget, so it never blocks the request) on:
  1. `POST /api/public/lead-inquiry` — every website popup submission
  2. `POST /api/admin/leads` — manual lead creation in admin (only if no `responsiblePerson` was specified)
  3. `POST /api/admin/leads/import` — Excel/CSV import (per-row, only if responsible column wasn't mapped)
- **Notification email:** When a lead is assigned, the chosen officer receives a branded HTML email with the lead's name, phone, company, email, city, source, and note. Admin notification email (configured in Email Management) still goes out separately. If SMTP isn't configured, the assignment still happens — only the email is skipped.
- **Edge cases:**
  - **Zero active officers** → lead is still saved (status="New"), just unassigned. Admins can manually assign from the Leads page.
  - **Manually-set responsible person on create** → no auto-assignment (admin override wins).
  - **Re-assignment** of existing leads is not done by this rotation; admins can still change `responsiblePerson` via the existing PUT `/api/admin/leads/:id`.

### Bug Fixes — Lead Address, Payment Status, Charges-on-Conversion (May 2026)
Three reported bugs fixed:
- **Company complete address now flows Lead → Requirement → Job:** Added `company_address text` column to `leads` table (DDL applied via `ALTER TABLE leads ADD COLUMN IF NOT EXISTS company_address text`; matching column already existed on `employer_requirements`). API now reads/writes `companyAddress` on `POST/PUT /api/admin/leads`, `POST /api/public/lead-inquiry`, `POST /api/admin/leads/import` (header detected by "address"), and `POST/PUT /api/admin/requirements`. Admin UIs updated: Leads create/edit, LeadDetail edit + read-only display, Requirements create/edit (with autofill from selected lead), and Requirement detail card.
- **Payment status visible on proposal:** Each payment record in `employer_requirements.payments` JSON now carries an optional `status` field (`received`/`pending`/`failed`). New payments default to `"received"` in the admin Requirements form, with a per-row dropdown. `recruitment-platform/src/pages/Proposal.tsx` payment table changed its fallback from `"pending"` → `"received"` and added correct color cases for all three statuses.
- **Charges/notes carried into the converted Job:** `POST /api/admin/requirements/:id/convert` builds an `internalNotesParts` array from `proposedCharges` (formatted as PKR or %), `chargesType` (label-mapped to "Per Hire"/"Monthly Retainer"/"Fixed Amount"/"Percentage of Salary" matching the actual enum values), `chargesNotes`, `termsAndConditions`, and `adminNotes`, joined with `\n\n` and stored on `published_jobs.notes` (the recruiter-only Internal Notes field).

### Admin Dashboard Analytics Upgrade (May 2026)
The admin dashboard (`artifacts/admin-dashboard/src/pages/Dashboard.tsx`) was fully redesigned from a basic 4-card layout to a rich analytics hub:
- **8 KPI cards (2 rows of 4):** Total Candidates (with weekly/monthly deltas), Total Leads (with won count), Applications (shortlisted/hired), Hire Rate %, Open Jobs (closing soon/drafts), Shortlisted pipeline count, Lead Conversion Rate %, and Total Proposals (converted count).
- **6-Month Activity Trend chart:** Recharts `ComposedChart` showing Applications (bars), Hired (bars), and New Candidates (line) over the last 6 rolling months.
- **Recruitment Funnel:** Visual horizontal progress bars showing Applications → Shortlisted → Hired with percentage conversion at each stage.
- **Lead Pipeline chart:** Horizontal `BarChart` showing lead counts by status (New/Contacted/Qualified/Proposal/Negotiation/Won/Lost) with per-status colour coding.
- **Package Preferences pie chart:** Shows Starter/Professional/Premium package selection distribution from `employer_requirements`.
- **Lead Sources mini-chart:** Top 6 lead sources as proportional bar strips.
- **Top Jobs by Applications:** Ranked list of jobs with application counts, company, and status badges, linking to job detail pages.
- **Recent Activity Feed:** Last 10 activity log entries with entity-type icon, description, performer name, and relative timestamp.
- **API endpoint extended:** `GET /api/admin/dashboard/summary` (no auth required) now returns all of the above in a single call — monthly trends for both applications and candidates, lead pipeline, package chart, top jobs, and recent activity. The dashboard auto-refreshes every 60 seconds.

### Mobile Performance Optimizations (Apr 2026)
After a Lighthouse mobile audit on Slow 4G showed FCP 3.4s / LCP 3.8s / Speed Index 4.7s for the public site, three changes were applied to the recruitment-platform artifact:
- **Route code-splitting (`src/App.tsx`):** All routes except `Home` are now `React.lazy(() => import(...))` behind a top-level `<Suspense>` with a near-empty fallback. Build output went from a single monolithic bundle to ~30 small chunks (CandidateDashboard 156 kB, ForEmployers 55 kB, etc.) loaded only on navigation. First-time Home visitors download ~125 kB gzip JS instead of the full app.
- **Non-blocking Google Fonts (`index.html`):** The Inter stylesheet is now loaded via `<link rel="preload" as="style" onload="this.rel='stylesheet'">` with a `<noscript>` fallback, so the font download no longer blocks the first paint.
- **Vendor chunk-split (`vite.config.ts`):** `manualChunks` separates `react`/`react-dom`/`wouter`, `@tanstack/react-query`, and `lucide-react` into their own long-cacheable bundles, so visitors only re-download these when the underlying lib version changes — not on every deploy.
