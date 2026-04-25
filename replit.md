# Workspace

## Overview

GetHired360 is a comprehensive recruitment platform designed to connect candidates with job opportunities and provide recruiters with a robust Applicant Tracking System (ATS). The platform features a full 12-section candidate profile dashboard, a complete candidate portal, and an admin ATS dashboard for managing jobs, applicants, and pipeline. It aims to streamline the recruitment process for both job seekers and employers, leveraging a green/black color scheme consistent with the GetHired360 brand. The project's ambition is to become a leading platform in the IT recruitment market, offering smart matching algorithms and an intuitive user experience.

## User Preferences

I prefer to work iteratively, focusing on one feature or section at a time. Please ask for confirmation before making significant changes to the existing codebase or introducing new major features. Provide clear explanations for any complex logic or architectural decisions. I value well-structured and readable code.

## System Architecture

The project is built as a pnpm monorepo using TypeScript, Node.js 24, and pnpm as the package manager.

**UI/UX Decisions:**
The platform adheres to a green/black color scheme. The frontend uses React with Vite, TailwindCSS for styling, shadcn/ui for UI components, React Query for data fetching, react-hook-form for form management, and Framer Motion for animations.
The candidate portal includes a 13-section landing page, a detailed job listing page with extensive filters, and dedicated pages for login, registration, candidate dashboard, print-ready CV, recruiter-shared profile view, help center, contact, privacy, and terms.
The SiteLayout wrapper in App.tsx provides two navigation modes: 1) Public website pages (Jobs, JobDetail, Services, HelpCenter, ContactUs, Privacy, Terms) use the shared Header (announcement bar + logo + nav links + Sign In + Post a Job) and Footer. 2) Candidate portal pages (Login, Register, CandidateDashboard, PublicProfile, RecruiterCandidateView) use the original Navbar (logo + Login/Register or Dashboard/Logout + notifications). The Header/Footer are excluded from the CandidateCV page (print), AdminLogin page, and all employer portal pages (EmployerLogin, EmployerRegister, EmployerDashboard). The homepage renders Header/Footer directly within Home.tsx (SiteLayout skips them for `/`).
The candidate dashboard features 12 profile sections (e.g., Profile Strength & AI Insights, Basic Profile, Education, Work Experience) and 5 portal sections (e.g., Jobs for You, My Applications, Saved Jobs, Cover Letter Generator, Account Settings).
The admin dashboard provides a full ATS experience with pages for login, dashboard overview, job management (create, edit, view), candidate management, and a dedicated skills categorization module. It features rich text editors (Tiptap) and section-wise saving for job forms.

**Technical Implementations:**
The backend API is built with Express 5. PostgreSQL is used as the database, managed by Drizzle ORM. Zod is used for validation, with `drizzle-zod` for schema integration. API codegen from an OpenAPI spec is handled by Orval. esbuild is used for CJS bundle builds.

