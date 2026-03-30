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
