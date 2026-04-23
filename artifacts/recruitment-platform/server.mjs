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

// Known SPA routes — anything else returns a real 404.
// Patterns are tested against the request path.
const SPA_ROUTES = [
  /^\/$/,
  /^\/jobs\/?$/,
  /^\/job\/[^/]+\/?$/,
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
app.get("*", (req, res) => {
  const pathOnly = req.path;
  const isSpaRoute = SPA_ROUTES.some((re) => re.test(pathOnly));
  if (isSpaRoute) {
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