**Feature Specifications:**
- **Candidate Profile:** Comprehensive 12-section profile including AI insights, education, experience, skills, certifications, projects, job preferences, and privacy settings.
- **Job Portal:** ATS-style job listings with match scoring, application tracking, saved jobs, notifications, and a cover letter generator.
- **Smart Match Scoring:** A 2-level algorithm (65% Core Matching: subcategory, skills, degree, subjects; 25% Preference Matching: location, job type, work mode; 10% Experience Matching) provides match scores (5-99%) for jobs based on candidate profiles.
- **Admin ATS:** Features include job CRUD, applicant pipeline management (applied to rejected), activity logging, detailed candidate views, a skill categorization module with CRUD operations and bulk import, an employers management module with full CRUD, search, and job-employer linking, and a lead management module with CRUD, Excel import, responsible person management, and per-lead requirements collection (sub-table with Sr, Required Staff, Number of Staff, Urgency, Type of Job, Location, Package Preferences). User Roles module with permissions matrix (View/Create/Edit/Delete across all modules). User Management with role assignment, password reset (superadmin only), active/inactive status. Lead ID format: GH-Lead-XXXX. Lead irrelevant marking with red row highlighting.
- **Employer Portal:** Employer registration (name, email, phone, company name, password) and login at `/employer-register` and `/employer-login`. Employer dashboard at `/employer/:id` with company profile, quick actions (Post a Job, Submit Requirements, Browse Candidates). Blue color scheme to differentiate from candidate green. API routes at `/api/employers/register`, `/api/employers/login`, `/api/employers/me/:id`.
- **Services Page:** `/services` page with three hiring packages (Starter PKR 10,000, Professional Half Salary, Premium Full Salary), Why Choose section, How It Works 4-step process, and CTA footer.
- **Job Requirement / Proposal Page:** Public page at `/proposal/:id` that displays an employer requirement as a "Job Requirement" document. All sections are editable by the client — inline editing with hover-to-edit pattern. Features: job stage pipeline (clickable stages from Requirement Gathering to Hired/Closed), employer info with company complete address, job details with skills picker (from master skills tree), package selection (clickable cards), payment info, and comments section. API: `GET/PUT /api/employers/proposal/:id`, `GET /api/employers/proposal/skills/all`, comments CRUD. Admin can moderate comments from Requirements detail view. DB fields: `companyAddress`, `jobStage` on `employer_requirements` table.
- **Authentication:** Candidate authentication uses email-based login with localStorage for session management. Employer authentication uses email/password login with localStorage for session management. Admin authentication uses server-side token-based JWT-like tokens with a 24-hour expiry, requiring a bearer token for all protected routes.

**System Design Choices:**
The monorepo structure separates `artifacts` (deployable applications like `api-server`, `admin-dashboard`, `recruitment-platform`) from `lib` (shared libraries like `api-spec`, `api-client-react`, `api-zod`, `db`). Each package is a composite TypeScript project.
Database schema includes tables for candidate profiles, education, experience, skills, certifications, projects, job preferences, privacy settings, security settings, profile insights, and documents. Master skill tables (`master_skill_categories`, `master_skill_subcategories`, `master_skills`) enable hierarchical skill management. Portal tables include `published_jobs`, `job_applications`, `saved_jobs`, and `notifications`. Admin-specific tables are `admin_users` and `activity_logs`. Employer tables include `employers` (with `password_hash` for auth) and `employer_requirements`.

## External Dependencies

- **Database:** PostgreSQL
- **ORM:** Drizzle ORM
- **API Framework:** Express 5
- **Validation:** Zod, `drizzle-zod`
- **API Codegen:** Orval (from OpenAPI spec)
- **Frontend Framework:** React
- **Build Tool:** Vite, esbuild
- **Styling:** TailwindCSS
- **UI Components:** shadcn/ui
- **State Management/Data Fetching:** React Query
- **Form Management:** react-hook-form
- **Animations:** Framer Motion
- **Rich Text Editor:** Tiptap
- **HTML Sanitization:** DOMPurify

### Admin Candidates Table
- **Profile Status** (global): New, Reviewed, Verified, Blacklisted — inline dropdown, stored in `candidate_profiles.profile_status`
- **Hiring Stage** (global): Applied, Screening, Shortlisted, Interview, Offered, Hired, Rejected — unified across Candidates table, Jobs applicants, CandidateDetail, and Pipeline view; inline dropdown stored in `candidate_profiles.current_stage`; changes from Jobs applicants auto-sync to candidate profile and vice versa
- **Skill Based** (global): Blue Collar, Grey Collar, White Collar, New Collar — inline dropdown with unassign, stored in `candidate_profiles.skill_based`
- All three editable directly in table with auto-save and toast feedback
- Filter panel includes Profile Status, Hiring Stage, and Skill Based dropdowns (combination filtering supported)
- Actions dropdown includes "Login" button to impersonate candidate in their portal (opens new tab via `/admin-login?id=&name=`)

### Job Application Profile Completeness
- Before applying for any job, these fields must be complete: Phone, Email, Country, State, City, Area, Professional Summary, Education (at least 1 record), Skills (at least 1 record), Job Preferences (must exist)
- Backend validation in `POST /api/jobs/:id/apply` returns 422 `{ error: "incomplete_profile", missingFields: [...] }` when any required field is missing
- Frontend apply modals (both `JobDetail.tsx` and `JobsSection.tsx`) display amber warning with missing field badges and "Go to Dashboard" link when profile is incomplete; Submit button is hidden until profile is complete
- All modal close paths (backdrop, X button, Cancel) properly reset the missing fields state

