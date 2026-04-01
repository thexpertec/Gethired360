# GetHired360 — Hostinger Cloud Hosting Deployment Guide

## Project Overview

| Item | Value |
|------|-------|
| **Framework** | Express.js (Node.js) |
| **Language** | TypeScript (runs directly via tsx) |
| **Database** | MySQL 8.0+ |
| **ORM** | Drizzle ORM (mysql2 driver) |
| **Frontends** | React + Vite (pre-built static files) |
| **Entry File** | `server.ts` |
| **Start Command** | `npm start` |
| **Port** | Reads from `PORT` env var (default: 3000) |
| **Build Step** | No build step needed — tsx runs TypeScript directly |

---

## Folder Structure

```
gethired360/
├── admin-dashboard/           # Pre-built admin panel (static HTML/CSS/JS)
│   ├── index.html
│   ├── assets/
│   └── favicon.svg
├── candidate-portal/          # Pre-built candidate website (static HTML/CSS/JS)
│   ├── index.html
│   ├── assets/
│   ├── images/                # Logo, avatar placeholder, hero bg
│   └── favicon.svg
├── api-server/                # Backend API source (TypeScript)
│   └── src/
│       ├── routes/            # All API route handlers
│       │   ├── admin.ts       # Admin ATS routes (login, candidates, jobs, employers, skills, evaluations, requirements, email)
│       │   ├── candidates.ts  # Candidate registration, login, profile CRUD
│       │   ├── employers.ts   # Employer registration, login, proposals
│       │   ├── jobs.ts        # Public job listings and applications
│       │   ├── chat.ts        # Support message / contact form
│       │   ├── skills.ts      # Public skills/categories API
│       │   ├── health.ts      # Health check endpoint
│       │   └── index.ts       # Route registration
│       ├── lib/
│       │   ├── db-helpers.ts  # MySQL-compatible insert/update helpers
│       │   └── email.ts       # SMTP email service
│       ├── seed.ts            # Database seeder (creates admin, sample data)
│       ├── seed-admin.ts      # Admin + skills seeder
│       ├── seed-apps.ts       # Candidate + employer seeder
│       ├── seed-jobs.ts       # Job listings seeder
│       └── skills-seed-data.json  # 478 skills across 17 categories
├── db/                        # Database layer
│   ├── index.ts               # MySQL connection pool (mysql2)
│   ├── db-helpers.ts          # insertAndReturn / updateAndReturn for MySQL
│   ├── drizzle.config.ts      # Drizzle Kit config (MySQL dialect)
│   ├── schema/                # Table definitions (Drizzle ORM)
│   │   ├── index.ts
│   │   ├── candidates.ts     # candidate_profiles, education, experience, skills, certifications, projects, preferences, applications, jobs
│   │   └── admin.ts          # admin_users, employers, evaluations, requirements, email_config, notifications, support_messages
│   └── migrations/
│       └── 001_create_tables.sql   # Raw SQL — creates all 25+ tables
├── server.ts                  # Main Express server (serves API + both frontends)
├── package.json               # Dependencies and scripts
├── .env.example               # Environment variables template
├── HOSTINGER-DEPLOYMENT.md    # This file
└── DEPLOYMENT-GUIDE.md        # General deployment guide
```

---

## Step-by-Step: Deploy on Hostinger Cloud Hosting

### Step 1 — Create MySQL Database

1. Log in to **Hostinger hPanel**
2. Go to **Databases → MySQL Databases**
3. Create a new database (e.g., `gethired360`)
4. Note your:
   - Database name
   - Database username
   - Database password
   - Database host (usually `localhost`)

### Step 2 — Import Database Schema

**Via phpMyAdmin (easiest):**
1. Open **phpMyAdmin** from hPanel
2. Select your new database
3. Click the **Import** tab
4. Upload the file: `db/migrations/001_create_tables.sql`
5. Click **Go**

This creates all 25+ tables needed by the app.

**Via SSH (alternative):**
```bash
mysql -u your_db_user -p your_db_name < db/migrations/001_create_tables.sql
```

### Step 3 — Upload Project Files

**Option A — ZIP Upload (Recommended for first deploy):**
1. Download the `.tar.gz` file and extract it
2. Re-zip all contents (do NOT include `node_modules/`)
3. In hPanel → **Files → File Manager** → navigate to your app directory
4. Upload and extract the ZIP

**Option B — Git (Recommended for ongoing updates):**
1. Push this project to a GitHub repository
2. In hPanel → **Advanced → Git** → clone the repo

**Option C — SFTP:**
1. Connect via FileZilla with Hostinger SFTP credentials
2. Upload everything except `node_modules/`

### Step 4 — Set Environment Variables

Create a `.env` file in the project root directory:

```env
# MySQL Database (REQUIRED)
DATABASE_URL=mysql://your_db_user:your_db_password@localhost:3306/your_db_name

# Server
PORT=3000
NODE_ENV=production

# SMTP Email (Optional — configure from admin panel later)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM_NAME=GetHired360
SMTP_FROM_EMAIL=noreply@yourdomain.com
ADMIN_NOTIFICATION_EMAIL=admin@yourdomain.com

# App URL (for email links)
APP_URL=https://yourdomain.com
```

