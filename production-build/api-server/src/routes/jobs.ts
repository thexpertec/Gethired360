import { Router, type IRouter } from "express";
import { db } from "../../../db/index";
import {
  publishedJobsTable,
  jobApplicationsTable,
  savedJobsTable,
  notificationsTable,
  candidateSkillsTable,
  candidateExperienceTable,
  candidateEducationTable,
  candidateJobPreferencesTable,
  candidateProfilesTable,
} from "../../../db/index";
import { eq, and, or, sql } from "drizzle-orm";
import { sendTriggeredEmail, emailTemplates } from "../lib/email";
import { insertAndReturn, updateAndReturn } from "../../../db/db-helpers";

const router: IRouter = Router();

interface CandidateMatchProfile {
  skillNames: string[];
  skillCategories: string[];
  masterSkillIds: number[];
  expYears: number;
  eduLevel: string;
  degreeTitles: string[];
  majorSubjects: string[];
  jobTitles: string[];
  industries: string[];
  prefs: any;
}

function calcMatchScore(job: any, candidate: CandidateMatchProfile) {
  const jobTitle = (job.title ?? "").toLowerCase();
  const jobDesc = (job.description ?? "").toLowerCase();
  const jobCat = (job.jobCategory ?? "").toLowerCase().trim();
  const jobSubcat = (job.jobSubcategory ?? "").toLowerCase().trim();

  // ═══ 1. SKILLS MATCH (35% weight — the most important signal) ═══
  let skillScore = 0;
  const jobSkills: string[] = job.requiredSkills ?? [];
  let matchedSkillCount = 0;
  if (jobSkills.length > 0) {
    const jobSkillsLower = jobSkills.map(s => s.toLowerCase().trim());
    const candSkillsLower = candidate.skillNames.map(s => s.toLowerCase().trim());
    matchedSkillCount = jobSkillsLower.filter(js =>
      candSkillsLower.some(cs => cs === js || cs.includes(js) || js.includes(cs))
    ).length;
    skillScore = matchedSkillCount / jobSkills.length;
  }

  // ═══ 2. JOB TITLE & FIELD RELEVANCE (20% weight) ═══
  let fieldScore = 0;
  const candTitlesLower = candidate.jobTitles.map(t => t.toLowerCase());
  const candIndustriesLower = candidate.industries.map(i => i.toLowerCase());
  const candSkillCatsLower = candidate.skillCategories.map(c => c.toLowerCase());

  const titleWords = jobTitle.split(/[\s\-\/,()]+/).filter(w => w.length > 2);
  const techTerms = ["developer", "engineer", "architect", "programmer", "frontend", "backend", "fullstack", "full-stack",
    "devops", "data", "software", "web", "mobile", "cloud", "qa", "tester", "designer", "analyst",
    "marketing", "hr", "manager", "accountant", "finance", "sales", "admin", "operations", "support"];

  const titleMatchCount = candTitlesLower.filter(ct =>
    titleWords.some(w => ct.includes(w)) || titleWords.some(w => w.length > 3 && ct.split(/\s+/).some(tw => tw.includes(w) || w.includes(tw)))
  ).length;
  if (titleMatchCount > 0) fieldScore += 0.5;

  if (jobCat || jobSubcat) {
    const catMatch = candSkillCatsLower.some(c => {
      if (jobSubcat && (c.includes(jobSubcat) || jobSubcat.includes(c))) return true;
      if (jobCat && (c.includes(jobCat) || jobCat.includes(c))) return true;
      return false;
    });
    if (catMatch) fieldScore += 0.3;
  }

  const industryMatch = candIndustriesLower.some(ci =>
    titleWords.some(w => ci.includes(w) || w.includes(ci)) ||
    (jobCat && (ci.includes(jobCat) || jobCat.includes(ci)))
  );
  if (industryMatch) fieldScore += 0.2;

  // ═══ 3. DEGREE & EDUCATION MATCH (15% weight) ═══
  let degreeScore = 0;
  const eduOrder = ["matric", "intermediate", "bachelor", "master", "phd", "doctorate"];
  const reqEdu = (job.requiredEducation ?? "").toLowerCase();
  const reqDegree = (job.requiredDegree ?? "").toLowerCase();
  const reqEduStr = reqDegree || reqEdu;

  if (!reqEduStr) {
    degreeScore = 0.4;
  } else {
    const candEdu = candidate.eduLevel.toLowerCase();
    const reqIdx = eduOrder.findIndex(e => reqEduStr.includes(e));
    const candIdx = eduOrder.findIndex(e => candEdu.includes(e));

    if (reqIdx === -1) {
      const titleMatch = candidate.degreeTitles.some(d =>
        d.toLowerCase().includes(reqEduStr) || reqEduStr.includes(d.toLowerCase())
      );
      degreeScore = titleMatch ? 1 : 0.2;
    } else if (candIdx >= reqIdx) {
      degreeScore = 1;
    } else if (candIdx === reqIdx - 1) {
      degreeScore = 0.4;
    } else {
      degreeScore = 0.1;
    }
  }

  let subjectScore = 0;
  const jobSubjects: string[] = job.requiredSubjects ?? [];
  if (jobSubjects.length > 0) {
    const jobSubLower = jobSubjects.map(s => s.toLowerCase().trim());
    const candSubLower = candidate.majorSubjects.map(s => s.toLowerCase().trim());
    const matched = jobSubLower.filter(js =>
      candSubLower.some(cs => cs.includes(js) || js.includes(cs))
    ).length;
    subjectScore = matched / jobSubjects.length;
  }

  // ═══ 4. EXPERIENCE LEVEL MATCH (10% weight) ═══
  let expScore = 0;
  const reqExpMin = job.experienceMin ?? job.requiredExperienceYears ?? 0;
  if (reqExpMin === 0) {
    expScore = 0.8;
  } else if (candidate.expYears >= reqExpMin) {
    expScore = 1;
  } else if (candidate.expYears >= reqExpMin * 0.6) {
    expScore = 0.6;
  } else {
    expScore = 0.15;
  }

  // ═══ 5. PREFERENCE MATCHING (10% weight) ═══
  let prefScore = 0;
  let prefCount = 0;
  if (candidate.prefs) {
    const prefLocations: string[] = (candidate.prefs.preferredLocations ?? []).map((l: string) => l.toLowerCase().trim());
    const jobLoc = (job.location ?? "").toLowerCase().trim();
    if (prefLocations.length > 0) {
      prefCount++;
      if (prefLocations.some((l: string) => jobLoc.includes(l) || l.includes(jobLoc))) prefScore += 1;
    }

    const prefTypes: string[] = (candidate.prefs.preferredJobTypes ?? []).map((t: string) => t.toLowerCase().trim());
    const jobT = (job.jobType ?? "").toLowerCase().trim();
    if (prefTypes.length > 0) {
      prefCount++;
      if (prefTypes.some((t: string) => t === jobT)) prefScore += 1;
    }

    const prefModes: string[] = (candidate.prefs.preferredWorkModes ?? []).map((m: string) => m.toLowerCase().trim());
    const jobM = (job.workMode ?? "").toLowerCase().trim();
    if (prefModes.length > 0) {
      prefCount++;
      if (prefModes.some((m: string) => m === jobM)) prefScore += 1;
    }
  }
  const prefFinal = prefCount > 0 ? prefScore / prefCount : 0.3;

  // ═══ 6. DESCRIPTION KEYWORD MATCH (10% — bonus for keyword overlap) ═══
  let descScore = 0;
  if (jobDesc) {
    const candKeywords = [...candidate.skillNames, ...candidate.jobTitles, ...candidate.industries]
      .map(k => k.toLowerCase().trim()).filter(k => k.length > 2);
    if (candKeywords.length > 0) {
      const hits = candKeywords.filter(k => jobDesc.includes(k)).length;
      descScore = Math.min(1, hits / Math.max(3, candKeywords.length * 0.3));
    }
  }

  // ═══ FINAL WEIGHTED SCORE ═══
  let total = Math.round(
    (skillScore * 35) +
    (fieldScore * 20) +
    ((degreeScore * 0.7 + subjectScore * 0.3) * 15) +
    (expScore * 10) +
    (prefFinal * 10) +
    (descScore * 10)
  );

  if (jobSkills.length > 0 && matchedSkillCount === 0) {
    total = Math.min(total, 25);
  }

  if (jobSkills.length >= 3 && matchedSkillCount === 1) {
    total = Math.min(total, 40);
  }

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

  const jobTitles = experience.map(e => e.jobTitle).filter(Boolean);
  const industries = [...new Set(experience.map(e => e.industry).filter(Boolean) as string[])];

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
    jobTitles,
    industries,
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

    let result = jobs.map(job => {
      const matchScore = candProfile ? calcMatchScore(job, candProfile) : undefined;
      return formatJob(job, matchScore, savedSet.has(job.id), appliedMap.get(job.id) ?? null);
    });

    if (candidateId) {
      result.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
      const hasFilters = search || location || workMode || jobType || industry;
      if (!hasFilters) {
        result = result.filter(j => (j.matchScore ?? 0) >= 30);
      }
    }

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

    const [profile] = await db.select().from(candidateProfilesTable).where(eq(candidateProfilesTable.id, candidateId));
    if (!profile) return res.status(404).json({ error: "Candidate not found" });

    const missingFields: string[] = [];
    if (!profile.phone?.trim()) missingFields.push("Phone");
    if (!profile.email?.trim()) missingFields.push("Email");
    if (!profile.country?.trim()) missingFields.push("Country");
    if (!profile.state?.trim()) missingFields.push("State");
    if (!profile.city?.trim()) missingFields.push("City");
    if (!profile.area?.trim()) missingFields.push("Area");
    if (!profile.professionalSummary?.trim()) missingFields.push("Professional Summary");

    const education = await db.select().from(candidateEducationTable).where(eq(candidateEducationTable.candidateId, candidateId));
    if (education.length === 0) missingFields.push("Education");

    const skills = await db.select().from(candidateSkillsTable).where(eq(candidateSkillsTable.candidateId, candidateId));
    if (skills.length === 0) missingFields.push("Skills");

    const prefs = await db.select().from(candidateJobPreferencesTable).where(eq(candidateJobPreferencesTable.candidateId, candidateId));
    if (prefs.length === 0) missingFields.push("Job Preferences");

    if (missingFields.length > 0) {
      return res.status(422).json({ error: "incomplete_profile", missingFields });
    }

    const existing = await db.select().from(jobApplicationsTable)
      .where(and(eq(jobApplicationsTable.candidateId, candidateId), eq(jobApplicationsTable.jobId, jobId)));
    if (existing.length > 0) return res.status(409).json({ error: "Already applied" });

    const app = await insertAndReturn(jobApplicationsTable, { candidateId, jobId, status: "pending", coverLetter: coverLetter ?? null });

    db.select().from(publishedJobsTable).where(eq(publishedJobsTable.id, jobId)).then(([job]) => {
      if (job) {
        db.insert(notificationsTable).values({
          candidateId,
          type: "application",
          title: "Application Submitted",
          message: `Your application for "${job.title}" at ${job.company} has been submitted successfully.`,
        }).catch(() => {});

        if (profile.email) {
          const appEmail = emailTemplates.application_submitted({ first_name: profile.fullName, job_title: job.title, company_name: job.company || "" });
          sendTriggeredEmail("application_submitted", { to: profile.email, ...appEmail }).catch(() => {});
        }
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

    const saved = await insertAndReturn(savedJobsTable, { candidateId, jobId });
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