### Education Grade Display
- All education grades displayed as percentage only (no GPA/CGPA)
- Label reads "Percentage" or "Percentage (%)" across candidate portal form, candidate dashboard cards, admin candidate detail table, CV template, and public profile
- Backend `normalizePercentage()` in candidates.ts auto-converts GPA/CGPA values to percentage on create/update
- If value lacks "%" suffix, it is auto-appended in frontend display
- Existing GPA data in DB was bulk-converted to percentage (GPA × 100/4)

### Email & Phone Verification
- OTP-based verification flow for candidate email and phone
- API: POST `/api/candidates/verification/send-otp` and POST `/api/candidates/verification/verify-otp`
- OTPs stored in-memory with 5-minute expiry; demo mode shows code in UI
- Clickable "Unverified" badges on candidate dashboard header trigger verification modal
- DB columns: `candidate_profiles.email_verified`, `candidate_profiles.phone_verified`

### Interview Evaluation System
- Full evaluation form at `/admin/jobs/:jobId/evaluate/:candidateId` with 6 sections
- DB table: `interview_evaluations` with skills evaluation, other evaluation, red flags, overall rating, final decision
- API: CRUD endpoints under `/api/admin/evaluations` plus prefill from candidate profile
- JobDetail applicants table shows evaluation summary columns (Round, Rating, Decision, Interviewer, Evaluated) with Evaluate/Re-evaluate action button
- Evaluation final decisions auto-sync to application status: reject→rejected, hire→hired, recommended→offered, next_interview→interview
- Lifecycle emails triggered automatically on status changes and evaluation decisions

### Email Notification System
- SMTP email service at `artifacts/api-server/src/lib/email.ts` using Nodemailer
- **DB-first configuration**: SMTP settings stored in `email_settings` table (key-value), with env vars as fallback; 30-second cache for performance
- Templates: registration_candidate, registration_employer, forgot_password, application_submitted, shortlisted, interviewed, offered, rejected, hired, requirementSubmitted, adminNotification
- Dynamic variables: `first_name`, `job_title`, `company_name`, `login_link`, `reset_link`
- **Trigger-based sending**: All email sends go through `sendTriggeredEmail(triggerKey, options)` which checks `isTriggerEnabled(key)` before dispatching; admins can disable any trigger from the UI
- Disabled triggers stored as JSON array in `email_settings` table under key `disabled_triggers`
- Admin notification email reads from DB via `getAdminNotificationEmail()` (not `process.env`)
- Lifecycle emails triggered from: candidate/employer registration, job application, application status changes (shortlisted/interviewed/offered/rejected/hired), evaluation decisions (eval_reject/eval_hire/eval_recommended), requirement submissions
- All sends are fire-and-forget (`.catch(() => {})`) — non-blocking
- Env vars (fallback): SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM_NAME, SMTP_FROM_EMAIL, ADMIN_NOTIFICATION_EMAIL
- **Admin Email Management page** at `/admin/email`:
  - SMTP Configuration: Editable form with save/cancel, test connection
  - Email Triggers: Toggle switches to enable/disable each trigger; changes saved via `PUT /api/admin/email/triggers/:key`
- API: GET/PUT `/api/admin/email/config`, GET `/api/admin/email/templates`, GET `/api/admin/email/triggers`, PUT `/api/admin/email/triggers/:key`, GET `/api/admin/email/preview/:templateId`, POST `/api/admin/email/test`

