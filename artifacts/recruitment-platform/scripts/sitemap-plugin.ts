import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { Plugin } from "vite";

/**
 * Vite plugin that generates `dist/public/sitemap.xml` at build time by
 * querying the live database for active+public jobs whose deadline has not
 * passed. Runs in the `closeBundle` hook so it executes for any `vite build`
 * invocation (deploy pipelines may bypass package.json scripts).
 *
 * Falls back to a static-only sitemap if the DB is unreachable, and logs
 * loudly so deploy issues are visible.
 */
export function sitemapPlugin(opts: { outDir: string; site?: string }): Plugin {
  const SITE = opts.site || process.env.PUBLIC_SITE_URL || "https://gethired360.com";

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
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  return {
    name: "sitemap-generator",
    apply: "build",
    async closeBundle() {
      const outFile = resolve(opts.outDir, "sitemap.xml");
      const urls: string[] = [];

      for (const u of STATIC_URLS) {
        urls.push(
          `  <url>\n    <loc>${escapeXml(SITE + u.loc)}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
        );
      }

      let jobCount = 0;
      let dbStatus = "skipped";

      if (!process.env.DATABASE_URL) {
        dbStatus = "DATABASE_URL not set — static sitemap only";
      } else {
        try {
          const { db, publishedJobsTable } = await import("@workspace/db");
          const { and, eq, gt, isNull, or } = await import("drizzle-orm");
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
          dbStatus = "ok";
        } catch (err) {
          dbStatus = `ERROR: ${(err as Error).message}`;
          console.warn(`[sitemap-plugin] DB query failed: ${dbStatus}`);
        }
      }

      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
      if (!existsSync(dirname(outFile))) {
        mkdirSync(dirname(outFile), { recursive: true });
      }
      writeFileSync(outFile, xml, "utf-8");
      console.log(
        `[sitemap-plugin] Wrote ${outFile} — ${STATIC_URLS.length} static + ${jobCount} job URLs (db: ${dbStatus})`,
      );
    },
  };
}
