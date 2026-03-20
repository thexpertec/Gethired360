import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { db } from "@workspace/db";
import {
  adminUsersTable,
  publishedJobsTable,
  jobApplicationsTable,
  candidateProfilesTable,
  candidateSkillsTable,
  candidateExperienceTable,
  candidateEducationTable,
  candidateJobPreferencesTable,
  activityLogsTable,
  candidateProfileInsightsTable,
} from "@workspace/db";
import { eq, and, ilike, or, sql, desc, asc, count, inArray } from "drizzle-orm";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const router: IRouter = Router();

const adminSessions = new Map<string, { userId: number; role: string; email: string; fullName: string; expiresAt: number }>();

function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

function adminAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "Authentication required" });
  const session = adminSessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (session) adminSessions.delete(token);
    return res.status(401).json({ error: "Session expired" });
  }
  (req as any).adminUser = session;
  next();
}

function logActivity(entityType: string, entityId: number, action: string, description: string, performedBy?: number, performedByName?: string) {
  db.insert(activityLogsTable).values({ entityType, entityId, action, description, performedBy, performedByName }).catch(console.error);
}

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });
    const [user] = await db.select().from(adminUsersTable).where(eq(adminUsersTable.email, email));
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });
    if (!user.isActive) return res.status(403).json({ error: "Account disabled" });
    const token = generateToken();
    adminSessions.set(token, { userId: user.id, role: user.role, email: user.email, fullName: user.fullName, expiresAt: Date.now() + 24 * 60 * 60 * 1000 });
    res.json({ id: user.id, fullName: user.fullName, email: user.email, role: user.role, avatar: user.avatar, token });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.use(adminAuth);

