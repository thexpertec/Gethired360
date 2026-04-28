import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { publishedJobsTable } from "@workspace/db";
import { and, eq, gt, isNull, or } from "drizzle-orm";

const router: IRouter = Router();

const SITE = process.env.PUBLIC_SITE_URL || "https://gethired360.com";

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
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

router.get("/sitemap.xml", async (_req, res) => {
  try {
    const jobs = await db
      .select({ id: publishedJobsTable.id, slug: publishedJobsTable.slug, updatedAt: publishedJobsTable.updatedAt, createdAt: publishedJobsTable.createdAt })
      .from(publishedJobsTable)
      .where(
        and(
          or(eq(publishedJobsTable.status, "active"), eq(publishedJobsTable.status, "open")),
          eq(publishedJobsTable.visibility, "public"),
          // Skip jobs past their application deadline (NULL = no deadline).
          or(
            isNull(publishedJobsTable.applicationDeadline),
            gt(publishedJobsTable.applicationDeadline, new Date()),
          ),
        ),
      );

    const urls: string[] = [];
    for (const u of STATIC_URLS) {
      urls.push(
        `  <url>\n    <loc>${escapeXml(SITE + u.loc)}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
      );
    }
    for (const j of jobs) {
      const lastmod = (j.updatedAt || j.createdAt) ? new Date((j.updatedAt || j.createdAt) as any).toISOString() : undefined;
      const path = j.slug ? `/job/${j.slug}` : `/job/${j.id}`;
      urls.push(
        `  <url>\n    <loc>${escapeXml(`${SITE}${path}`)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ""}\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`,
      );
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
    res.set("Content-Type", "application/xml; charset=utf-8");
    res.set("Cache-Control", "public, max-age=3600");
    res.send(xml);
  } catch (e) {
    console.error("sitemap error", e);
    res.status(500).type("text/plain").send("Internal server error");
  }
});

router.get("/robots.txt", (_req, res) => {
  const body = `# GetHired360 — robots.txt
User-agent: *
Allow: /
Disallow: /login
Disallow: /register
Disallow: /admin-login
Disallow: /forgot-password
Disallow: /reset-password
Disallow: /employer-login
Disallow: /employer-register
Disallow: /employer-forgot-password
Disallow: /employer-reset-password
Disallow: /employer/
Disallow: /candidate/
Disallow: /recruiter/
Disallow: /profile/
Disallow: /proposal/
Disallow: /api/

User-agent: GPTBot
Disallow: /

User-agent: CCBot
Disallow: /

Sitemap: ${SITE}/sitemap.xml
`;
  res.set("Content-Type", "text/plain; charset=utf-8");
  res.set("Cache-Control", "public, max-age=86400");
  res.send(body);
});

export default router;
