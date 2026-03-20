import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  publishedJobsTable,
  jobApplicationsTable,
  savedJobsTable,
  notificationsTable,
  candidateSkillsTable,
  candidateExperienceTable,
  candidateEducationTable,
  candidateJobPreferencesTable,
} from "@workspace/db";
import { eq, and, or, sql } from "drizzle-orm";

const router: IRouter = Router();

// ─── Match score calculation ──────────────────────────────────────────────────
function calcMatchScore(job: any, candidate: { skills: string[]; expYears: number; eduLevel: string; prefs: any }) {
  const jobSkills: string[] = job.requiredSkills ?? [];

  // Skills Match (40%)
  let skillScore = 0;
  if (jobSkills.length > 0) {
    const matched = jobSkills.filter(js =>
      candidate.skills.some(cs => cs.toLowerCase().includes(js.toLowerCase()) || js.toLowerCase().includes(cs.toLowerCase()))
    ).length;
    skillScore = Math.min(1, matched / jobSkills.length);
  }

  // Experience Match (30%)
  const reqExp = job.requiredExperienceYears ?? 0;
  let expScore = 0;
  if (reqExp === 0) expScore = 1;
  else if (candidate.expYears >= reqExp) expScore = 1;
  else expScore = candidate.expYears / reqExp;

  // Education Match (10%)
  const eduOrder = ["matric", "intermediate", "bachelor", "master", "phd"];
  const reqEdu = (job.requiredEducation ?? "").toLowerCase();
  const candEdu = candidate.eduLevel.toLowerCase();
  const reqIdx = eduOrder.findIndex(e => reqEdu.includes(e));
  const candIdx = eduOrder.findIndex(e => candEdu.includes(e));
  const eduScore = (reqIdx === -1 || candIdx >= reqIdx) ? 1 : 0.5;

  // Preferences Match (20%)
  let prefScore = 0;
  if (candidate.prefs) {
    const pref = candidate.prefs;
    const jobTypeMatch = (pref.preferredJobTypes as string[] ?? []).some((t: string) => t.toLowerCase() === job.jobType?.toLowerCase());
    const workModeMatch = (pref.preferredWorkModes as string[] ?? []).some((m: string) => m.toLowerCase() === job.workMode?.toLowerCase());
    const locationMatch = (pref.preferredLocations as string[] ?? []).some((l: string) => l.toLowerCase() === job.location?.toLowerCase());
    prefScore = ((jobTypeMatch ? 1 : 0) + (workModeMatch ? 1 : 0) + (locationMatch ? 1 : 0)) / 3;
  }

  const total = Math.round((skillScore * 40) + (expScore * 30) + (eduScore * 10) + (prefScore * 20));
  return Math.min(99, Math.max(10, total));
}

async function getCandidateProfile(candidateId: number) {
  const [skills, experience, education, prefs] = await Promise.all([
    db.select().from(candidateSkillsTable).where(eq(candidateSkillsTable.candidateId, candidateId)),
    db.select().from(candidateExperienceTable).where(eq(candidateExperienceTable.candidateId, candidateId)),
    db.select().from(candidateEducationTable).where(eq(candidateEducationTable.candidateId, candidateId)),
    db.select().from(candidateJobPreferencesTable).where(eq(candidateJobPreferencesTable.candidateId, candidateId)).limit(1),
  ]);

  const skillNames = skills.map(s => s.skillName);
  const expYears = experience.reduce((total, e) => {
    if (!e.startDate) return total;
    const start = new Date(e.startDate);
    const end = e.currentlyWorking || !e.endDate ? new Date() : new Date(e.endDate);
    return total + Math.max(0, (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365));
  }, 0);
  const highestEdu = education.sort((a, b) => {
    const order = ["matric", "intermediate", "bachelor", "master", "phd"];
    const aIdx = order.findIndex(e => (a.degreeTitle ?? "").toLowerCase().includes(e));
    const bIdx = order.findIndex(e => (b.degreeTitle ?? "").toLowerCase().includes(e));
    return bIdx - aIdx;
  })[0]?.degreeTitle ?? "";

  return { skills: skillNames, expYears: Math.round(expYears), eduLevel: highestEdu, prefs: prefs[0] ?? null };
}

