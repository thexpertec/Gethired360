// Production static-file server for the recruitment platform.
// Replaces `vite preview` to give us:
//   1. Real HTTP 404 for unknown paths (no soft-404)
//   2. 301 redirect from www → apex (and any non-canonical host)
//   3. Long-cache headers for hashed assets, short cache for HTML
//   4. SPA fallback (HTTP 200 + index.html) for known client-side routes only
import express from "express";
import compression from "compression";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, "dist", "public");
const INDEX = path.join(DIST, "index.html");

const PORT = Number(process.env.PORT);
if (!PORT || Number.isNaN(PORT)) {
  console.error("PORT environment variable is required");
  process.exit(1);
}

const CANONICAL_HOST = process.env.CANONICAL_HOST || "gethired360.com";

// Internal URL the server uses to validate job IDs against the API.
// In production, all artifacts are reachable via the canonical host.
const API_BASE = process.env.API_BASE || `https://${CANONICAL_HOST}`;

// Tiny in-memory cache for job existence checks.
// Positive entries cached 5 min, negative entries cached 1 min.
const jobExistsCache = new Map(); // id -> { exists: boolean, expiresAt: number }
const JOB_CACHE_POSITIVE_MS = 5 * 60 * 1000;
const JOB_CACHE_NEGATIVE_MS = 60 * 1000;

async function jobExists(id) {
  const cached = jobExistsCache.get(id);
  const now = Date.now();
  if (cached && cached.expiresAt > now) return cached.exists;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2500);
    const r = await fetch(`${API_BASE}/api/jobs/${encodeURIComponent(id)}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: ctrl.signal,
    });
    clearTimeout(t);
    // Treat only 200 as exists. 404/410/etc => not exists.
    // 5xx => assume exists (don't 404 due to a transient backend hiccup).
    let exists;
    if (r.status === 200) {
      // Also confirm the job is public/active by inspecting payload when cheap.
      try {
        const j = await r.json();
        const status = (j?.status || j?.state || "").toString().toLowerCase();
        const isPublic = j?.isPublic !== false && j?.public !== false;
        const notExpired = !j?.expiresAt || new Date(j.expiresAt) > new Date();
        const okStatus =
          !status ||
          ["active", "open", "published", "live"].includes(status);
        exists = isPublic && notExpired && okStatus;
      } catch {
        exists = true;
      }
    } else if (r.status >= 500) {
      exists = true; // fail open on backend errors
    } else {
      exists = false;
    }
    jobExistsCache.set(id, {
      exists,
      expiresAt: now + (exists ? JOB_CACHE_POSITIVE_MS : JOB_CACHE_NEGATIVE_MS),
    });
    return exists;
  } catch {
    // Network/abort: fail open so we don't 404 valid pages on transient errors.
    return true;
  }
}

// Known SPA routes — anything else returns a real 404.
// Patterns are tested against the request path.
const SPA_ROUTES = [
  /^\/$/,
  /^\/jobs\/?$/,
  /^\/job\/[^/]+\/?$/,
  /^\/for-employers\/?$/,
  /^\/hire\/?$/,
  /^\/services\/?$/,
  /^\/contact\/?$/,
  /^\/help\/?$/,
  /^\/privacy\/?$/,
  /^\/terms\/?$/,
  /^\/login\/?$/,
  /^\/register\/?$/,
  /^\/admin-login\/?$/,
  /^\/forgot-password\/?$/,
  /^\/reset-password\/?$/,
  /^\/employer-login\/?$/,
  /^\/employer-register\/?$/,
  /^\/employer-forgot-password\/?$/,
  /^\/employer-reset-password\/?$/,
  /^\/employer\/[^/]+(?:\/requirements)?\/?$/,
  /^\/candidate\/[^/]+(?:\/cv)?\/?$/,
  /^\/recruiter\/[^/]+\/?$/,
  /^\/profile\/[^/]+\/?$/,
  /^\/proposal\/[^/]+\/?$/,
];

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", true);
app.use(compression());

// 1) Canonical host: 301 redirect www.* (or any other host) to canonical apex.
app.use((req, res, next) => {
  const host = (req.headers.host || "").toLowerCase().split(":")[0];
  if (host && host !== CANONICAL_HOST && host.endsWith(CANONICAL_HOST)) {
    return res.redirect(301, `https://${CANONICAL_HOST}${req.originalUrl}`);
  }
  next();
});

// 2) Cache headers for static assets.
function setCacheHeaders(res, file) {
  if (/\/assets\//.test(file)) {
    // Hashed bundles — cache forever.
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  } else if (/\.(html?|xml|webmanifest|txt)$/.test(file)) {
    // HTML, sitemap, robots — short cache, must revalidate.
    res.setHeader("Cache-Control", "public, max-age=300, must-revalidate");
  } else if (/\.(svg|jpe?g|png|webp|gif|ico|woff2?)$/.test(file)) {
    // Images, fonts — one day cache.
    res.setHeader("Cache-Control", "public, max-age=86400");
  } else {
    res.setHeader("Cache-Control", "public, max-age=3600");
  }
}

// 3) Serve static files first, with appropriate cache headers.
app.use(
  express.static(DIST, {
    index: false, // we'll handle index.html via the SPA fallback
    fallthrough: true,
    setHeaders: setCacheHeaders,
  }),
);

// 4) SPA fallback for known routes only.
app.get("*", async (req, res) => {
  const pathOnly = req.path;
  const isSpaRoute = SPA_ROUTES.some((re) => re.test(pathOnly));
  if (isSpaRoute) {
    // Special case: /job/:id — verify the job actually exists before serving 200.
    const jobMatch = pathOnly.match(/^\/job\/([^/]+)\/?$/);
    if (jobMatch) {
      const id = decodeURIComponent(jobMatch[1]);
      const exists = await jobExists(id);
      if (!exists) {
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.status(404);
        return res.sendFile(INDEX);
      }
    }
    res.setHeader("Cache-Control", "public, max-age=300, must-revalidate");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(200).sendFile(INDEX);
  }
  // Unknown path → real 404. Still serves the React 404 UI for nice UX,
  // but with the correct HTTP status so search engines don't index it.
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(404);
  if (fs.existsSync(INDEX)) {
    return res.sendFile(INDEX);
  }
  res.send("<h1>404 - Not Found</h1>");
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `[recruitment-platform] static server listening on :${PORT} (canonical host: ${CANONICAL_HOST})`,
  );
});
