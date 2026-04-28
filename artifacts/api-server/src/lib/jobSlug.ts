import { db, publishedJobsTable } from "@workspace/db";
import { and, eq, ne, isNull } from "drizzle-orm";

const STOP_WORDS = new Set([
  "a", "an", "and", "the", "of", "for", "to", "in", "on", "at", "by",
  "with", "from", "or", "is", "are",
]);

const MAX_BASE_LEN = 80;

export function slugify(input: string): string {
  if (!input) return "";

  const ascii = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");

  const cleaned = ascii
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!cleaned) return "";

  const words = cleaned.split("-").filter(Boolean);
  let kept = words.filter((w, i) => !(STOP_WORDS.has(w) && i > 0));
  if (kept.length === 0) kept = words;

  let slug = kept.join("-");
  if (slug.length > MAX_BASE_LEN) {
    slug = slug.slice(0, MAX_BASE_LEN).replace(/-+[^-]*$/, "");
    if (!slug) slug = kept.join("-").slice(0, MAX_BASE_LEN);
  }
  return slug || "job";
}

export async function generateUniqueJobSlug(
  title: string,
  excludeId?: number,
): Promise<string> {
  const base = slugify(title) || "job";

  for (let attempt = 0; attempt < 1000; attempt++) {
    const candidate = attempt === 0 ? base : `${base}-${attempt + 1}`;

    const where = excludeId !== undefined
      ? and(eq(publishedJobsTable.slug, candidate), ne(publishedJobsTable.id, excludeId))
      : eq(publishedJobsTable.slug, candidate);

    const existing = await db
      .select({ id: publishedJobsTable.id })
      .from(publishedJobsTable)
      .where(where)
      .limit(1);

    if (existing.length === 0) return candidate;
  }

  return `${base}-${Date.now()}`;
}

/**
 * Detects PostgreSQL unique-constraint violation on the published_jobs.slug index.
 * Used to recover gracefully from race conditions where two concurrent writers
 * pick the same candidate slug between the existence check and the actual write.
 */
export function isSlugUniqueViolation(err: unknown): boolean {
  const e = err as any;
  if (!e || typeof e !== "object") return false;
  // node-postgres surfaces errors with `code` and `constraint`.
  return e.code === "23505" && (
    e.constraint === "published_jobs_slug_unique" ||
    String(e.detail || "").includes("(slug)") ||
    String(e.message || "").toLowerCase().includes("slug")
  );
}

/**
 * Retry-on-collision wrapper for any DB write that sets `slug`.
 *
 * Usage:
 *   const job = await withSlugRetry(title, jobId, (slug) =>
 *     updateAndReturn(publishedJobsTable, { ...data, slug }, eq(publishedJobsTable.id, jobId))
 *   );
 *
 * Race scenario: two writers picked "content-creator" at the same time. The first
 * commits and the second's INSERT/UPDATE blows up with code 23505. We catch that,
 * regenerate (which now sees the loser is taken and picks "content-creator-2"),
 * and retry the write a few times before giving up.
 */
export async function withSlugRetry<T>(
  title: string,
  excludeId: number | undefined,
  write: (slug: string) => Promise<T>,
  maxAttempts = 5,
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const slug = await generateUniqueJobSlug(title, excludeId);
    try {
      return await write(slug);
    } catch (err) {
      if (!isSlugUniqueViolation(err)) throw err;
      lastErr = err;
    }
  }
  throw lastErr ?? new Error("Failed to generate unique slug after retries");
}

export async function backfillJobSlugs(): Promise<{ updated: number }> {
  const rows = await db
    .select({ id: publishedJobsTable.id, title: publishedJobsTable.title })
    .from(publishedJobsTable)
    .where(isNull(publishedJobsTable.slug));

  let updated = 0;
  for (const row of rows) {
    try {
      await withSlugRetry(row.title || "job", row.id, async (slug) => {
        await db
          .update(publishedJobsTable)
          .set({ slug })
          .where(eq(publishedJobsTable.id, row.id));
      });
      updated++;
    } catch (err) {
      console.error(`[jobSlug] backfill failed for job ${row.id}:`, err);
    }
  }
  if (updated > 0) console.log(`[jobSlug] Backfilled slugs for ${updated} job(s).`);
  return { updated };
}