function formatJob(job: any, matchScore?: number, isSaved?: boolean, applicationStatus?: string | null) {
  return {
    id: job.id,
    title: job.title,
    company: job.company,
    location: job.location,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    salaryNegotiable: job.salaryNegotiable,
    salaryRange: job.salaryNegotiable ? "Negotiable" : (job.salaryMin && job.salaryMax ? `PKR ${(job.salaryMin / 1000).toFixed(0)}K – ${(job.salaryMax / 1000).toFixed(0)}K/mo` : "Negotiable"),
    jobType: job.jobType,
    workMode: job.workMode,
    industry: job.industry,
    jobCategory: job.jobCategory,
    jobSubcategory: job.jobSubcategory,
    numberOfPositions: job.numberOfPositions,
    experienceLevel: job.experienceLevel,
    experienceMin: job.experienceMin,
    experienceMax: job.experienceMax,
    requiredExperienceYears: job.requiredExperienceYears,
    requiredEducation: job.requiredEducation,
    requiredDegree: job.requiredDegree,
    requiredSkills: job.requiredSkills ?? [],
    requiredSubjects: job.requiredSubjects ?? [],
    requiredCertifications: job.requiredCertifications ?? [],
    optionalCertifications: job.optionalCertifications ?? [],
    description: job.description,
    jobOverview: job.jobOverview,
    responsibilities: job.responsibilities,
    requirements: job.requirements,
    benefits: job.benefits,
    applicationDeadline: job.applicationDeadline,
    status: job.status,
    postedBy: job.postedBy,
    createdAt: job.createdAt,
    matchScore: matchScore ?? null,
    isSaved: isSaved ?? false,
    applicationStatus: applicationStatus ?? null,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// IMPORTANT: Specific /candidates/... routes MUST be registered BEFORE /:id
// to prevent the wildcard from stealing them.
// ═══════════════════════════════════════════════════════════════════════════

// ─── GET /api/jobs — list jobs ────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const candidateId = req.query.candidateId ? parseInt(req.query.candidateId as string) : null;
    const search = req.query.search as string;
    const location = req.query.location as string;
    const workMode = req.query.workMode as string;
    const jobType = req.query.jobType as string;
    const industry = req.query.industry as string;

    let jobs = await db.select().from(publishedJobsTable)
      .where(and(
        or(eq(publishedJobsTable.status, "active"), eq(publishedJobsTable.status, "open")),
        eq(publishedJobsTable.visibility, "public")
      ))
      .orderBy(publishedJobsTable.createdAt);

    if (search) jobs = jobs.filter(j => j.title.toLowerCase().includes(search.toLowerCase()) || j.company.toLowerCase().includes(search.toLowerCase()));
    if (location) jobs = jobs.filter(j => j.location?.toLowerCase().includes(location.toLowerCase()));
    if (workMode) jobs = jobs.filter(j => j.workMode?.toLowerCase() === workMode.toLowerCase());
    if (jobType) jobs = jobs.filter(j => j.jobType?.toLowerCase() === jobType.toLowerCase());
    if (industry) jobs = jobs.filter(j => j.industry?.toLowerCase() === industry.toLowerCase());

    let savedSet = new Set<number>();
    let appliedMap = new Map<number, string>();
    let candProfile: any = null;

    if (candidateId) {
      const [saved, applied] = await Promise.all([
        db.select().from(savedJobsTable).where(eq(savedJobsTable.candidateId, candidateId)),
        db.select().from(jobApplicationsTable).where(eq(jobApplicationsTable.candidateId, candidateId)),
      ]);
      savedSet = new Set(saved.map(s => s.jobId));
      appliedMap = new Map(applied.map(a => [a.jobId, a.status]));
      candProfile = await getCandidateProfile(candidateId);
    }

    const result = jobs.map(job => {
      const matchScore = candProfile ? calcMatchScore(job, candProfile) : undefined;
      return formatJob(job, matchScore, savedSet.has(job.id), appliedMap.get(job.id) ?? null);
    });

    if (candidateId) result.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));

    res.json({ jobs: result, total: result.length });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── GET /api/jobs/candidates/:candidateId/applications ──────────────────────
