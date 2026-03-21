# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite, TailwindCSS, shadcn/ui, React Query, react-hook-form, Framer Motion

## Application: GetHired360 — Full Candidate Portal

A full-featured recruitment platform with a 12-section candidate profile dashboard plus a complete candidate portal. Green/black color scheme matching the GetHired360 brand.

### Pages
- `/` — Landing page (13 sections: top bar, sticky header, hero slider, brand logos, featured jobs from API, sticky CTA bar, why section, stats, how it works, CV builder, get hired steps, hire fast steps, footer)
- `/jobs` — Full job listing page (category toggles with counts, full-width search across title/company/category/skills/location/type/mode, collapsible filters panel with job type/work mode/location/education/salary/experience/status/posted date, 3-column card grid with Apply Now + Save)
- `/login` — Email/phone + password login (POST /api/candidates/login with bcrypt verification)
- `/register` — Candidate registration with password (bcrypt hashed, stored as passwordHash)
- `/candidate/:id` — Full candidate dashboard (12 profile + 5 portal sections)
- `/candidate/:id/cv` — Print-ready CV page for PDF download
- `/recruiter/:id` — Shared candidate profile view (accessed via candidate-shared links, no public listing)
- `/help` — Help Center (FAQ page with expandable categories)
- `/contact` — Contact Us (contact form + info)
- `/privacy` — Privacy Policy
- `/terms` — Terms of Service

### Candidate Dashboard Sections

**Profile Group:**
1. Profile Strength & AI Insights (auto-calculated completion %, resume score, suggestions)
2. Basic Profile Information (name, photo, email, phone, CNIC, DOB, gender, city, social)
3. Professional Overview (word-count-aware summary)
4. Education Details (repeatable)
5. Work Experience (repeatable)
6. Skills & Expertise (repeatable, primary toggle)
7. Certifications & Courses (repeatable)
8. Portfolio / Projects (repeatable, clickable links)
9. Strengths & Areas of Improvement (two subsections)
10. Job Preferences (multi-select fields, salary, availability)
11. Visibility & Privacy (public/private toggle)
12. Download CV (PDF download via print-ready /cv page)

**Candidate Portal Group:**
13. Jobs for You — ATS-style job cards with: bold title + match score badge, company name, info chips (Location/Job Type/Work Mode/Salary), Key Highlights box (Experience/Education/Category), HTML-stripped summary with Read More toggle, skills as green tags (+N more), footer with Apply Now/View Details/posted time, bookmark icon, expandable details (DOMPurify-sanitized HTML for Overview/Responsibilities/Requirements/Benefits)
14. My Applications (status tracking: pending → reviewed → shortlisted → interview)
15. Saved Jobs (bookmarked jobs with quick apply)
16. Cover Letter Generator (3 templates: Professional, Creative, Concise; copy & download)
17. Account Settings (Login Info, Change Password with strength meter, Security/2FA)