### Step 5 — Install Dependencies

Via SSH or Hostinger Terminal:

```bash
npm install
```

### Step 6 — Seed the Database (First Time Only)

```bash
npm run seed
```

This populates the database with:
- **Admin user:** `admin@gethired360.com` / `admin123`
- **52 sample candidates** with profiles, education, experience
- **14 employers** with company details
- **31 job listings** across various industries
- **478 skills** organized in 17 categories and 62 subcategories
- **Sample applications and evaluations**

### Step 7 — Configure Node.js App in Hostinger

1. Go to **hPanel → Advanced → Node.js** (or **Websites → Node.js**)
2. Configure:
   - **Node.js version:** 20.x (recommended) or 18.x
   - **Application root:** path to your project folder
   - **Application startup file:** `server.ts`
   - **Custom start command:** `npm start`
3. Click **Create** / **Save**
4. Click **Run NPM Install** if available
5. Click **Restart App**

### Step 8 — Verify Deployment

Visit these URLs (replace with your domain):

| Portal | URL |
|--------|-----|
| Candidate Portal | `https://yourdomain.com/` |
| Admin Dashboard | `https://yourdomain.com/admin/` |
| API Health Check | `https://yourdomain.com/api/healthz` |

---

## Required Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | **Yes** | MySQL connection: `mysql://user:pass@host:port/dbname` |
| `PORT` | No | Server port (default: 3000; Hostinger may set this automatically) |
| `NODE_ENV` | No | Set to `production` |
| `SMTP_HOST` | No | SMTP server (e.g., `smtp.gmail.com`) |
| `SMTP_PORT` | No | SMTP port (587 for TLS) |
| `SMTP_USER` | No | SMTP login email |
| `SMTP_PASS` | No | SMTP password or app-specific password |
| `SMTP_FROM_NAME` | No | Sender display name |
| `SMTP_FROM_EMAIL` | No | Sender email address |
| `ADMIN_NOTIFICATION_EMAIL` | No | Receives admin notifications |
| `APP_URL` | No | Full URL of your deployed site |

---

## Default Login Credentials

| Portal | Email | Password |
|--------|-------|----------|
| **Admin** | `admin@gethired360.com` | `admin123` |
| **Candidate** | `kamran.javed@example.com` | `password123` |
| **Employer** | `amna@eduvault.pk` | `employer123` |

> **Important:** Change these passwords after first login in production.

---

## NPM Scripts Reference

| Command | Purpose |
|---------|---------|
| `npm start` | Start the production server |
| `npm run seed` | Seed the database with sample data |
| `npm run db:push` | Sync Drizzle schema to MySQL (alternative to SQL import) |

---

## Hostinger-Specific Notes

1. **No build step needed.** The TypeScript server runs directly via `tsx` (included as a dependency). The React frontends are pre-built static files.

2. **Startup file** should be set to `server.ts` with the custom start command `npm start`. The `npm start` script handles TypeScript execution automatically.

3. **Hostinger may auto-assign a PORT.** The app reads `process.env.PORT` automatically, so this works out of the box.

4. **MySQL host** on Hostinger Cloud is typically `localhost`. Check hPanel for your specific host address.

5. **SSL** is handled by Hostinger's infrastructure. The app runs on HTTP internally; Hostinger's proxy adds HTTPS.

6. **Memory:** The app runs comfortably on 512MB RAM.

7. **PM2 (for VPS plans):** If you're on Hostinger VPS instead of Cloud:
   ```bash
   npm install -g pm2
   pm2 start "node --import tsx server.ts" --name gethired360
   pm2 save
   pm2 startup
   ```

8. **If deployment fails**, try these troubleshooting steps:
   - Verify Node.js version is 18+ (`node -v`)
   - Check that `.env` file exists with correct `DATABASE_URL`
   - Ensure MySQL database exists and schema is imported
   - Check Hostinger error logs in hPanel

---

## API Endpoints Summary

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/healthz` | Health check |
| POST | `/api/admin/login` | Admin login |
| GET | `/api/admin/dashboard/summary` | Dashboard stats |
| GET | `/api/admin/candidates` | List all candidates |
| GET | `/api/admin/jobs` | List all jobs |
| GET | `/api/admin/employers` | List all employers |
| GET | `/api/admin/skills/categories` | Skill categories |
| GET | `/api/admin/requirements` | Employer requirements |
| POST | `/api/candidates/login` | Candidate login |
| POST | `/api/candidates/register` | Candidate registration |
| POST | `/api/employers/login` | Employer login |
| GET | `/api/jobs` | Public job listings |
| POST | `/api/chat/support` | Contact form submission |

---

## Deployment Checklist

- [ ] MySQL database created on Hostinger
- [ ] Schema imported via phpMyAdmin (`001_create_tables.sql`)
- [ ] Project files uploaded (excluding `node_modules/`)
- [ ] `.env` file created with `DATABASE_URL`
- [ ] `npm install` completed
- [ ] `npm run seed` executed (first time only)
- [ ] Node.js app configured in hPanel
- [ ] App started and accessible
- [ ] Admin login tested at `/admin/`
- [ ] SSL/HTTPS enabled
- [ ] Default passwords changed