router.get("/candidates/:candidateId/applications", async (req, res) => {
  try {
    const candidateId = parseInt(req.params.candidateId);
    const apps = await db.select({ a: jobApplicationsTable, j: publishedJobsTable })
      .from(jobApplicationsTable)
      .innerJoin(publishedJobsTable, eq(jobApplicationsTable.jobId, publishedJobsTable.id))
      .where(eq(jobApplicationsTable.candidateId, candidateId))
      .orderBy(jobApplicationsTable.appliedAt);

    const result = apps.map(({ a, j }) => ({
      id: a.id,
      jobId: j.id,
      jobTitle: j.title,
      company: j.company,
      location: j.location,
      jobType: j.jobType,
      workMode: j.workMode,
      status: a.status,
      coverLetter: a.coverLetter,
      appliedAt: a.appliedAt,
      interviewDate: a.interviewDate,
      recruiterNotes: a.recruiterNotes,
      updatedAt: a.updatedAt,
    }));

    res.json({ applications: result });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── GET /api/jobs/candidates/:candidateId/saved ─────────────────────────────
router.get("/candidates/:candidateId/saved", async (req, res) => {
  try {
    const candidateId = parseInt(req.params.candidateId);
    const saved = await db.select({ s: savedJobsTable, j: publishedJobsTable })
      .from(savedJobsTable)
      .innerJoin(publishedJobsTable, eq(savedJobsTable.jobId, publishedJobsTable.id))
      .where(eq(savedJobsTable.candidateId, candidateId))
      .orderBy(savedJobsTable.savedAt);

    const candProfile = await getCandidateProfile(candidateId);
    const result = saved.map(({ s, j }) => ({
      ...formatJob(j, calcMatchScore(j, candProfile), true, null),
      savedAt: s.savedAt,
    }));
    res.json({ jobs: result });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── GET /api/jobs/candidates/:candidateId/notifications ─────────────────────
router.get("/candidates/:candidateId/notifications", async (req, res) => {
  try {
    const candidateId = parseInt(req.params.candidateId);
    const notifications = await db.select().from(notificationsTable)
      .where(eq(notificationsTable.candidateId, candidateId))
      .orderBy(sql`${notificationsTable.createdAt} desc`)
      .limit(30);
    const unreadCount = notifications.filter(n => !n.isRead).length;
    res.json({ notifications, unreadCount });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── PUT /api/jobs/candidates/:candidateId/notifications/read-all ─────────────
router.put("/candidates/:candidateId/notifications/read-all", async (req, res) => {
  try {
    const candidateId = parseInt(req.params.candidateId);
    await db.update(notificationsTable).set({ isRead: true }).where(eq(notificationsTable.candidateId, candidateId));
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── PUT /api/jobs/candidates/:candidateId/notifications/:notifId/read ────────
router.put("/candidates/:candidateId/notifications/:notifId/read", async (req, res) => {
  try {
    const notifId = parseInt(req.params.notifId);
    await db.update(notificationsTable).set({ isRead: true }).where(eq(notificationsTable.id, notifId));
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── GET /api/jobs/:id — must be AFTER /candidates/... routes ────────────────
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(404).json({ error: "Job not found" });

    const candidateId = req.query.candidateId ? parseInt(req.query.candidateId as string) : null;
    const [job] = await db.select().from(publishedJobsTable).where(eq(publishedJobsTable.id, id));
    if (!job) return res.status(404).json({ error: "Job not found" });

    let matchScore: number | undefined;
    let isSaved = false;
    let applicationStatus: string | null = null;

    if (candidateId) {
      const [candProfile, saved, applied] = await Promise.all([
        getCandidateProfile(candidateId),
        db.select().from(savedJobsTable).where(and(eq(savedJobsTable.candidateId, candidateId), eq(savedJobsTable.jobId, id))),
        db.select().from(jobApplicationsTable).where(and(eq(jobApplicationsTable.candidateId, candidateId), eq(jobApplicationsTable.jobId, id))),
      ]);
      matchScore = calcMatchScore(job, candProfile);
      isSaved = saved.length > 0;
      applicationStatus = applied[0]?.status ?? null;
    }

    res.json(formatJob(job, matchScore, isSaved, applicationStatus));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── POST /api/jobs/:id/apply ─────────────────────────────────────────────────
router.post("/:id/apply", async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const { candidateId, coverLetter } = req.body;
    if (!candidateId) return res.status(400).json({ error: "candidateId required" });

    const existing = await db.select().from(jobApplicationsTable)
      .where(and(eq(jobApplicationsTable.candidateId, candidateId), eq(jobApplicationsTable.jobId, jobId)));
    if (existing.length > 0) return res.status(409).json({ error: "Already applied" });

    const [app] = await db.insert(jobApplicationsTable)
      .values({ candidateId, jobId, status: "pending", coverLetter: coverLetter ?? null })
      .returning();

    // Fire-and-forget notification
    db.select().from(publishedJobsTable).where(eq(publishedJobsTable.id, jobId)).then(([job]) => {
      if (job) {
        db.insert(notificationsTable).values({
          candidateId,
          type: "application",
          title: "Application Submitted",
          message: `Your application for "${job.title}" at ${job.company} has been submitted successfully.`,
        }).catch(() => {});
      }
    });

    res.status(201).json(app);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── POST /api/jobs/:id/save ──────────────────────────────────────────────────
router.post("/:id/save", async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const { candidateId } = req.body;
    if (!candidateId) return res.status(400).json({ error: "candidateId required" });

    const existing = await db.select().from(savedJobsTable)
      .where(and(eq(savedJobsTable.candidateId, candidateId), eq(savedJobsTable.jobId, jobId)));
    if (existing.length > 0) return res.status(409).json({ error: "Already saved" });

    const [saved] = await db.insert(savedJobsTable).values({ candidateId, jobId }).returning();
    res.status(201).json(saved);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── DELETE /api/jobs/:id/save ────────────────────────────────────────────────
router.delete("/:id/save", async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const candidateId = parseInt(req.query.candidateId as string);
    if (!candidateId) return res.status(400).json({ error: "candidateId required" });

    await db.delete(savedJobsTable).where(
      and(eq(savedJobsTable.candidateId, candidateId), eq(savedJobsTable.jobId, jobId))
    );
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
