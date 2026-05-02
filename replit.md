# Overview

GetHired360 is a comprehensive recruitment platform connecting candidates with job opportunities and providing recruiters with a robust Applicant Tracking System (ATS). It features a 12-section candidate profile dashboard, a complete candidate portal, and an admin ATS dashboard for managing jobs, applicants, and the recruitment pipeline. The platform aims to streamline recruitment for job seekers and employers, leveraging smart matching algorithms and an intuitive user experience with a green/black color scheme. The project's ambition is to become a leading platform in the IT recruitment market.

# User Preferences

I prefer to work iteratively, focusing on one feature or section at a time. Please ask for confirmation before making significant changes to the existing codebase or introducing new major features. Provide clear explanations for any complex logic or architectural decisions. I value well-structured and readable code.

# System Architecture

The project is built as a pnpm monorepo using TypeScript, Node.js 24, and pnpm.

## UI/UX Decisions
The platform utilizes a green/black color scheme for the candidate-facing side and a blue color scheme for the employer portal. The frontend is developed with React, Vite, TailwindCSS, shadcn/ui, React Query, react-hook-form, and Framer Motion. The candidate portal includes a multi-section landing page, detailed job listings, and various user-specific pages (dashboard, CV, help, etc.). A `SiteLayout` manages navigation, distinguishing between public and authenticated sections. The candidate dashboard features 12 profile sections, while the admin dashboard offers a full ATS experience. The employer portal includes dedicated registration, login, dashboard, and company profile management.

## Technical Implementations
The backend API is built with Express 5. PostgreSQL serves as the database, managed by Drizzle ORM. Zod is used for validation, and API codegen is handled by Orval from an OpenAPI spec. esbuild is used for CJS bundle builds.

## Feature Specifications
- **Candidate Profile:** A comprehensive 12-section profile with AI insights, education, experience, skills, certifications, projects, job preferences, and privacy settings.
- **Job Portal:** ATS-style job listings with match scoring, application tracking, saved jobs, notifications, and a cover letter generator.
- **Smart Match Scoring:** A 2-level algorithm providing match scores (5-99%).
- **Admin ATS:** Job CRUD, applicant pipeline management, activity logging, candidate views, skill categorization, employers and leads management (including Excel import), user roles with permissions matrix, and user management. Includes a global profile status and skill-based classifications with inline editing for candidates.
- **Employer Portal:** Employer registration/login, dashboard with company profile, and quick actions.
- **Services Page:** Displays hiring packages, a "Why Choose" section, a "How It Works" process, and a CTA footer.
- **Job Requirement / Proposal Page:** Public page displaying employer requirement documents with inline editing, job stage pipeline, and payment information.
- **Authentication:** Email-based login for candidates/employers (localStorage), server-side token-based JWT-like authentication for admin (24-hour expiry).
- **Job Application Profile Completeness:** Backend validation and frontend warnings ensure required fields are complete before application submission.
- **Education Grade Display:** All education grades displayed as percentages, with backend conversion for GPA/CGPA.
- **Email & Phone Verification:** OTP-based verification for candidate email and phone.
- **Interview Evaluation System:** Comprehensive evaluation forms, summary in applicant tables, and auto-sync to application status.
- **Email Notification System:** SMTP email service via Nodemailer with DB-first configuration for settings and templates, supporting trigger-based sending.
- **Requirements Payment & T&C Module:** Manages payment-related data within employer requirements, including proposed charges, type, status, and payment records.
- **Chat Inbox & Lead Capture:** Unified inbox for various messaging platforms, featuring channel accounts, conversations, message handling, signature verification, rate limiting, and inbound message ingestion with auto-lead creation.
- **Admin Dashboard Analytics:** Rich analytics hub with 8 KPI cards, 6-Month Activity Trend chart, Recruitment Funnel, Lead Pipeline chart, Package Preferences pie chart, Lead Sources, Top Jobs by Applications, and Recent Activity Feed.
- **CMS SEO Module:** Admin CMS has a dedicated "SEO" tab with 4 sections: Global SEO Settings (site name, title template, default title/description/keywords, canonical base, robots, OG image), Social & Search Verification (Twitter handle, Twitter card, Google Search Console + Bing Webmaster verification codes), Organization Schema JSON-LD (org name, URL, logo, founding year, description, sameAs social profile URLs), and Per-Page SEO (title, description, keywords for Home, Jobs, For Employers, Services, Contact). Frontend pages read SEO from CMS via `useSEO(page)` hook. `GlobalSeoInjector` in App.tsx applies verification meta tags and updates the org JSON-LD script on the fly when CMS data changes.

## System Design Choices
The monorepo structure separates `artifacts` (deployable applications) from `lib` (shared libraries). Each package is a composite TypeScript project. The database schema includes tables for candidate profiles, education, experience, skills, certifications, projects, job preferences, privacy/security settings, profile insights, documents, master skill tables, portal tables, admin-specific tables, and employer tables. Leads are auto-assigned to sales officers in a round-robin fashion, considering the fewest existing leads and least-recently-assigned criteria, with atomic claim handling.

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