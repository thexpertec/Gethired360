// Production static-file server for the admin dashboard.
// Mounted at /admin/. Returns real 404s for unknown paths and applies
// proper cache headers so the SPA isn't soft-404 across the admin namespace.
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

const BASE_PATH = (process.env.BASE_PATH || "/admin/").replace(/\/+$/, "/");

// SPA routes relative to the BASE_PATH.
const SPA_ROUTES = [
  /^\/?$/,
  /^\/login\/?$/,
  /^\/forgot-password\/?$/,
  /^\/reset-password\/?$/,
  /^\/jobs\/?$/,
  /^\/jobs\/new\/?$/,
  /^\/jobs\/[^/]+\/?$/,
  /^\/jobs\/[^/]+\/edit\/?$/,
  /^\/jobs\/[^/]+\/interview-scheduler\/?$/,
  /^\/jobs\/[^/]+\/evaluate\/[^/]+\/?$/,
  /^\/jobs\/[^/]+\/evaluate\/[^/]+\/[^/]+\/?$/,
  /^\/candidates\/?$/,
  /^\/candidates\/[^/]+\/?$/,
  /^\/skills\/?$/,
  /^\/employers\/?$/,
  /^\/leads\/?$/,
  /^\/leads\/[^/]+\/?$/,
  /^\/requirements\/?$/,
  /^\/email\/?$/,
  /^\/roles\/?$/,
  /^\/documents\/?$/,
  /^\/users\/?$/,
  /^\/reports\/interviews\/?$/,
  /^\/reports\/hiring\/?$/,
];

function setCacheHeaders(res, file) {
  if (/\/assets\//.test(file)) {
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  } else if (/\.(html?|xml|webmanifest|txt)$/.test(file)) {
    res.setHeader("Cache-Control", "no-store");
  } else if (/\.(svg|jpe?g|png|webp|gif|ico|woff2?)$/.test(file)) {
    res.setHeader("Cache-Control", "public, max-age=86400");
  } else {
    res.setHeader("Cache-Control", "public, max-age=3600");
  }
}

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", true);
app.use(compression());

// Always tell crawlers not to index the admin namespace.
app.use((_req, res, next) => {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  next();
});

// Static files (assets, favicons, etc.) — mounted at BASE_PATH so URLs like
// `/admin/assets/index-abc.js` resolve to `dist/public/assets/index-abc.js`.
const STATIC_OPTS = {
  index: false,
  fallthrough: true,
  setHeaders: setCacheHeaders,
};
app.use(BASE_PATH, express.static(DIST, STATIC_OPTS));
// Also expose at root so any base-path-less requests still resolve.
app.use(express.static(DIST, STATIC_OPTS));

app.get("*", (req, res) => {
  // Strip BASE_PATH prefix when present so SPA route patterns are stable.
  let relPath = req.path;
  const base = BASE_PATH.replace(/\/$/, "");
  if (base && relPath.startsWith(base)) {
    relPath = relPath.slice(base.length) || "/";
  }
  const isSpa = SPA_ROUTES.some((re) => re.test(relPath));
  if (isSpa) {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(200).sendFile(INDEX);
  }
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(404);
  if (fs.existsSync(INDEX)) return res.sendFile(INDEX);
  res.send("<h1>404 - Not Found</h1>");
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `[admin-dashboard] static server listening on :${PORT} (base path: ${BASE_PATH})`,
  );
});
