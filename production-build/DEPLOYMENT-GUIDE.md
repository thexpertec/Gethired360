# GetHired360 - Production Deployment Guide (MySQL)

## Folder Structure

```
production-build/
├── admin-dashboard/          # Built admin panel (static files)
│   ├── index.html
│   └── assets/
├── candidate-portal/         # Built candidate website (static files)
│   ├── index.html
│   └── assets/
├── api-server/               # Backend API source code
│   └── src/
│       ├── index.ts          # API entry point
│       ├── seed.ts           # Database seeder
│       ├── routes/           # All API routes
│       └── lib/              # Helpers, email
├── db/                       # MySQL Database layer
│   ├── index.ts              # MySQL connection (drizzle-orm/mysql2)
│   ├── drizzle.config.ts     # Drizzle config (MySQL dialect)
│   ├── db-helpers.ts         # Insert/update helpers for MySQL
│   ├── schema/               # Drizzle ORM schema (MySQL)
│   └── migrations/
│       └── 001_create_tables.sql  # Raw SQL to create all tables
├── server.ts                 # Combined production server
├── .env.example              # Environment variables template
└── DEPLOYMENT-GUIDE.md       # This file
```

## Prerequisites

- Node.js 18+ (recommended: 20 or 22)
- MySQL 8.0+
- npm or pnpm

## Step 1: MySQL Database Setup

### Option A: Run the SQL file directly
```bash
mysql -u root -p < db/migrations/001_create_tables.sql
```

### Option B: Use Drizzle Kit (auto-sync schema)
```bash
DATABASE_URL=mysql://user:pass@localhost:3306/gethired360 npx drizzle-kit push --config db/drizzle.config.ts
```

## Step 2: Environment Variables

Copy and edit the environment file:
```bash
cp .env.example .env
```

Edit `.env` and set your MySQL connection:
```
DATABASE_URL=mysql://username:password@localhost:3306/gethired360
PORT=3000
```

## Step 3: Install Dependencies

```bash
npm install express cors mysql2 drizzle-orm drizzle-zod zod nodemailer tsx
npm install -D @types/express @types/cors @types/node @types/nodemailer drizzle-kit typescript
```

## Step 4: Seed the Database

```bash
DATABASE_URL=mysql://user:pass@localhost:3306/gethired360 npx tsx api-server/src/seed.ts
```

This creates:
- Admin user: `admin@gethired360.com` / `admin123`
- Sample candidates, employers, jobs, and skills

## Step 5: Start the Server

### Development mode:
```bash
npx tsx server.ts
```

### Production mode (with PM2):
```bash
npm install -g pm2
pm2 start "npx tsx server.ts" --name gethired360
pm2 save
pm2 startup
```

## Step 6: Access the Application

- **Candidate Portal:** http://localhost:3000/
- **Admin Dashboard:** http://localhost:3000/admin/
- **API:** http://localhost:3000/api/

## Default Login Credentials

| Portal    | Email                    | Password    |
|-----------|--------------------------|-------------|
| Admin     | admin@gethired360.com    | admin123    |
| Candidate | (register new)           | password123 |
| Employer  | (register new)           | employer123 |

## SMTP Email Setup (Optional)

Set these in `.env` for email notifications:
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

Or configure from Admin Dashboard → Settings.

## cPanel / Shared Hosting Deployment

1. Upload all files to your hosting via FTP/File Manager
2. Create MySQL database in cPanel
3. Import `db/migrations/001_create_tables.sql` via phpMyAdmin
4. Update `.env` with your MySQL credentials
5. Set up Node.js app in cPanel (Node.js Selector)
6. Set entry point to `server.ts`
7. Install dependencies and start

## Nginx Reverse Proxy (VPS)

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Important Notes

- The `db-helpers.ts` file provides MySQL-compatible `insertAndReturn()` and `updateAndReturn()` functions (MySQL doesn't support PostgreSQL's `.returning()` clause)
- All JSON columns use MySQL's native `JSON` type
- All timestamps use `ON UPDATE CURRENT_TIMESTAMP` for auto-updating
- The `@workspace/db` import in the API routes maps to the `db/` folder