router.get("/recruiters", async (_req, res) => {
  try {
    const users = await db.select({ id: adminUsersTable.id, fullName: adminUsersTable.fullName, email: adminUsersTable.email, role: adminUsersTable.role }).from(adminUsersTable).where(eq(adminUsersTable.isActive, true));
    res.json(users);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/dashboard/summary", async (_req, res) => {
  try {
    const allJobs = await db.select().from(publishedJobsTable);
    const totalApps = await db.select({ count: count() }).from(jobApplicationsTable);
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const draft = allJobs.filter(j => j.status === "draft").length;
    const open = allJobs.filter(j => j.status === "open" || j.status === "active").length;
    const closed = allJobs.filter(j => j.status === "closed").length;
    const closingSoon = allJobs.filter(j => j.applicationDeadline && new Date(j.applicationDeadline) <= sevenDaysFromNow && new Date(j.applicationDeadline) > now && (j.status === "open" || j.status === "active")).length;
    const recentlyPosted = allJobs.filter(j => j.createdAt >= thirtyDaysAgo).length;

    const shortlisted = await db.select({ count: count() }).from(jobApplicationsTable).where(eq(jobApplicationsTable.status, "shortlisted"));
    const hired = await db.select({ count: count() }).from(jobApplicationsTable).where(eq(jobApplicationsTable.status, "hired"));

    res.json({
      totalJobs: allJobs.length,
      draftJobs: draft,
      openJobs: open,
      closedJobs: closed,
      closingSoon,
      recentlyPosted,
      totalApplications: totalApps[0]?.count ?? 0,
      totalShortlisted: shortlisted[0]?.count ?? 0,
      totalRecommended: 0,
      totalHired: hired[0]?.count ?? 0,
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/jobs", async (req, res) => {
  try {
    const { search, status, jobType, workMode, location, category, recruiterId, page = "1", limit = "20", sortBy = "createdAt", sortOrder = "desc" } = req.query as Record<string, string>;

    let allJobs = await db.select().from(publishedJobsTable).orderBy(sortOrder === "asc" ? asc(publishedJobsTable.createdAt) : desc(publishedJobsTable.createdAt));

    if (search) allJobs = allJobs.filter(j => j.title.toLowerCase().includes(search.toLowerCase()));
    if (status) allJobs = allJobs.filter(j => j.status === status);
    if (jobType) allJobs = allJobs.filter(j => j.jobType === jobType);
    if (workMode) allJobs = allJobs.filter(j => j.workMode === workMode);
    if (location) allJobs = allJobs.filter(j => j.location?.toLowerCase().includes(location.toLowerCase()));
    if (category) allJobs = allJobs.filter(j => j.jobCategory === category);
    if (recruiterId) allJobs = allJobs.filter(j => j.assignedRecruiterId === parseInt(recruiterId));

    const apps = await db.select({ jobId: jobApplicationsTable.jobId, status: jobApplicationsTable.status }).from(jobApplicationsTable);
    const appsByJob: Record<number, { total: number; shortlisted: number; recommended: number }> = {};
    apps.forEach(a => {
      if (!appsByJob[a.jobId]) appsByJob[a.jobId] = { total: 0, shortlisted: 0, recommended: 0 };
      appsByJob[a.jobId].total++;
      if (a.status === "shortlisted" || a.status === "interview") appsByJob[a.jobId].shortlisted++;
    });

    const pageNum = Math.max(1, parseInt(page));
    const lim = Math.min(100, Math.max(1, parseInt(limit)));
    const start = (pageNum - 1) * lim;
    const paginated = allJobs.slice(start, start + lim);

    const recruiters = await db.select({ id: adminUsersTable.id, fullName: adminUsersTable.fullName }).from(adminUsersTable);
    const recruiterMap: Record<number, string> = {};
    recruiters.forEach(r => { recruiterMap[r.id] = r.fullName; });

    const jobs = paginated.map(j => {
      const now = new Date();
      const deadline = j.applicationDeadline ? new Date(j.applicationDeadline) : null;
      const daysToDeadline = deadline ? Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : null;

      return {
        id: j.id,
        title: j.title,
        company: j.company,
        location: j.location,
        jobCategory: j.jobCategory,
        jobType: j.jobType,
        workMode: j.workMode,
        numberOfPositions: j.numberOfPositions,
        salaryMin: j.salaryMin,
        salaryMax: j.salaryMax,
        salaryNegotiable: j.salaryNegotiable,
        status: j.status,
        applicationDeadline: j.applicationDeadline,
        daysToDeadline,
        assignedRecruiterId: j.assignedRecruiterId,
        assignedRecruiterName: j.assignedRecruiterId ? recruiterMap[j.assignedRecruiterId] ?? null : null,
        applicantsCount: appsByJob[j.id]?.total ?? 0,
        shortlistedCount: appsByJob[j.id]?.shortlisted ?? 0,
        recommendedCount: appsByJob[j.id]?.recommended ?? 0,
        createdAt: j.createdAt,
        updatedAt: j.updatedAt,
      };
    });

    res.json({ jobs, total: allJobs.length, page: pageNum, totalPages: Math.ceil(allJobs.length / lim) });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/jobs", async (req, res) => {
  try {
    const data = req.body;
    const [job] = await db.insert(publishedJobsTable).values({
      title: data.title,
      company: data.company || "GetHired360",
      location: data.location || "",
      salaryMin: data.salaryMin || null,
      salaryMax: data.salaryMax || null,
      salaryNegotiable: data.salaryNegotiable ?? false,
      jobType: data.jobType || "Full-time",
      workMode: data.workMode || "On-site",
      industry: data.industry || null,
      jobCategory: data.jobCategory || null,
      jobSubcategory: data.jobSubcategory || null,
      numberOfPositions: data.numberOfPositions || 1,
      experienceLevel: data.experienceLevel || null,
      experienceMin: data.experienceMin || null,
      experienceMax: data.experienceMax || null,
      requiredExperienceYears: data.requiredExperienceYears || null,
      requiredEducation: data.requiredEducation || null,
      requiredDegree: data.requiredDegree || null,
      requiredSkills: data.requiredSkills || [],
      optionalCertifications: data.optionalCertifications || [],
      requiredCertifications: data.requiredCertifications || [],
      requiredSubjects: data.requiredSubjects || [],
      description: data.description || "",
      jobOverview: data.jobOverview || null,
      responsibilities: data.responsibilities || null,
      requirements: data.requirements || null,
      benefits: data.benefits || null,
      notes: data.notes || null,
      status: data.status || "draft",
      applicationDeadline: data.applicationDeadline ? new Date(data.applicationDeadline) : null,
      postedBy: data.postedBy || null,
      assignedRecruiterId: data.assignedRecruiterId || null,
      createdById: data.createdById || null,
      lastUpdatedById: data.createdById || null,
    }).returning();

    logActivity("job", job.id, "created", `Job "${job.title}" created`, data.createdById, data.createdByName);
    res.status(201).json(job);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/jobs/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [job] = await db.select().from(publishedJobsTable).where(eq(publishedJobsTable.id, id));
    if (!job) return res.status(404).json({ error: "Job not found" });

    const recruiters = await db.select({ id: adminUsersTable.id, fullName: adminUsersTable.fullName }).from(adminUsersTable);
    const recruiterMap: Record<number, string> = {};
    recruiters.forEach(r => { recruiterMap[r.id] = r.fullName; });

    res.json({
      ...job,
      assignedRecruiterName: job.assignedRecruiterId ? recruiterMap[job.assignedRecruiterId] ?? null : null,
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/jobs/:id/section", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { section, data } = req.body;
    if (!section || !data) return res.status(400).json({ error: "Section and data required" });

    const updateData: Record<string, any> = { updatedAt: new Date() };
    if (data.lastUpdatedById) updateData.lastUpdatedById = data.lastUpdatedById;

    const allowedFields: Record<string, string[]> = {
      basicInfo: ["title", "company", "location", "jobType", "workMode", "jobCategory", "jobSubcategory", "numberOfPositions", "salaryMin", "salaryMax", "salaryNegotiable", "assignedRecruiterId"],
      requirements: ["requiredSkills", "experienceMin", "experienceMax", "requiredEducation", "requiredDegree", "requiredSubjects", "requiredCertifications", "optionalCertifications", "applicationDeadline"],
      description: ["jobOverview", "description", "responsibilities", "requirements", "benefits"],
      settings: ["applicationDeadline", "status", "visibility", "autoCloseOnDeadline", "notes"],
    };

    const fields = allowedFields[section];
    if (!fields) return res.status(400).json({ error: "Invalid section" });

    for (const field of fields) {
      if (data[field] !== undefined) {
        if (field === "applicationDeadline" && data[field]) {
          updateData[field] = new Date(data[field]);
        } else {
          updateData[field] = data[field];
        }
      }
    }

    const [job] = await db.update(publishedJobsTable).set(updateData).where(eq(publishedJobsTable.id, id)).returning();
    if (!job) return res.status(404).json({ error: "Job not found" });
    logActivity("job", job.id, "updated", `Job "${job.title}" section "${section}" updated`, data.lastUpdatedById);
    res.json(job);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/jobs/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = req.body;
    if (data.applicationDeadline) data.applicationDeadline = new Date(data.applicationDeadline);
    data.updatedAt = new Date();
    const [job] = await db.update(publishedJobsTable).set(data).where(eq(publishedJobsTable.id, id)).returning();
    if (!job) return res.status(404).json({ error: "Job not found" });
    logActivity("job", job.id, "updated", `Job "${job.title}" updated`, data.lastUpdatedById);
    res.json(job);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/jobs/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(publishedJobsTable).where(eq(publishedJobsTable.id, id));
    logActivity("job", id, "deleted", `Job #${id} deleted`);
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/jobs/:id/duplicate", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [original] = await db.select().from(publishedJobsTable).where(eq(publishedJobsTable.id, id));
    if (!original) return res.status(404).json({ error: "Job not found" });

    const { id: _id, createdAt: _ca, updatedAt: _ua, ...rest } = original;
    const [job] = await db.insert(publishedJobsTable).values({
      ...rest,
      title: `${rest.title} (Copy)`,
      status: "draft",
    }).returning();

    logActivity("job", job.id, "duplicated", `Job "${job.title}" duplicated from #${id}`);
    res.status(201).json(job);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/jobs/:id/status", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    if (!["draft", "open", "closed"].includes(status)) return res.status(400).json({ error: "Invalid status" });
    const [job] = await db.update(publishedJobsTable).set({ status, updatedAt: new Date() }).where(eq(publishedJobsTable.id, id)).returning();
    if (!job) return res.status(404).json({ error: "Job not found" });
    logActivity("job", job.id, "status_changed", `Job "${job.title}" status changed to ${status}`);
    res.json(job);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/jobs/:id/assign", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { recruiterId } = req.body;
    const [job] = await db.update(publishedJobsTable).set({ assignedRecruiterId: recruiterId, updatedAt: new Date() }).where(eq(publishedJobsTable.id, id)).returning();
    if (!job) return res.status(404).json({ error: "Job not found" });
    logActivity("job", job.id, "assigned", `Job "${job.title}" assigned to recruiter #${recruiterId}`);
    res.json(job);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/jobs/:id/applicants", async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const apps = await db.select({ a: jobApplicationsTable, c: candidateProfilesTable })
      .from(jobApplicationsTable)
      .innerJoin(candidateProfilesTable, eq(jobApplicationsTable.candidateId, candidateProfilesTable.id))
      .where(eq(jobApplicationsTable.jobId, jobId))
      .orderBy(desc(jobApplicationsTable.appliedAt));

    const [job] = await db.select().from(publishedJobsTable).where(eq(publishedJobsTable.id, jobId));

    const candidateIds = apps.map(a => a.c.id);
    let skillsMap: Record<number, any[]> = {};
    let expMap: Record<number, any[]> = {};
    let eduMap: Record<number, any[]> = {};
    let insightsMap: Record<number, any> = {};

    if (candidateIds.length > 0) {
      const [skills, exps, edus, insights] = await Promise.all([
        db.select().from(candidateSkillsTable).where(inArray(candidateSkillsTable.candidateId, candidateIds)),
        db.select().from(candidateExperienceTable).where(inArray(candidateExperienceTable.candidateId, candidateIds)),
        db.select().from(candidateEducationTable).where(inArray(candidateEducationTable.candidateId, candidateIds)),
        db.select().from(candidateProfileInsightsTable).where(inArray(candidateProfileInsightsTable.candidateId, candidateIds)),
      ]);
      skills.forEach(s => { (skillsMap[s.candidateId] ??= []).push(s); });
      exps.forEach(e => { (expMap[e.candidateId] ??= []).push(e); });
      edus.forEach(e => { (eduMap[e.candidateId] ??= []).push(e); });
      insights.forEach(i => { insightsMap[i.candidateId] = i; });
    }

    const applicants = apps.map(({ a, c }) => {
      const cSkills = skillsMap[c.id] ?? [];
      const cExps = expMap[c.id] ?? [];
      const cEdus = eduMap[c.id] ?? [];
      const insight = insightsMap[c.id];

      const expYears = cExps.reduce((total: number, e: any) => {
        if (!e.startDate) return total;
        const start = new Date(e.startDate);
        const end = e.currentlyWorking || !e.endDate ? new Date() : new Date(e.endDate);
        return total + Math.max(0, (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365));
      }, 0);

      const highestDegree = cEdus.sort((a: any, b: any) => {
        const order = ["primary", "middle", "matric", "intermediate", "diploma", "certificate", "associate", "bachelor", "master", "mphil", "phd", "post doctorate"];
        const aIdx = order.findIndex(e => (a.degreeLevel ?? "").toLowerCase().includes(e));
        const bIdx = order.findIndex(e => (b.degreeLevel ?? "").toLowerCase().includes(e));
        return bIdx - aIdx;
      })[0]?.degreeLevel ?? "";

      let matchScore = 0;
      if (job) {
        const jobSkills: string[] = (job.requiredSkills as string[]) ?? [];
        const candidateSkillNames = cSkills.map((s: any) => s.skillName?.toLowerCase() ?? "");
        const matched = jobSkills.filter(js => candidateSkillNames.some((cs: string) => cs.includes(js.toLowerCase()) || js.toLowerCase().includes(cs)));
        const skillScore = jobSkills.length > 0 ? matched.length / jobSkills.length : 0.5;
        const reqExp = job.requiredExperienceYears ?? 0;
        const expScore = reqExp === 0 ? 1 : Math.min(1, Math.round(expYears) / reqExp);
        matchScore = Math.min(99, Math.max(10, Math.round(skillScore * 50 + expScore * 30 + 20)));
      }

      return {
        applicationId: a.id,
        candidateId: c.id,
        fullName: c.fullName,
        email: c.email,
        phone: c.phone,
        city: c.city,
        profilePhotoUrl: c.profilePhotoUrl,
        profileCompletion: insight?.completionPercentage ?? 0,
        matchScore,
        highestDegree,
        experienceYears: Math.round(expYears),
        skillsCount: cSkills.length,
        applicationDate: a.appliedAt,
        status: a.status,
        pipelineStage: a.status,
      };
    });

    applicants.sort((a, b) => b.matchScore - a.matchScore);
    res.json({ applicants, total: applicants.length });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/applications/:id/status", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    const [app] = await db.update(jobApplicationsTable).set({ status, updatedAt: new Date() }).where(eq(jobApplicationsTable.id, id)).returning();
    if (!app) return res.status(404).json({ error: "Application not found" });
    logActivity("application", id, "status_changed", `Application #${id} status changed to ${status}`);
    res.json(app);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/jobs/:id/activity", async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const logs = await db.select().from(activityLogsTable)
      .where(and(eq(activityLogsTable.entityType, "job"), eq(activityLogsTable.entityId, jobId)))
      .orderBy(desc(activityLogsTable.createdAt))
      .limit(50);
    res.json(logs);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/jobs/bulk-action", async (req, res) => {
  try {
    const { jobIds, action, recruiterId } = req.body;
    if (!jobIds || !Array.isArray(jobIds) || jobIds.length === 0) return res.status(400).json({ error: "jobIds required" });

    if (action === "open") {
      await db.update(publishedJobsTable).set({ status: "open", updatedAt: new Date() }).where(inArray(publishedJobsTable.id, jobIds));
    } else if (action === "close") {
      await db.update(publishedJobsTable).set({ status: "closed", updatedAt: new Date() }).where(inArray(publishedJobsTable.id, jobIds));
    } else if (action === "delete") {
      await db.delete(publishedJobsTable).where(inArray(publishedJobsTable.id, jobIds));
    } else if (action === "assign" && recruiterId) {
      await db.update(publishedJobsTable).set({ assignedRecruiterId: recruiterId, updatedAt: new Date() }).where(inArray(publishedJobsTable.id, jobIds));
    } else {
      return res.status(400).json({ error: "Invalid action" });
    }

    res.json({ success: true, affected: jobIds.length });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/candidates", async (req, res) => {
  try {
    const { search, page = "1", limit = "20" } = req.query as Record<string, string>;
    let candidates = await db.select().from(candidateProfilesTable).orderBy(desc(candidateProfilesTable.createdAt));
    if (search) candidates = candidates.filter(c => c.fullName.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()));

    const pageNum = Math.max(1, parseInt(page));
    const lim = Math.min(100, Math.max(1, parseInt(limit)));
    const start = (pageNum - 1) * lim;
    const paginated = candidates.slice(start, start + lim);

    res.json({
      candidates: paginated.map(c => ({ id: c.id, fullName: c.fullName, email: c.email, phone: c.phone, city: c.city, profilePhotoUrl: c.profilePhotoUrl, createdAt: c.createdAt })),
      total: candidates.length,
      page: pageNum,
      totalPages: Math.ceil(candidates.length / lim),
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

export default router;
