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

## Application: Candidate Profile System (ElevateHire)

A full-featured recruitment platform with:
- Candidate-facing dashboard for building professional profiles
- Recruiter/admin read-only view for evaluating candidates
- 14 complete profile sections with CRUD operations
- Profile completion scoring and AI-powered insights (placeholder logic ready for AI integration)

### Pages
- `/` — Home landing page
- `/candidate/:id` — Candidate dashboard (14 editable sections)
- `/candidates` — Recruiter: searchable candidate list
- `/recruiter/:id` — Recruiter: full candidate profile read-only view

### Profile Sections
1. Basic Profile Information (name, photo, email, phone, CNIC, DOB, gender, city, social)
2. Professional Overview (word-count-aware summary)
3. Education Details (repeatable)
4. Work Experience (repeatable)
5. Skills & Expertise (repeatable, primary toggle)
6. Certifications & Courses (repeatable)
7. Portfolio / Projects (repeatable, clickable links)
8. Strengths & Areas of Improvement (two subsections, repeatable)
9. Job Preferences (multi-select fields)
10. Profile Visibility & Privacy (public/private toggle)
11. Account & Security Settings (notification toggles, delete modal)
12. Profile Strength & Insights (auto-calculated completion %)
13. AI-Powered Profile Intelligence (resume score, suggestions, skill gap)
14. Download CV (upload/download documents)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── recruitment-platform/ # React + Vite frontend
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/candidates.ts  # All 15 candidate tables
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Database Schema

Tables:
- `candidate_profiles` — core profile data
- `candidate_education` — education records (repeatable)
- `candidate_experience` — work history (repeatable)
- `candidate_skills` — skills with proficiency (repeatable)
- `candidate_certifications` — certs and courses (repeatable)
- `candidate_projects` — portfolio projects (repeatable)
- `candidate_strengths` — strengths/improvements (repeatable, type field)
- `candidate_job_preferences` — job preferences (one per candidate)
- `candidate_privacy_settings` — visibility settings (one per candidate)
- `candidate_security_settings` — notification settings (one per candidate)
- `candidate_profile_insights` — auto-calculated completion + AI scores
- `candidate_documents` — uploaded CVs/resumes

## API Routes

All routes under `/api/candidates`:
- `GET/POST /api/candidates` — list/create candidates
- `GET/PUT /api/candidates/:id` — get/update profile
- `GET/POST /api/candidates/:id/education` — manage education
- `GET/POST /api/candidates/:id/experience` — manage experience
- `GET/POST /api/candidates/:id/skills` — manage skills
- `GET/POST /api/candidates/:id/certifications` — manage certifications
- `GET/POST /api/candidates/:id/projects` — manage projects
- `GET/POST /api/candidates/:id/strengths` — manage strengths/improvements
- `GET/PUT /api/candidates/:id/preferences` — job preferences
- `GET/PUT /api/candidates/:id/privacy` — privacy settings
- `GET/PUT /api/candidates/:id/security` — security/notification settings
- `GET /api/candidates/:id/insights` — profile insights (auto-calculated)
- `GET/POST /api/candidates/:id/documents` — document management

## Demo Data

Candidate ID 1: Ahmed Hassan (Full-stack engineer, Karachi)
Candidate ID 2: Sara Khan (UI/UX Designer, Lahore)

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. Run codegen: `pnpm --filter @workspace/api-spec run codegen`

Push DB schema: `pnpm --filter @workspace/db run push`
