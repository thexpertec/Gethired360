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

// ─── 2-Level Smart Match Score Calculation ──────────────────────────────────

interface CandidateMatchProfile {
  skillNames: string[];
  skillCategories: string[];
  masterSkillIds: number[];
  expYears: number;
  eduLevel: string;
  degreeTitles: string[];
  majorSubjects: string[];
  prefs: any;
}

function calcMatchScore(job: any, candidate: CandidateMatchProfile) {
  // ═══ LEVEL 1: Core Matching (65% total weight) ═══

  // --- Subcategory Match (15%) ---
  let subcatScore = 0;
  const jobSubcat = (job.jobSubcategory ?? "").toLowerCase().trim();
  const jobCat = (job.jobCategory ?? "").toLowerCase().trim();
  if (jobSubcat || jobCat) {
    const candCats = candidate.skillCategories.map(c => c.toLowerCase());
    if (jobSubcat && candCats.some(c => c.includes(jobSubcat) || jobSubcat.includes(c))) {
      subcatScore = 1;
    } else if (jobCat && candCats.some(c => c.includes(jobCat) || jobCat.includes(c))) {
      subcatScore = 0.6;
    }
  } else {
    subcatScore = 0.3;
  }

  // --- Skills Overlap (25%) ---
  let skillScore = 0;
  const jobSkills: string[] = job.requiredSkills ?? [];
  if (jobSkills.length > 0) {
    const jobSkillsLower = jobSkills.map(s => s.toLowerCase().trim());
    const candSkillsLower = candidate.skillNames.map(s => s.toLowerCase().trim());

    const matched = jobSkillsLower.filter(js =>
      candSkillsLower.some(cs => cs === js || cs.includes(js) || js.includes(cs))
    ).length;
    skillScore = Math.min(1, matched / jobSkills.length);
  } else {
    skillScore = 0.3;
  }

  // --- Degree Match (15%) ---
  let degreeScore = 0;
  const eduOrder = ["matric", "intermediate", "bachelor", "master", "phd", "doctorate"];
  const reqEdu = (job.requiredEducation ?? "").toLowerCase();
  const reqDegree = (job.requiredDegree ?? "").toLowerCase();
  const reqEduStr = reqDegree || reqEdu;

  if (!reqEduStr) {
    degreeScore = 0.5;
  } else {
    const candEdu = candidate.eduLevel.toLowerCase();
    const reqIdx = eduOrder.findIndex(e => reqEduStr.includes(e));
    const candIdx = eduOrder.findIndex(e => candEdu.includes(e));

    if (reqIdx === -1) {
      const titleMatch = candidate.degreeTitles.some(d =>
        d.toLowerCase().includes(reqEduStr) || reqEduStr.includes(d.toLowerCase())
      );
      degreeScore = titleMatch ? 1 : 0.3;
    } else if (candIdx >= reqIdx) {
      degreeScore = 1;
    } else if (candIdx === reqIdx - 1) {
      degreeScore = 0.5;
    } else {
      degreeScore = 0.2;
    }
  }

  // --- Subjects Match (10%) ---
  let subjectScore = 0;
  const jobSubjects: string[] = job.requiredSubjects ?? [];
  if (jobSubjects.length > 0) {
    const jobSubLower = jobSubjects.map(s => s.toLowerCase().trim());
    const candSubLower = candidate.majorSubjects.map(s => s.toLowerCase().trim());
    const matched = jobSubLower.filter(js =>
      candSubLower.some(cs => cs.includes(js) || js.includes(cs))
    ).length;
    subjectScore = Math.min(1, matched / jobSubjects.length);
  } else {
    subjectScore = 0.5;
  }

  // ═══ LEVEL 2: Preference Matching (25% total weight) ═══

  // --- Location Match (10%) ---
  let locationScore = 0;
  if (candidate.prefs) {
    const prefLocations: string[] = (candidate.prefs.preferredLocations ?? []).map((l: string) => l.toLowerCase().trim());
    const jobLoc = (job.location ?? "").toLowerCase().trim();
    if (prefLocations.length === 0) {
      locationScore = 0.3;
    } else if (prefLocations.some((l: string) => jobLoc.includes(l) || l.includes(jobLoc))) {
      locationScore = 1;
    }
  }

  // --- Job Type Match (8%) ---
  let jobTypeScore = 0;
  if (candidate.prefs) {
    const prefTypes: string[] = (candidate.prefs.preferredJobTypes ?? []).map((t: string) => t.toLowerCase().trim());
    const jobT = (job.jobType ?? "").toLowerCase().trim();
    if (prefTypes.length === 0) {
      jobTypeScore = 0.3;
    } else if (prefTypes.some((t: string) => t === jobT)) {
      jobTypeScore = 1;
    }
  }

  // --- Work Mode Match (7%) ---
  let workModeScore = 0;
  if (candidate.prefs) {
    const prefModes: string[] = (candidate.prefs.preferredWorkModes ?? []).map((m: string) => m.toLowerCase().trim());
    const jobM = (job.workMode ?? "").toLowerCase().trim();
    if (prefModes.length === 0) {
      workModeScore = 0.3;
    } else if (prefModes.some((m: string) => m === jobM)) {
      workModeScore = 1;
    }
  }

  // ═══ Experience Matching (10%) ═══
  let expScore = 0;
  const reqExpMin = job.experienceMin ?? job.requiredExperienceYears ?? 0;
  const reqExpMax = job.experienceMax ?? reqExpMin;
  if (reqExpMin === 0 && reqExpMax === 0) {
    expScore = 1;
  } else if (candidate.expYears >= reqExpMin) {
    expScore = 1;
  } else if (candidate.expYears >= reqExpMin * 0.7) {
    expScore = 0.7;
  } else if (candidate.expYears >= reqExpMin * 0.4) {
    expScore = 0.4;
  } else {
    expScore = 0.15;
  }

  // ═══ Final Weighted Score ═══
  const total = Math.round(
    (subcatScore * 15) +
    (skillScore * 25) +
    (degreeScore * 15) +
    (subjectScore * 10) +
    (locationScore * 10) +
    (jobTypeScore * 8) +
    (workModeScore * 7) +
    (expScore * 10)
  );

  return Math.min(99, Math.max(5, total));
}