### Navbar Features
- Notification bell with unread count badge and dropdown
- Candidate first name shown when logged in
- Login/Logout with localStorage session (candidateId, candidateName)
- Recruiter View button

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   │   └── src/routes/
│   │       ├── candidates.ts  # Profile CRUD routes
│   │       ├── jobs.ts        # Jobs/applications/notifications routes
│   │       ├── admin.ts       # Admin ATS API routes (auth, jobs CRUD, pipeline, skills CRUD)
│   │       └── skills.ts     # Public skills API (categories, search, tree)
│   ├── admin-dashboard/    # Admin ATS Dashboard (React + Vite)
│   │   └── src/pages/      # Login, Dashboard, Jobs, JobDetail, CreateJob, EditJob, Candidates, Skills
│   └── recruitment-platform/ # React + Vite frontend
│       └── src/
│           ├── pages/
│           │   ├── CandidateDashboard.tsx
│           │   ├── CandidateCV.tsx  (print-ready PDF page)
│           │   └── Login.tsx
│           └── components/dashboard/
│               ├── JobsSection.tsx        (Jobs For You, My Applications, Saved Jobs)
│               ├── AccountSettingsSection.tsx
│               └── CoverLetterSection.tsx
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/candidates.ts  # All 16 tables
```

## Database Schema

**Profile Tables:**
- `candidate_profiles` — core profile data (includes `currentStage` for ATS pipeline tracking)
- `candidate_education` — education records (repeatable)
- `candidate_experience` — work history (repeatable)
- `candidate_skills` — skills with proficiency (repeatable, optional `masterSkillId` FK to master_skills)
- `candidate_certifications` — certs and courses (repeatable)
- `candidate_projects` — portfolio projects (repeatable)
- `candidate_strengths` — strengths/improvements (repeatable, type field)
- `candidate_job_preferences` — job preferences (one per candidate; includes currentSalary, availability)
- `candidate_privacy_settings` — visibility settings (one per candidate)
- `candidate_security_settings` — notification settings (one per candidate)
- `candidate_profile_insights` — auto-calculated completion + AI scores
- `candidate_documents` — uploaded CVs/resumes

**Master Skills Tables:**
- `master_skill_categories` — 13 skill categories (IT & Software, Data & Analytics, etc.)
- `master_skill_subcategories` — subcategories per category (Frontend Development, Backend Development, etc.)
- `master_skills` — 340 individual skills linked to categories/subcategories

**Portal Tables:**
- `published_jobs` — 15 seeded Pakistan IT market jobs with full details
- `job_applications` — candidate applications with status tracking
- `saved_jobs` — bookmarked jobs per candidate
- `notifications` — candidate notifications (type: info, job_match, application)

## API Routes

**Candidates (`/api/candidates`):**
- `GET/POST /api/candidates` — list/create candidates
- `POST /api/candidates/login` — email login → returns {id, fullName, email}
- `GET/PUT /api/candidates/:id` — get/update profile
- All profile section CRUD routes (education, experience, skills, etc.)

**Skills (`/api/skills`):**
- `GET /api/skills/categories` — list all master skill categories
- `GET /api/skills/subcategories?categoryId=X` — subcategories (optionally filtered by category)
- `GET /api/skills/search?q=X&categoryId=X&subcategoryId=X&limit=N` — search skills with category/subcategory names
- `GET /api/skills/tree` — full hierarchical tree (categories > subcategories > skills)

**Jobs (`/api/jobs`):**
- `GET /api/jobs` — list active jobs with optional match scoring (candidateId param)
  - Query params: candidateId, search, location, workMode, jobType, industry
- `GET /api/jobs/:id` — single job detail
- `POST /api/jobs/:id/apply` — apply to job (creates notification)
- `POST /api/jobs/:id/save` — save a job
- `DELETE /api/jobs/:id/save` — unsave a job
- `GET /api/jobs/candidates/:id/applications` — list applications with job details
- `GET /api/jobs/candidates/:id/saved` — list saved jobs with match scores
- `GET /api/jobs/candidates/:id/notifications` — list notifications
- `PUT /api/jobs/candidates/:id/notifications/:notifId/read` — mark notification read
- `PUT /api/jobs/candidates/:id/notifications/read-all` — mark all read

**2-Level Smart Match Scoring Algorithm:**
Level 1 — Core Matching (65% weight):
- Subcategory match: 15% (job category vs candidate skill categories)
- Skills overlap: 25% (case-insensitive name matching)
- Degree match: 15% (education level comparison with partial scoring)
- Subjects match: 10% (job required subjects vs candidate major subjects)
Level 2 — Preference Matching (25% weight):
- Location: 10% (candidate preferred locations vs job location)
- Job type: 8% (Full-time/Part-time preference match)
- Work mode: 7% (Remote/Onsite/Hybrid preference match)
Experience Matching (10% weight):
- Full score if candidate meets/exceeds requirement
- Partial score (70%) if slightly below
- Low score if far below
Scores range 5-99%, jobs sorted descending by match score.

## Admin ATS Dashboard (`/admin/`)

A full admin ATS (Applicant Tracking System) dashboard for managing jobs, applicants, pipeline, and analytics.

### Admin Pages
- `/admin/login` — Admin login with email/password (bcrypt, server-side token auth)
- `/admin/` — Dashboard with summary cards (total jobs, applications, hired, closing soon)
- `/admin/jobs` — Jobs listing with search, filters, pagination, bulk actions
- `/admin/jobs/new` — Single-page ATS job form (scrollable sections with sticky nav, per-section save, Tiptap rich text editors)
- `/admin/jobs/:id` — Job detail with tabs (Overview, Applicants, Pipeline, Activity)
- `/admin/jobs/:id/edit` — Same single-page ATS form in edit mode (pre-filled, section-wise PATCH saves)
- `/admin/candidates` — ATS candidate table with search, filters, sorting, bulk actions, stage management, pagination
- `/admin/candidates/:id` — Full candidate profile view (tabs: Overview, Education, Experience, Skills, Certifications, Projects, Applications)

### Admin API Routes (`/api/admin/`)
- `POST /api/admin/login` — Returns user + token (24h expiry)
- All other admin routes require `Authorization: Bearer <token>` header
- Jobs CRUD, status changes, duplicate, assign recruiter, bulk actions
- `PATCH /api/admin/jobs/:id/section` — Section-wise save (basicInfo, requirements, description, settings)
- Applicant pipeline stages: applied → screening → shortlisted → interview → offered → hired → rejected
- Activity log per job for audit trail
- `GET /api/admin/candidates` — Rich candidate list with insights, skills, education, experience, applications data; search/filter/sort/pagination
- `GET /api/admin/candidates/:id` — Full candidate profile with all related data (education, experience, skills, certifications, projects, strengths, preferences, documents, applications)
- `DELETE /api/admin/candidates/:id` — Delete candidate
- `PUT /api/admin/candidates/:id/stage` — Update candidate pipeline stage
- `POST /api/admin/candidates/bulk-action` — Bulk delete or stage update

**Skills Management (`/api/admin/skills/`):**
- `GET /api/admin/skills/all?search=&categoryId=&subcategoryId=` — List all skills with joins (filterable)
- `GET /api/admin/skills/categories` — List all categories
- `GET /api/admin/skills/subcategories?categoryId=` — List subcategories with category name
- `GET /api/admin/skills/stats` — Counts (total) for categories, subcategories, skills
- `POST /api/admin/skills/categories` — Create category
- `PUT /api/admin/skills/categories/:id` — Update category
- `DELETE /api/admin/skills/categories/:id` — Delete category (cascades to subcategories & skills)
- `POST /api/admin/skills/subcategories` — Create subcategory (requires categoryId)
- `PUT /api/admin/skills/subcategories/:id` — Update subcategory
- `DELETE /api/admin/skills/subcategories/:id` — Delete subcategory (cascades to skills)
- `POST /api/admin/skills` — Create skill (validates subcategory belongs to category)
- `PUT /api/admin/skills/:id` — Update skill (validates hierarchy)
- `DELETE /api/admin/skills/:id` — Delete skill
- `POST /api/admin/skills/bulk-import` — Bulk import (body: {records: [{category, subcategory, skill}]}), returns imported/skipped/duplicates/failed counts

### Admin Pages
- `/admin/skills` — Skills Categorization Module (table view with tabs for skills/categories/subcategories, search/filters, add/edit modals with inline parent creation, CSV bulk import, delete with confirmation)

### Admin Database Tables
- `admin_users` — admin/recruiter accounts (bcrypt passwords)
- `activity_logs` — audit trail for admin actions
- `published_jobs` — extended with ATS fields (deadline, positions, category, recruiter assignment, salary range)
- `job_applications` — extended with pipeline status

### Admin Demo Accounts
- admin@gethired360.com / admin123 (admin role)
- zain@gethired360.com / admin123 (recruiter role)
- hira@gethired360.com / admin123 (recruiter role)

## Demo Data

- Candidate ID 1: Ahmed Hassan (Full-stack engineer, Karachi)
- Candidate ID 2: Sara Khan (UI/UX Designer, Lahore)
- 15+ published jobs from Pakistan IT market
- 20 sample job applications across jobs
- 3 admin users (1 admin, 2 recruiters)

## Auth

**Candidate auth:** Email-based login via localStorage. Session stored as `candidateId` and `candidateName`.
**Admin auth:** Server-side token-based auth. Login returns JWT-like token stored in localStorage. All admin API calls require `Authorization: Bearer <token>` header. Sessions expire after 24 hours.

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`.

Run codegen: `pnpm --filter @workspace/api-spec run codegen`
Push DB schema: `pnpm --filter @workspace/db run push`
Seed jobs: `pnpm --filter @workspace/api-server exec tsx src/seed-jobs.ts`
