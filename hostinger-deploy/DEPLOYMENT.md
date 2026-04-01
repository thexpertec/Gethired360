# GetHired360 — Hostinger Cloud Hosting Deployment Guide

## Project Summary

| Item | Value |
|------|-------|
| **Framework** | Express.js (Node.js) |
| **Runtime** | Plain JavaScript (pre-compiled from TypeScript) |
| **Database** | MySQL 8.0+ |
| **Entry File** | `server.js` |
| **Start Command** | `npm start` |
| **Build Step** | None — already compiled |
| **Port** | Reads `PORT` env var (default: 3000) |

---

## Folder Structure

```
gethired360/
├── server.js                  # Main Express server (compiled JS)
├── seed.js                    # Database seeder (compiled JS)
├── package.json               # Dependencies (no TypeScript needed)
├── package-lock.json          # Lockfile for reproducible installs
├── .env.example               # Environment variables template
├── admin-dashboard/           # Pre-built admin panel (static files)
│   ├── index.html
│   └── assets/
├── candidate-portal/          # Pre-built candidate website (static files)
│   ├── index.html
│   ├── assets/
│   └── images/
├── db/
│   └── migrations/
│       └── 001_create_tables.sql   # MySQL schema (25+ tables)
└── DEPLOYMENT.md              # This file
```

**No .ts files. No TypeScript. No build step needed. Pure JavaScript.**

---

## Step-by-Step Deployment

### 1. Create MySQL Database

1. In **hPanel → Databases → MySQL**
2. Create a new database (e.g., `gethired360`)
3. Note: database name, username, password, host

### 2. Import Database Schema

**Via phpMyAdmin:**
1. Open **phpMyAdmin** from hPanel
2. Select your database
3. Click **Import** → upload `db/migrations/001_create_tables.sql` → **Go**

**Via SSH:**
```bash
mysql -u your_user -p your_database < db/migrations/001_create_tables.sql
```

### 3. Upload Files

Upload this entire folder to your Hostinger app directory (excluding `node_modules/`).

**ZIP upload:** Upload the .zip via File Manager → extract  
**Git:** Push to GitHub → clone in hPanel  
**SFTP:** Upload via FileZilla  

### 4. Create .env File

```env
DATABASE_URL=mysql://your_user:your_password@localhost:3306/your_database
PORT=3000
NODE_ENV=production
```

### 5. Install Dependencies

```bash
npm install
```

### 6. Seed Database (First Time Only)

```bash
npm run seed
```

Creates: admin user, 52 candidates, 14 employers, 31 jobs, 478 skills.

### 7. Configure Node.js in Hostinger

1. **hPanel → Websites → Node.js** (or Advanced → Node.js)
2. Set:
   - Node.js version: **20.x** (or 18.x)
   - Startup file: **server.js**
   - Start command: **npm start**
3. Save and restart

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | **Yes** | `mysql://user:pass@host:port/dbname` |
| `PORT` | No | Server port (default: 3000) |
| `NODE_ENV` | No | Set to `production` |
| `SMTP_HOST` | No | SMTP server (e.g., smtp.gmail.com) |
| `SMTP_PORT` | No | SMTP port (587 for TLS) |
| `SMTP_USER` | No | SMTP login |
| `SMTP_PASS` | No | SMTP password |
| `SMTP_FROM_NAME` | No | Sender name |
| `SMTP_FROM_EMAIL` | No | Sender email |
| `ADMIN_NOTIFICATION_EMAIL` | No | Admin notification email |
| `APP_URL` | No | Your deployed URL |

---

## Default Logins (After Seeding)

| Portal | Email | Password |
|--------|-------|----------|
| Admin | admin@gethired360.com | admin123 |
| Candidate | kamran.javed@example.com | password123 |
| Employer | amna@eduvault.pk | employer123 |

---

## URLs

| Page | Path |
|------|------|
| Candidate Portal | `/` |
| Admin Dashboard | `/admin/` |
| API Health Check | `/api/healthz` |

---

## PM2 (For VPS Plans)

```bash
npm install -g pm2
pm2 start server.js --name gethired360
pm2 save
pm2 startup
```