async function getCandidateProfile(candidateId: number): Promise<CandidateMatchProfile> {
  const [skills, experience, education, prefs] = await Promise.all([
    db.select().from(candidateSkillsTable).where(eq(candidateSkillsTable.candidateId, candidateId)),
    db.select().from(candidateExperienceTable).where(eq(candidateExperienceTable.candidateId, candidateId)),
    db.select().from(candidateEducationTable).where(eq(candidateEducationTable.candidateId, candidateId)),
    db.select().from(candidateJobPreferencesTable).where(eq(candidateJobPreferencesTable.candidateId, candidateId)).limit(1),
  ]);

  const skillNames = skills.map(s => s.skillName);
  const skillCategories = [...new Set(skills.map(s => s.skillCategory).filter(Boolean))];
  const masterSkillIds = skills.map(s => s.masterSkillId).filter((id): id is number => id !== null);

  const expYears = experience.reduce((total, e) => {
    if (!e.startDate) return total;
    const start = new Date(e.startDate);
    const end = e.currentlyWorking || !e.endDate ? new Date() : new Date(e.endDate);
    return total + Math.max(0, (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365));
  }, 0);

  const sortedEdu = [...education].sort((a, b) => {
    const order = ["matric", "intermediate", "bachelor", "master", "phd", "doctorate"];
    const aIdx = order.findIndex(e => (a.degreeLevel ?? a.degreeTitle ?? "").toLowerCase().includes(e));
    const bIdx = order.findIndex(e => (b.degreeLevel ?? b.degreeTitle ?? "").toLowerCase().includes(e));
    return bIdx - aIdx;
  });
  const highestEdu = sortedEdu[0]?.degreeLevel ?? sortedEdu[0]?.degreeTitle ?? "";
  const degreeTitles = education.map(e => e.degreeTitle).filter(Boolean);
  const majorSubjects = education.flatMap(e => {
    const subj = e.majorSubjects ?? "";
    return subj.split(/[,;]/).map(s => s.trim()).filter(Boolean);
  });

  return {
    skillNames,
    skillCategories,
    masterSkillIds,
    expYears: Math.round(expYears),
    eduLevel: highestEdu,
    degreeTitles,
    majorSubjects,
    prefs: prefs[0] ?? null,
  };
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
