#!/bin/bash
set -e

echo "═══════════════════════════════════════════════════════"
echo "  GetHired360 - Production Build for Hostinger"
echo "═══════════════════════════════════════════════════════"

BUILD_DIR="production-build"
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/public" "$BUILD_DIR/public/admin" "$BUILD_DIR/server"

echo ""
echo "1/4 Building Candidate Portal (frontend)..."
PORT=3000 BASE_PATH="/" NODE_ENV=production pnpm --filter @workspace/recruitment-platform run build
cp -r artifacts/recruitment-platform/dist/public/* "$BUILD_DIR/public/"

echo ""
echo "2/4 Building Admin Dashboard (frontend)..."
PORT=3001 BASE_PATH="/admin/" NODE_ENV=production pnpm --filter @workspace/admin-dashboard run build
cp -r artifacts/admin-dashboard/dist/public/* "$BUILD_DIR/public/admin/"

echo ""
echo "3/4 Building API Server (backend)..."
pnpm --filter @workspace/api-server run build
cp artifacts/api-server/dist/index.cjs "$BUILD_DIR/server/index.cjs"

echo ""
echo "4/4 Creating production server entry point..."

cat > "$BUILD_DIR/server/server.js" << 'SERVEREOF'
const path = require("path");
const express = require("express");

const PORT = process.env.PORT || 8080;

const apiApp = require("./index.cjs");

const app = apiApp.default || apiApp;

app.use("/admin", express.static(path.join(__dirname, "..", "public", "admin")));
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/admin/*", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "admin", "index.html"));
});

app.get("*", (req, res) => {
  if (req.path.startsWith("/api/")) return;
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

if (!app._hostingerListening) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GetHired360 production server running on port ${PORT}`);
  });
  app._hostingerListening = true;
}
SERVEREOF

cat > "$BUILD_DIR/package.json" << 'PKGEOF'
{
  "name": "gethired360-production",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start": "node server/server.js"
  },
  "dependencies": {
    "bcryptjs": "^3.0.2",
    "cors": "^2.8.5",
    "drizzle-orm": "^0.44.2",
    "express": "^5.1.0",
    "jsonwebtoken": "^9.0.2",
    "nodemailer": "^7.0.3",
    "@neondatabase/serverless": "^1.0.0",
    "pg": "^8.16.0"
  },
  "engines": {
    "node": ">=20.0.0"
  }
}
PKGEOF

cat > "$BUILD_DIR/.env.example" << 'ENVEOF'
# Database (required)
DATABASE_URL=postgresql://user:password@host:5432/gethired360

# Server
PORT=8080
NODE_ENV=production

# SMTP Email (optional - can also configure from admin panel)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM_NAME=GetHired360
SMTP_FROM_EMAIL=noreply@gethired360.com
ADMIN_NOTIFICATION_EMAIL=admin@gethired360.com

# App URL (for email links)
APP_URL=https://yourdomain.com
ENVEOF

cat > "$BUILD_DIR/README.md" << 'READMEEOF'
# GetHired360 - Production Deployment

## Quick Start on Hostinger

### 1. Upload Files
Upload the entire `production-build` folder contents to your Hostinger Node.js app directory.

### 2. Set Environment Variables
In Hostinger hPanel → Node.js → Environment Variables, set:
- `DATABASE_URL` = your PostgreSQL connection string
- `PORT` = the port Hostinger assigns (usually auto-set)
- `NODE_ENV` = production

### 3. Install Dependencies
In Hostinger terminal or SSH:
```bash
npm install
```

### 4. Start the App
Set the entry point to `server/server.js` in hPanel, then start the app.

### 5. Database Setup
Make sure your PostgreSQL database has all the required tables.
You can run the schema push from a development environment connected to the production DB.

## Structure
```
production-build/
├── public/              # Candidate portal static files
│   ├── admin/           # Admin dashboard static files
│   ├── index.html
│   └── assets/
├── server/
│   ├── server.js        # Entry point (start this)
│   └── index.cjs        # Bundled API server
├── package.json
├── .env.example
└── README.md
```

## Credentials (Demo)
- Admin: admin@gethired360.com / admin123
- Candidates: password123
- Employers: employer123
READMEEOF

echo ""
echo "═══════════════════════════════════════════════════════"
echo "  ✅ Production build complete!"
echo ""
echo "  Output: ./$BUILD_DIR/"
echo ""
echo "  Structure:"
find "$BUILD_DIR" -maxdepth 3 -type f | head -20
echo "  ..."
echo ""
TOTAL_SIZE=$(du -sh "$BUILD_DIR" | cut -f1)
echo "  Total size: $TOTAL_SIZE"
echo "═══════════════════════════════════════════════════════"