### Requirements Payment & T&C Module
- 6 new columns on `employer_requirements` table: `termsAndConditions` (text), `proposedCharges` (numeric for decimal support), `chargesType` (text, default "per_hire"), `chargesNotes` (text), `paymentStatus` (text, default "unpaid"), `payments` (jsonb array)
- Charges types: per_hire, percentage (% of CTC), fixed, retainer
- Payment statuses: unpaid, partial, paid, refunded, waived
- Payment records: array of {amount, date, method, reference, notes} stored as JSONB
- Payment methods: bank_transfer, cheque, cash, online, other
- Form has two new collapsible sections: "Terms & Charges" and "Payment Tracking"
- Detail view shows Terms & Charges card and Payment Status card with payment history table
### Chat Inbox & Lead Capture (Phase 1 — shipped Apr 25, 2026)
Unified inbox for inbound conversations from WhatsApp Cloud API, Facebook Messenger, Instagram DMs, and a website chat widget. Lead capture is the bot's only role for now; the visual flow builder is Phase 2.

**Schema** (`lib/db/src/schema/inbox.ts`)
- `channel_accounts` — one row per channel (whatsapp/messenger/instagram/webchat). Columns: `channel` (unique), `displayName`, `isEnabled`, `config` JSONB (tokens/IDs), `webhookVerifyToken`, `lastVerifiedAt`, `lastError`.
- `conversations` — one row per (channelAccount, externalUserId). Tracks `lastMessageAt`, `unreadCount`, `status` (open/resolved/spam), `assignedTo`, `leadId` (FK to existing leads table).
- `chat_messages` — direction in/out, optional `externalMessageId` for idempotency, `payload` raw JSON, `status`, `errorMessage`, `sentByAdminId/Name`.

**Backend** (`artifacts/api-server/src/`)
- `lib/messaging.ts` — `verifyMetaSignature` (HMAC SHA-256, **fail-closed** when `appSecret` missing unless `ALLOW_UNSIGNED_WEBHOOKS=true` is set), `rateLimit` sliding-window helper, `ingestInbound` (idempotent upsert + auto-lead creation gated by channel/contact info), `sendOutbound` (calls Meta Graph API for whatsapp/messenger/instagram, no-op for webchat).
- `routes/webhooks.ts` — public endpoints `/api/webhooks/{whatsapp,messenger,instagram}` (GET verify + POST receive with signature check) and `/api/webhooks/webchat` (POST + GET poll for the widget) protected by per-IP and per-session rate limits (10/min IP, 5/min session, 200/hour IP).
- `routes/inbox.ts` — admin-only CRUD for conversations and channel configs. Mounted at `/api/inbox`. Reuses admin sessions via a global handle exposed by `routes/admin.ts` (`global.__adminSessions`) to avoid touching the 3.5k-line admin route file.
- `app.ts` — `express.json()` now uses a `verify` callback that captures `req.rawBody` so webhook handlers can validate signatures against the original bytes.
- New-conversation admin email notification reuses `sendEmail` and the `ADMIN_NOTIFICATION_EMAIL` env var.

**Admin UI** (`artifacts/admin-dashboard/src/`)
- `pages/Inbox.tsx` — left list with channel/status filters + search, right pane with chronological message thread, reply textarea, resolve/spam/delete actions, lead linkage indicator, polls every 8–15s.
- `pages/ChannelSettings.tsx` — tabbed config for the four channels with masked secret fields, auto-generated webhook verify token, copy-to-clipboard for callback URL + token, last-verified-at indicator.
- `lib/api.ts` — added `getInboxConversations`, `getInboxConversation`, `sendInboxMessage`, `setConversationStatus`, `assignConversation`, `linkConversationLead`, `getChannels`, `updateChannel` (target `/api/inbox/*`).
- Sidebar (`components/Layout.tsx`) gained "Inbox" and "Channels" entries; routes registered in `App.tsx` under `/inbox` and `/channels`.

**Spam controls / data hygiene**
- Webchat: anonymous conversations (no phone or email) do **not** auto-create a lead; they auto-promote when the visitor shares contact info.
- WhatsApp/Messenger/Instagram: identity is implicit in the channel id, so leads are created on first inbound.
- All Meta webhook POSTs must carry a valid `X-Hub-Signature-256`; otherwise 401.

**Phase 2 (next)**
- Visual flow builder (drag/drop nodes: trigger, send, condition, save-lead, wait, branch) with publish + test runner.
