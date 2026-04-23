#!/usr/bin/env tsx
/**
 * Build-time sitemap generator.
 *
 * Reads active+public jobs directly from the DB and writes a fresh
 * `dist/sitemap.xml` containing every public marketing page plus one
 * <url> entry per live job. Runs after `vite build` so each deploy
 * publishes an up-to-date sitemap with no hosting changes required.
 */
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { db, publishedJobsTable } from "@workspace/db";
import { and, eq, gt, isNull, or } from "drizzle-orm";

const SITE = process.env.PUBLIC_SITE_URL || "https://gethired360.com";

const __dirname = dirname(fileURLToPath(import.meta.url));
// Vite outputs to `dist/public/` (see vite.config.ts → build.outDir), so the
// sitemap must land there to be included in the deploy bundle.
const OUT = resolve(__dirname, "..", "dist", "public", "sitemap.xml");

const STATIC_URLS: { loc: string; changefreq: string; priority: number }[] = [
  { loc: "/", changefreq: "daily", priority: 1.0 },
  { loc: "/jobs", changefreq: "hourly", priority: 0.9 },
  { loc: "/services", changefreq: "monthly", priority: 0.7 },
  { loc: "/contact", changefreq: "monthly", priority: 0.5 },
  { loc: "/help", changefreq: "monthly", priority: 0.5 },
  { loc: "/privacy", changefreq: "yearly", priority: 0.3 },
  { loc: "/terms", changefreq: "yearly", priority: 0.3 },
];

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function main() {
  const urls: string[] = [];

  for (const u of STATIC_URLS) {
    urls.push(
      `  <url>\n    <loc>${escapeXml(SITE + u.loc)}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
    );
  }

  let jobCount = 0;
  try {
    const jobs = await db
      .select({
        id: publishedJobsTable.id,
        updatedAt: publishedJobsTable.updatedAt,
        createdAt: publishedJobsTable.createdAt,
      })
      .from(publishedJobsTable)
      .where(
        and(
          or(
            eq(publishedJobsTable.status, "active"),
            eq(publishedJobsTable.status, "open"),
          ),
          eq(publishedJobsTable.visibility, "public"),
          // Exclude jobs whose application deadline has passed.
          // NULL deadline = no deadline set → still listed.
          or(
            isNull(publishedJobsTable.applicationDeadline),
            gt(publishedJobsTable.applicationDeadline, new Date()),
          ),
        ),
      );

    for (const j of jobs) {
      const ts = j.updatedAt || j.createdAt;
      const lastmod = ts ? new Date(ts as any).toISOString() : undefined;
      urls.push(
        `  <url>\n    <loc>${escapeXml(`${SITE}/job/${j.id}`)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`,
      );
    }
    jobCount = jobs.length;
  } catch (err) {
    console.warn(
      `[generate-sitemap] WARNING: could not query jobs (${(err as Error).message}). Writing static-only sitemap.`,
    );
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;

  if (!existsSync(dirname(OUT))) {
    mkdirSync(dirname(OUT), { recursive: true });
  }
  writeFileSync(OUT, xml, "utf-8");
  console.log(
    `[generate-sitemap] Wrote ${OUT} — ${STATIC_URLS.length} static + ${jobCount} job URLs`,
  );
  process.exit(0);
}

main().catch((err) => {
  console.error("[generate-sitemap] fatal", err);
  process.exit(1);
});
