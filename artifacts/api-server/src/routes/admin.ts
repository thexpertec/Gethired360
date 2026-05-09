import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { sendEmail, sendTriggeredEmail, emailTemplates } from "../lib/email";
import { assignLeadToNextSalesOfficer } from "../lib/leadAssignment";
import { db } from "@workspace/db";
import {
  adminUsersTable,
  adminPasswordResetTokensTable,
  publishedJobsTable,
  jobApplicationsTable,
  candidateProfilesTable,
  candidateSkillsTable,
  candidateExperienceTable,
  candidateEducationTable,
  candidateJobPreferencesTable,
  activityLogsTable,
  candidateProfileInsightsTable,
  candidateCertificationsTable,
  candidateProjectsTable,
  candidateStrengthsTable,
  candidateDocumentsTable,
  candidatePrivacySettingsTable,
  candidateSecuritySettingsTable,
  jobCategoriesTable,
  employersTable,
  jobSkillsTable,
  masterSkillCategoriesTable,
  masterSkillSubcategoriesTable,
  masterSkillsTable,
  interviewEvaluationsTable,
  interviewSchedulesTable,
  employerRequirementsTable,
  proposalCommentsTable,
  leadsTable,
  leadResponsiblePersonsTable,
  leadRequirementsTable,
  leadCallLogsTable,
  rolesTable,
  policyDocumentsTable,
  termsConditionsTable,
  candidateCallLogsTable,
  cmsSettingsTable,
} from "@workspace/db";
import { eq, and, like, or, sql, desc, asc, count, inArray, isNotNull, ne } from "drizzle-orm";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { insertAndReturn, updateAndReturn } from "../lib/db-helpers";
import { generateUniqueJobSlug, withSlugRetry } from "../lib/jobSlug";

const router: IRouter = Router();

const DEGREE_RANK: Record<string, number> = {
  "primary": 1,
  "middle": 2,
  "matric / ssc": 3, "matric": 3, "ssc": 3,
  "intermediate / hssc": 4, "intermediate": 4, "hssc": 4,
  "dae / diploma": 5, "dae": 5, "diploma": 5,
  "certificate": 6,
  "associate degree": 7, "associate": 7,
  "bachelor's degree": 8, "bachelors degree": 8, "bachelor": 8, "bachelors": 8, "bs": 8, "bsc": 8, "ba": 8, "bba": 8, "bcom": 8,
  "master's degree": 9, "masters degree": 9, "master": 9, "masters": 9, "ms": 9, "msc": 9, "ma": 9, "mba": 9,
  "mphil": 10, "m.phil": 10,
  "phd": 11, "ph.d": 11, "doctorate": 11,
  "post doctorate": 12, "post doc": 12, "postdoc": 12, "post doctoral": 12,
};

function getDegreeRank(degreeLevel: string | null | undefined): number {
  if (!degreeLevel) return -1;
  const lower = degreeLevel.toLowerCase().trim();
  if (DEGREE_RANK[lower] !== undefined) return DEGREE_RANK[lower];
  for (const [key, rank] of Object.entries(DEGREE_RANK)) {
    if (lower.includes(key) || key.includes(lower)) return rank;
  }
  return 0;
}

const adminSessions = new Map<string, { userId: number; role: string; email: string; fullName: string; roleId?: number | null; rolePermissions?: Record<string, Record<string, any>> | null; expiresAt: number }>();
// Expose admin sessions to other route modules (e.g., inbox.ts) without circular imports.
(global as any).__adminSessions = adminSessions;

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
    // Fetch the permission role if one is assigned so the frontend can filter nav items
    // and so the session can scope data queries server-side.
    let rolePermissions: Record<string, Record<string, any>> | null = null;
    if (user.roleId) {
      const [role] = await db.select().from(rolesTable).where(eq(rolesTable.id, user.roleId));
      if (role?.permissions && typeof role.permissions === "object") {
        rolePermissions = role.permissions as Record<string, Record<string, any>>;
      }
    }
    adminSessions.set(token, { userId: user.id, role: user.role, email: user.email, fullName: user.fullName, roleId: user.roleId, rolePermissions, expiresAt: Date.now() + 24 * 60 * 60 * 1000 });
    res.json({ id: user.id, fullName: user.fullName, email: user.email, role: user.role, roleId: user.roleId, avatar: user.avatar, token, rolePermissions });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// ─── Admin impersonation: validate token + return candidate basics ────────────
// Used by recruitment-platform to let admin view a candidate profile without login.
router.get("/impersonate/:candidateId", adminAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.candidateId);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid candidate id" });
    const [profile] = await db.select().from(candidateProfilesTable).where(eq(candidateProfilesTable.id, id));
    if (!profile) return res.status(404).json({ error: "Candidate not found" });
    res.json({ candidateId: profile.id, candidateName: profile.fullName });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// ─── Admin: get candidate's CV/resume URL ────────────────────────────────────
router.get("/candidates/:id/cv", adminAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const docs = await db.select().from(candidateDocumentsTable).where(eq(candidateDocumentsTable.candidateId, id));
    const resume = docs.find(d => d.documentType === "resume") || docs[0];
    if (!resume) return res.status(404).json({ error: "No CV found for this candidate" });
    res.json({ fileUrl: resume.fileUrl, fileName: resume.fileName, fileType: resume.fileType });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// ─── Password Recovery (public endpoints) ────────────────────────────────────
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || typeof email !== "string") return res.status(400).json({ error: "Email required" });

    const [user] = await db.select().from(adminUsersTable).where(eq(adminUsersTable.email, email.toLowerCase().trim()));

    // Always return success to prevent email enumeration
    if (user && user.isActive) {
      const token = generateToken() + generateToken();
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      await db.insert(adminPasswordResetTokensTable).values({ adminUserId: user.id, token, expiresAt });

      // Derive base URL from the incoming request (works in dev workspace and production).
      // The admin dashboard is served at /admin path prefix.
      const origin = (req.headers.origin as string)
        || (req.headers.referer ? new URL(req.headers.referer as string).origin : null)
        || process.env.APP_URL
        || `https://${req.headers.host}`;
      const resetLink = `${origin.replace(/\/$/, "")}/admin/reset-password?token=${token}`;
      const tmpl = emailTemplates.forgot_password({ first_name: user.fullName.split(" ")[0] || "Admin", reset_link: resetLink });
      sendTriggeredEmail("forgot_password", { to: user.email, ...tmpl }).catch(e => console.error("[forgot-password] email failed", e));
      logActivity("admin_user", user.id, "password_reset_requested", `Password reset requested for ${user.email}`);
    }

    res.json({ success: true, message: "If an account with that email exists, a password reset link has been sent." });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ error: "Token and password required" });
    if (password.length < 8) return res.status(400).json({ error: "Password must be at least 8 characters" });

    const [reset] = await db.select().from(adminPasswordResetTokensTable).where(eq(adminPasswordResetTokensTable.token, token));
    if (!reset) return res.status(400).json({ error: "Invalid or expired reset link" });
    if (reset.usedAt) return res.status(400).json({ error: "This reset link has already been used" });
    if (new Date() > reset.expiresAt) return res.status(400).json({ error: "This reset link has expired" });

    const passwordHash = await bcrypt.hash(password, 10);
    await db.update(adminUsersTable).set({ passwordHash, updatedAt: new Date() }).where(eq(adminUsersTable.id, reset.adminUserId));
    await db.update(adminPasswordResetTokensTable).set({ usedAt: new Date() }).where(eq(adminPasswordResetTokensTable.id, reset.id));

    // Invalidate any active sessions for this user
    for (const [tok, sess] of adminSessions.entries()) {
      if (sess.userId === reset.adminUserId) adminSessions.delete(tok);
    }

    logActivity("admin_user", reset.adminUserId, "password_reset_completed", `Password reset completed via email link`);
    res.json({ success: true, message: "Password reset successfully. You can now log in with your new password." });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/reset-password/validate", async (req, res) => {
  try {
    const token = req.query.token as string;
    if (!token) return res.status(400).json({ valid: false, error: "Token required" });
    const [reset] = await db.select().from(adminPasswordResetTokensTable).where(eq(adminPasswordResetTokensTable.token, token));
    if (!reset) return res.json({ valid: false, error: "Invalid reset link" });
    if (reset.usedAt) return res.json({ valid: false, error: "This reset link has already been used" });
    if (new Date() > reset.expiresAt) return res.json({ valid: false, error: "This reset link has expired" });
    res.json({ valid: true });
  } catch (e) { console.error(e); res.status(500).json({ valid: false, error: "Internal server error" }); }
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
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // ── Jobs ────────────────────────────────────────────────────────────────
    const allJobs = await db.select({
      id: publishedJobsTable.id, title: publishedJobsTable.title,
      company: publishedJobsTable.company, status: publishedJobsTable.status,
      createdAt: publishedJobsTable.createdAt, applicationDeadline: publishedJobsTable.applicationDeadline,
    }).from(publishedJobsTable);
    const draft = allJobs.filter(j => j.status === "draft").length;
    const open = allJobs.filter(j => j.status === "open" || j.status === "active").length;
    const closed = allJobs.filter(j => j.status === "closed").length;
    const closingSoon = allJobs.filter(j => j.applicationDeadline && new Date(j.applicationDeadline) <= sevenDaysFromNow && new Date(j.applicationDeadline) > now && (j.status === "open" || j.status === "active")).length;
    const recentlyPosted = allJobs.filter(j => j.createdAt >= thirtyDaysAgo).length;

    // ── Applications ────────────────────────────────────────────────────────
    const allApps = await db.select({
      id: jobApplicationsTable.id, jobId: jobApplicationsTable.jobId,
      status: jobApplicationsTable.status, createdAt: jobApplicationsTable.appliedAt,
    }).from(jobApplicationsTable);
    const shortlistedCount = allApps.filter(a => a.status === "shortlisted" || a.status === "interview").length;
    const hiredCount = allApps.filter(a => a.status === "hired").length;
    const hireRate = allApps.length > 0 ? Math.round((hiredCount / allApps.length) * 100) : 0;

    // Monthly application trend (last 6 months)
    const monthlyAppsMap: Record<string, { month: string; applications: number; hired: number }> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthlyAppsMap[key] = { month: d.toLocaleString("en", { month: "short" }), applications: 0, hired: 0 };
    }
    allApps.forEach(a => {
      const d = new Date(a.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (monthlyAppsMap[key]) {
        monthlyAppsMap[key].applications++;
        if (a.status === "hired") monthlyAppsMap[key].hired++;
      }
    });
    const monthlyAppsTrend = Object.values(monthlyAppsMap);

    // Top jobs by applications
    const appsByJobId: Record<number, number> = {};
    allApps.forEach(a => { appsByJobId[a.jobId] = (appsByJobId[a.jobId] || 0) + 1; });
    const topJobs = Object.entries(appsByJobId)
      .sort((a, b) => b[1] - a[1]).slice(0, 5)
      .map(([idStr, appCount]) => {
        const job = allJobs.find(j => j.id === parseInt(idStr));
        return job ? { id: job.id, title: job.title, company: job.company, applications: appCount, status: job.status } : null;
      }).filter(Boolean);

    // ── Candidates ──────────────────────────────────────────────────────────
    const allCandidates = await db.select({
      id: candidateProfilesTable.id, createdAt: candidateProfilesTable.createdAt,
    }).from(candidateProfilesTable);
    const candidatesThisMonth = allCandidates.filter(c => new Date(c.createdAt) >= thirtyDaysAgo).length;
    const candidatesThisWeek = allCandidates.filter(c => new Date(c.createdAt) >= sevenDaysAgo).length;

    // Monthly candidate registrations (last 6 months)
    const monthlyCandMap: Record<string, { month: string; candidates: number }> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthlyCandMap[key] = { month: d.toLocaleString("en", { month: "short" }), candidates: 0 };
    }
    allCandidates.forEach(c => {
      const d = new Date(c.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (monthlyCandMap[key]) monthlyCandMap[key].candidates++;
    });
    const monthlyCandidatesTrend = Object.values(monthlyCandMap);

    // ── Leads ───────────────────────────────────────────────────────────────
    const allLeads = await db.select({
      id: leadsTable.id, status: leadsTable.status, source: leadsTable.source,
      createdAt: leadsTable.createdAt, isIrrelevant: leadsTable.isIrrelevant,
    }).from(leadsTable);
    const activeLeads = allLeads.filter(l => !l.isIrrelevant);
    const leadsByStatus: Record<string, number> = {};
    activeLeads.forEach(l => { leadsByStatus[l.status] = (leadsByStatus[l.status] || 0) + 1; });
    const leadsWon = leadsByStatus["Won"] || 0;
    const leadsLost = leadsByStatus["Lost"] || 0;
    const leadsThisMonth = activeLeads.filter(l => new Date(l.createdAt) >= thirtyDaysAgo).length;
    const leadConversionRate = activeLeads.length > 0 ? Math.round((leadsWon / activeLeads.length) * 100) : 0;
    const leadsBySource = Object.entries(
      activeLeads.reduce((acc: Record<string, number>, l) => { if (l.source) acc[l.source] = (acc[l.source] || 0) + 1; return acc; }, {})
    ).sort((a, b) => (b[1] as number) - (a[1] as number)).slice(0, 6).map(([source, count]) => ({ source, count }));
    const LEAD_STATUSES = ["New", "Contacted", "Qualified", "Proposal", "Negotiation", "Won", "Lost"];
    const leadPipelineChart = LEAD_STATUSES.map(s => ({ status: s, count: leadsByStatus[s] || 0 }));

    // ── Requirements / Proposals ────────────────────────────────────────────
    const allRequirements = await db.select({
      id: employerRequirementsTable.id, status: employerRequirementsTable.status,
      selectedPackage: employerRequirementsTable.selectedPackage, createdAt: employerRequirementsTable.createdAt,
    }).from(employerRequirementsTable);
    const requirementsConverted = allRequirements.filter(r => r.status === "converted").length;
    const packageCounts: Record<string, number> = {};
    allRequirements.forEach(r => { if (r.selectedPackage) packageCounts[r.selectedPackage] = (packageCounts[r.selectedPackage] || 0) + 1; });
    const packageChart = [
      { name: "Starter", value: packageCounts["starter"] || 0, color: "#64748b" },
      { name: "Professional", value: packageCounts["professional"] || 0, color: "#16a34a" },
      { name: "Premium", value: packageCounts["premium"] || 0, color: "#f59e0b" },
    ];

    // ── Recent Activity ─────────────────────────────────────────────────────
    const recentActivity = await db.select({
      id: activityLogsTable.id, action: activityLogsTable.action,
      description: activityLogsTable.description, performedByName: activityLogsTable.performedByName,
      createdAt: activityLogsTable.createdAt, entityType: activityLogsTable.entityType,
    }).from(activityLogsTable).orderBy(desc(activityLogsTable.createdAt)).limit(10);

    res.json({
      totalJobs: allJobs.length, draftJobs: draft, openJobs: open, closedJobs: closed,
      closingSoon, recentlyPosted,
      totalApplications: allApps.length, totalShortlisted: shortlistedCount,
      totalRecommended: 0, totalHired: hiredCount, hireRate, monthlyAppsTrend, topJobs,
      totalCandidates: allCandidates.length, candidatesThisMonth, candidatesThisWeek, monthlyCandidatesTrend,
      totalLeads: activeLeads.length, leadsWon, leadsLost, leadsThisMonth,
      leadConversionRate, leadsByStatus, leadsBySource, leadPipelineChart,
      totalRequirements: allRequirements.length, requirementsConverted, packageChart,
      recentActivity,
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/jobs", adminAuth, async (req, res) => {
  try {
    const session = (req as any).adminUser;
    const isRestricted = session.role !== "superadmin" && session.role !== "admin" && !!session.roleId;
    const jobScope: string = session.rolePermissions?.jobs?.scope ?? "global";

    const { search, status, jobType, workMode, location, category, recruiterId, page = "1", limit = "20", sortBy = "createdAt", sortOrder = "desc" } = req.query as Record<string, string>;

    let allJobs = await db.select().from(publishedJobsTable).orderBy(sortOrder === "asc" ? asc(publishedJobsTable.createdAt) : desc(publishedJobsTable.createdAt));

    // Restricted users with "own" scope only see jobs assigned to them.
    if (isRestricted && jobScope === "own") {
      allJobs = allJobs.filter(j => j.assignedRecruiterId === session.userId);
    }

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
    const job = await withSlugRetry(data.title || "job", undefined, (slug) =>
      insertAndReturn(publishedJobsTable, {
      slug,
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
      employerId: data.employerId || null,
      department: data.department || null,
      joiningDate: data.joiningDate ? new Date(data.joiningDate) : null,
      createdById: data.createdById || null,
      lastUpdatedById: data.createdById || null,
      }),
    );

    if (data.skillIds?.length > 0) {
      const skillRows = await db.select({
        id: masterSkillsTable.id,
        name: masterSkillsTable.name,
        catName: masterSkillCategoriesTable.name,
        subName: masterSkillSubcategoriesTable.name,
      }).from(masterSkillsTable)
        .innerJoin(masterSkillCategoriesTable, eq(masterSkillsTable.categoryId, masterSkillCategoriesTable.id))
        .innerJoin(masterSkillSubcategoriesTable, eq(masterSkillsTable.subcategoryId, masterSkillSubcategoriesTable.id))
        .where(inArray(masterSkillsTable.id, data.skillIds));
      if (skillRows.length > 0) {
        await db.insert(jobSkillsTable).values(skillRows.map((s: any) => ({
          jobId: job.id,
          skillId: s.id,
          skillName: s.name,
          categoryName: s.catName,
          subcategoryName: s.subName,
        })));
      }
    }

    logActivity("job", job.id, "created", `Job "${job.title}" created`, data.createdById, data.createdByName);
    res.status(201).json(job);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/jobs/list", async (req, res) => {
  try {
    const allJobs = await db.select({
      id: publishedJobsTable.id,
      title: publishedJobsTable.title,
      status: publishedJobsTable.status,
      createdAt: publishedJobsTable.createdAt,
    }).from(publishedJobsTable).orderBy(desc(publishedJobsTable.createdAt));

    const jobs = allJobs.map(j => ({
      id: j.id,
      title: j.title,
      status: j.status || "draft",
      postedDate: j.createdAt ? new Date(j.createdAt).toISOString().slice(0, 10) : "",
    }));

    res.json({ jobs });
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

    const jobSkills = await db.select().from(jobSkillsTable).where(eq(jobSkillsTable.jobId, id));

    let employer = null;
    if (job.employerId) {
      const [emp] = await db.select().from(employersTable).where(eq(employersTable.id, job.employerId));
      employer = emp || null;
    }

    res.json({
      ...job,
      assignedRecruiterName: job.assignedRecruiterId ? recruiterMap[job.assignedRecruiterId] ?? null : null,
      jobSkills,
      employer,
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
      basicInfo: ["title", "company", "employerId", "department", "location", "jobType", "workMode", "jobCategory", "jobSubcategory", "numberOfPositions", "salaryMin", "salaryMax", "salaryNegotiable", "assignedRecruiterId"],
      requirements: ["requiredSkills", "experienceMin", "experienceMax", "requiredEducation", "requiredDegree", "requiredSubjects", "requiredCertifications", "optionalCertifications", "applicationDeadline"],
      description: ["jobOverview", "description", "responsibilities", "requirements", "benefits"],
      settings: ["applicationDeadline", "status", "visibility", "autoCloseOnDeadline", "notes"],
    };

    const fields = allowedFields[section];
    if (!fields) return res.status(400).json({ error: "Invalid section" });

    for (const field of fields) {
      if (data[field] !== undefined) {
        if (field === "applicationDeadline") {
          updateData[field] = data[field] ? new Date(data[field]) : null;
        } else {
          updateData[field] = data[field];
        }
      }
    }

    if (data.joiningDate !== undefined) {
      updateData.joiningDate = data.joiningDate ? new Date(data.joiningDate) : null;
    }

    if (section === "basicInfo" && typeof data.title === "string" && data.title.trim()) {
      const [current] = await db.select({ title: publishedJobsTable.title, slug: publishedJobsTable.slug })
        .from(publishedJobsTable).where(eq(publishedJobsTable.id, id));
      if (current && (current.title !== data.title || !current.slug)) {
        updateData.slug = await generateUniqueJobSlug(data.title, id);
      }
    }

    const job = await updateAndReturn(publishedJobsTable, updateData, eq(publishedJobsTable.id, id));
    if (!job) return res.status(404).json({ error: "Job not found" });

    if (section === "requirements" && data.skillIds !== undefined) {
      await db.delete(jobSkillsTable).where(eq(jobSkillsTable.jobId, id));
      if (data.skillIds.length > 0) {
        const skillRows = await db.select({
          id: masterSkillsTable.id,
          name: masterSkillsTable.name,
          catName: masterSkillCategoriesTable.name,
          subName: masterSkillSubcategoriesTable.name,
        }).from(masterSkillsTable)
          .innerJoin(masterSkillCategoriesTable, eq(masterSkillsTable.categoryId, masterSkillCategoriesTable.id))
          .innerJoin(masterSkillSubcategoriesTable, eq(masterSkillsTable.subcategoryId, masterSkillSubcategoriesTable.id))
          .where(inArray(masterSkillsTable.id, data.skillIds));
        if (skillRows.length > 0) {
          await db.insert(jobSkillsTable).values(skillRows.map((s: any) => ({
            jobId: id,
            skillId: s.id,
            skillName: s.name,
            categoryName: s.catName,
            subcategoryName: s.subName,
          })));
        }
      }
    }

    logActivity("job", job.id, "updated", `Job "${job.title}" section "${section}" updated`, data.lastUpdatedById);
    res.json(job);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/jobs/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { skillIds, ...data } = req.body;
    data.applicationDeadline = data.applicationDeadline ? new Date(data.applicationDeadline) : null;
    data.joiningDate = data.joiningDate ? new Date(data.joiningDate) : null;
    data.updatedAt = new Date();

    if (typeof data.title === "string" && data.title.trim()) {
      const [current] = await db.select({ title: publishedJobsTable.title, slug: publishedJobsTable.slug })
        .from(publishedJobsTable).where(eq(publishedJobsTable.id, id));
      if (current && (current.title !== data.title || !current.slug)) {
        data.slug = await generateUniqueJobSlug(data.title, id);
      }
    }

    const job = await updateAndReturn(publishedJobsTable, data, eq(publishedJobsTable.id, id));
    if (!job) return res.status(404).json({ error: "Job not found" });

    if (skillIds !== undefined) {
      await db.delete(jobSkillsTable).where(eq(jobSkillsTable.jobId, id));
      if (skillIds.length > 0) {
        const skillRows = await db.select({
          id: masterSkillsTable.id,
          name: masterSkillsTable.name,
          catName: masterSkillCategoriesTable.name,
          subName: masterSkillSubcategoriesTable.name,
        }).from(masterSkillsTable)
          .innerJoin(masterSkillCategoriesTable, eq(masterSkillsTable.categoryId, masterSkillCategoriesTable.id))
          .innerJoin(masterSkillSubcategoriesTable, eq(masterSkillsTable.subcategoryId, masterSkillSubcategoriesTable.id))
          .where(inArray(masterSkillsTable.id, skillIds));
        if (skillRows.length > 0) {
          await db.insert(jobSkillsTable).values(skillRows.map((s: any) => ({
            jobId: id,
            skillId: s.id,
            skillName: s.name,
            categoryName: s.catName,
            subcategoryName: s.subName,
          })));
        }
      }
    }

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

    const { id: _id, slug: _slug, createdAt: _ca, updatedAt: _ua, ...rest } = original;
    const newTitle = `${rest.title} (Copy)`;
    const job = await withSlugRetry(newTitle, undefined, (slug) =>
      insertAndReturn(publishedJobsTable, {
        ...rest,
        title: newTitle,
        slug,
        status: "draft",
      }),
    );

    logActivity("job", job.id, "duplicated", `Job "${job.title}" duplicated from #${id}`);
    res.status(201).json(job);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/jobs/:id/status", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    if (!["draft", "open", "closed"].includes(status)) return res.status(400).json({ error: "Invalid status" });
    const job = await updateAndReturn(publishedJobsTable, { status, updatedAt: new Date() }, eq(publishedJobsTable.id, id));
    if (!job) return res.status(404).json({ error: "Job not found" });
    logActivity("job", job.id, "status_changed", `Job "${job.title}" status changed to ${status}`);
    res.json(job);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/jobs/:id/assign", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { recruiterId } = req.body;
    const job = await updateAndReturn(publishedJobsTable, { assignedRecruiterId: recruiterId, updatedAt: new Date() }, eq(publishedJobsTable.id, id));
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
        return getDegreeRank(b.degreeLevel) - getDegreeRank(a.degreeLevel);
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
    const app = await updateAndReturn(jobApplicationsTable, { status, updatedAt: new Date() }, eq(jobApplicationsTable.id, id));
    if (!app) return res.status(404).json({ error: "Application not found" });
    await db.update(candidateProfilesTable).set({ currentStage: status, updatedAt: new Date() }).where(eq(candidateProfilesTable.id, app.candidateId));
    logActivity("application", id, "status_changed", `Application #${id} status changed to ${status}`);

    const STAGE_EMAIL_MAP: Record<string, keyof typeof emailTemplates> = {
      shortlisted: "shortlisted",
      interview: "interviewed",
      offered: "offered",
      rejected: "rejected",
      hired: "hired",
    };
    const templateKey = STAGE_EMAIL_MAP[status];
    if (templateKey && typeof emailTemplates[templateKey] === "function") {
      const [candidate] = await db.select({ fullName: candidateProfilesTable.fullName, email: candidateProfilesTable.email }).from(candidateProfilesTable).where(eq(candidateProfilesTable.id, app.candidateId));
      const [job] = await db.select({ title: publishedJobsTable.title, company: publishedJobsTable.company }).from(publishedJobsTable).where(eq(publishedJobsTable.id, app.jobId));
      if (candidate?.email && job) {
        const tmpl = (emailTemplates[templateKey] as Function)({ first_name: candidate.fullName, job_title: job.title, company_name: job.company });
        sendTriggeredEmail(templateKey, { to: candidate.email, ...tmpl }).catch(() => {});
      }
    }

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

router.get("/candidates/filter-options", async (req, res) => {
  try {
    const allSkills = await db.select({ skillName: candidateSkillsTable.skillName, skillCategory: candidateSkillsTable.skillCategory }).from(candidateSkillsTable);
    const allEducation = await db.select({ degreeLevel: candidateEducationTable.degreeLevel, degreeTitle: candidateEducationTable.degreeTitle, majorSubjects: candidateEducationTable.majorSubjects }).from(candidateEducationTable);
    const allProfiles = await db.select({ city: candidateProfilesTable.city }).from(candidateProfilesTable);
    const allJobs = await db.select({ jobCategory: publishedJobsTable.jobCategory, jobSubcategory: publishedJobsTable.jobSubcategory }).from(publishedJobsTable);
    const categories = await db.select().from(jobCategoriesTable);
    const masterCategories = await db.select().from(masterSkillCategoriesTable).orderBy(masterSkillCategoriesTable.name);

    const skillNames = [...new Set(allSkills.map(s => s.skillName).filter(Boolean))].sort();
    const skillCategories = masterCategories.length > 0
      ? masterCategories.map(c => c.name)
      : [...new Set(allSkills.map(s => s.skillCategory).filter(Boolean))].sort();
    const subjects = [...new Set(allEducation.map(e => e.majorSubjects).filter(Boolean))].sort();
    const degreeNames = [...new Set(allEducation.map(e => e.degreeTitle).filter(Boolean))].sort();
    const degreeLevels = [...new Set(allEducation.map(e => e.degreeLevel).filter(Boolean))].sort();
    const cities = [...new Set(allProfiles.map(p => p.city).filter(Boolean))].sort();

    const jobCategories = [...new Set(allJobs.map(j => j.jobCategory).filter(Boolean))].sort();
    const jobSubcategories = [...new Set(allJobs.map(j => j.jobSubcategory).filter(Boolean))].sort();

    const parentCategories = categories.filter(c => !c.parentId);
    const subcategoryMap: Record<number, { id: number; name: string }[]> = {};
    categories.filter(c => c.parentId).forEach(c => {
      if (!subcategoryMap[c.parentId!]) subcategoryMap[c.parentId!] = [];
      subcategoryMap[c.parentId!].push({ id: c.id, name: c.name });
    });

    const categoryOptions = parentCategories.length > 0
      ? parentCategories.map(c => ({ value: c.name, label: c.name, subcategories: (subcategoryMap[c.id] || []).map(s => s.name) }))
      : jobCategories.map(c => ({ value: c, label: c, subcategories: [] as string[] }));

    const allSubcategories = parentCategories.length > 0
      ? categories.filter(c => c.parentId).map(c => c.name)
      : jobSubcategories;

    res.json({
      categories: categoryOptions,
      subcategories: [...new Set(allSubcategories)].sort(),
      skillCategories,
      skills: skillNames,
      subjects,
      degreeNames,
      degreeLevels,
      cities,
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/candidates", async (req, res) => {
  try {
    const { search, page = "1", limit = "20", sort, order, city, stage, status, degree, minCompletion, maxCompletion, fromDate, toDate,
      category, subcategory, skills: skillsFilter, subjects: subjectsFilter, degreeName, jobId, profileStatus: profileStatusFilter, skillBased: skillBasedFilter, gender: genderFilter,
      jobMode, selectedSkills, minApplications } = req.query as Record<string, string>;

    const allProfiles = await db.select().from(candidateProfilesTable).orderBy(desc(candidateProfilesTable.createdAt));
    const allInsights = await db.select().from(candidateProfileInsightsTable);
    const allSkills = await db.select().from(candidateSkillsTable);
    const allEducation = await db.select().from(candidateEducationTable);
    const allExperience = await db.select().from(candidateExperienceTable);
    const allApplications = await db.select().from(jobApplicationsTable);
    const allProjects = await db.select().from(candidateProjectsTable);
    const allCallCounts = await db.select({ candidateId: candidateCallLogsTable.candidateId, cnt: count() }).from(candidateCallLogsTable).groupBy(candidateCallLogsTable.candidateId);
    const callCountMap = new Map(allCallCounts.map(r => [r.candidateId, Number(r.cnt)]));

    const insightsMap = new Map(allInsights.map(i => [i.candidateId, i]));
    const projectsMap = new Map<number, any[]>();
    allProjects.forEach(p => { const arr = projectsMap.get(p.candidateId) || []; arr.push(p); projectsMap.set(p.candidateId, arr); });
    const skillsMap = new Map<number, any[]>();
    allSkills.forEach(s => { const arr = skillsMap.get(s.candidateId) || []; arr.push(s); skillsMap.set(s.candidateId, arr); });
    const educationMap = new Map<number, any[]>();
    allEducation.forEach(e => { const arr = educationMap.get(e.candidateId) || []; arr.push(e); educationMap.set(e.candidateId, arr); });
    const experienceMap = new Map<number, any[]>();
    allExperience.forEach(e => { const arr = experienceMap.get(e.candidateId) || []; arr.push(e); experienceMap.set(e.candidateId, arr); });
    const appsMap = new Map<number, any[]>();
    allApplications.forEach(a => { const arr = appsMap.get(a.candidateId) || []; arr.push(a); appsMap.set(a.candidateId, arr); });

    let candidates = allProfiles.map(c => {
      const insights = insightsMap.get(c.id);
      const skills = skillsMap.get(c.id) || [];
      const education = educationMap.get(c.id) || [];
      const experience = experienceMap.get(c.id) || [];
      const applications = appsMap.get(c.id) || [];
      const highestDegree = education.length > 0
        ? education.reduce((best: any, e: any) => {
            return getDegreeRank(e.degreeLevel) > getDegreeRank(best?.degreeLevel) ? e : best;
          }, education[0])
        : null;
      const totalExpYears = experience.reduce((sum: number, e: any) => {
        if (!e.startDate) return sum;
        const start = new Date(e.startDate);
        const end = e.currentlyWorking ? new Date() : e.endDate ? new Date(e.endDate) : new Date();
        return sum + Math.max(0, (end.getTime() - start.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
      }, 0);
      const latestApp = applications.length > 0 ? applications.sort((a: any, b: any) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime())[0] : null;

      return {
        id: c.id,
        fullName: c.fullName,
        email: c.email,
        phone: c.phone,
        city: c.city,
        profilePhotoUrl: c.profilePhotoUrl,
        profileStatus: c.profileStatus || "new",
        createdAt: c.createdAt,
        completionPercentage: insights?.completionPercentage ?? 0,
        matchScore: insights?.aiJobMatchScore ?? null,
        highestDegree: highestDegree?.degreeLevel || null,
        totalExperience: Math.round(totalExpYears * 10) / 10,
        skillsCount: skills.length,
        appliedJobsCount: applications.length,
        currentStage: ({ new: "applied", pending: "applied", reviewed: "applied", interviewed: "interview", recommended: "offered", interview_scheduled: "interview", interview_completed: "interview", evaluation: "interview", on_hold: "applied" } as Record<string, string>)[c.currentStage || latestApp?.status || "applied"] || c.currentStage || latestApp?.status || "applied",
        skillBased: c.skillBased || null,
        status: c.profileStatus || "new",
        gender: c.gender || null,
        portfolioWebsite: c.portfolioWebsite || null,
        portfolios: (projectsMap.get(c.id) || []).map((p: any) => ({
          id: p.id,
          title: p.projectTitle,
          type: p.projectType,
          role: p.roleInProject,
          tools: p.toolsTechnologies,
          description: p.description,
          link: p.projectLink || null,
        })),
        callCount: callCountMap.get(c.id) || 0,
      };
    });

    let suggestedJob: any = null;
    if (jobId) {
      const jid = parseInt(jobId);
      if (!isNaN(jid)) {
        if (jobMode === "suggested") {
          // Score ALL candidates against this job's required skills + experience.
          const [job] = await db.select().from(publishedJobsTable).where(eq(publishedJobsTable.id, jid));
          suggestedJob = job || null;
          const applicationStatusByCandidate = new Map<number, string>();
          allApplications.filter(a => a.jobId === jid).forEach(a => applicationStatusByCandidate.set(a.candidateId, a.status));
          // Tokenize job skills into normalized word sets so we match by shared words,
          // not loose substrings ("es" matching "Test" etc).
          const norm = (s: string) => String(s || "").toLowerCase().replace(/[^a-z0-9+#.\s]/g, " ").replace(/\s+/g, " ").trim();
          const tokens = (s: string) => new Set(norm(s).split(" ").filter(t => t.length >= 3));
          const stop = new Set(["and", "the", "for", "with", "skills", "skill", "knowledge", "experience", "ability", "able", "good", "strong"]);
          const skillsMatch = (jobSkill: string, candSkill: string): boolean => {
            const j = norm(jobSkill); const c = norm(candSkill);
            if (!j || !c) return false;
            if (j === c) return true;
            // Phrase containment for multi-word skills (e.g. "Social Media Marketing" ⊂ "Social Media Marketing Manager")
            if (j.length >= 4 && c.includes(j)) return true;
            if (c.length >= 4 && j.includes(c)) return true;
            // Otherwise require a shared meaningful word.
            const jt = tokens(j); const ct = tokens(c);
            for (const t of jt) { if (!stop.has(t) && ct.has(t)) return true; }
            return false;
          };

          const rawJobSkills: string[] = ((job?.requiredSkills as string[]) || []).filter(s => norm(String(s || "")).length > 0);
          // Caller may pass a comma-separated subset of skills to score against.
          // If absent, default to all of the job's required skills.
          const selected = (selectedSkills ?? "").split(",").map(s => s.trim()).filter(Boolean);
          const activeSkills = selected.length > 0
            ? rawJobSkills.filter(js => selected.some(sel => norm(sel) === norm(js)))
            : rawJobSkills;

          if (suggestedJob) {
            (suggestedJob as any).skillsForMatching = rawJobSkills;
          }

          candidates = candidates.map((c: any) => {
            const cSkillNames = (skillsMap.get(c.id) || []).map((sk: any) => sk.skillName).filter(Boolean);
            const matched = activeSkills.filter(js => cSkillNames.some((cs: string) => skillsMatch(js, cs)));
            const coverage = activeSkills.length > 0 ? matched.length / activeSkills.length : 0;
            const matchScore = Math.min(99, Math.round(coverage * 100));

            const appStatus = applicationStatusByCandidate.get(c.id);
            return {
              ...c,
              matchScore,
              matchedSkillsCount: matched.length,
              matchedSkills: matched,
              jobSkillsCount: activeSkills.length,
              hasApplied: !!appStatus,
              applicationStatus: appStatus || null,
            };
          });
          // Hide candidates with zero matched skills — they're noise in skill-only mode.
          if (activeSkills.length > 0) {
            candidates = candidates.filter((c: any) => (c.matchedSkillsCount ?? 0) > 0);
          }
        } else {
          const applicantIds = new Set(
            allApplications.filter(a => a.jobId === jid).map(a => a.candidateId)
          );
          candidates = candidates.filter(c => applicantIds.has(c.id));
        }
      }
    }

    if (search) {
      const s = search.toLowerCase();
      candidates = candidates.filter(c =>
        c.fullName.toLowerCase().includes(s) ||
        c.email.toLowerCase().includes(s) ||
        (c.phone && c.phone.includes(s)) ||
        (c.city && c.city.toLowerCase().includes(s)) ||
        (skillsMap.get(c.id) || []).some((sk: any) => sk.skillName?.toLowerCase().includes(s))
      );
    }
    if (city) candidates = candidates.filter(c => c.city?.toLowerCase().includes(city.toLowerCase()));
    if (stage && stage !== "all") candidates = candidates.filter(c => c.currentStage === stage);
    if (status && status !== "all") candidates = candidates.filter(c => c.status === status);
    if (profileStatusFilter && profileStatusFilter !== "all") candidates = candidates.filter(c => c.profileStatus === profileStatusFilter);
    if (skillBasedFilter && skillBasedFilter !== "all") candidates = candidates.filter(c => c.skillBased === skillBasedFilter);
    if (genderFilter && genderFilter !== "all") {
      if (genderFilter === "unspecified") {
        candidates = candidates.filter(c => !c.gender);
      } else {
        candidates = candidates.filter(c => c.gender?.toLowerCase() === genderFilter.toLowerCase());
      }
    }
    if (degree && degree !== "all") candidates = candidates.filter(c => c.highestDegree?.toLowerCase() === degree.toLowerCase());
    if (minCompletion) candidates = candidates.filter(c => c.completionPercentage >= parseInt(minCompletion));
    if (maxCompletion) candidates = candidates.filter(c => c.completionPercentage <= parseInt(maxCompletion));
    if (minApplications) {
      const n = parseInt(minApplications);
      if (!isNaN(n)) candidates = candidates.filter(c => (c.appliedJobsCount ?? 0) >= n);
    }
    if (fromDate) {
      const start = new Date(fromDate + "T00:00:00.000Z");
      candidates = candidates.filter(c => c.createdAt && new Date(c.createdAt) >= start);
    }
    if (toDate) {
      const end = new Date(toDate + "T23:59:59.999Z");
      candidates = candidates.filter(c => c.createdAt && new Date(c.createdAt) <= end);
    }

    if (skillsFilter) {
      const filterSkills = skillsFilter.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
      if (filterSkills.length > 0) {
        candidates = candidates.filter(c => {
          const cSkills = (skillsMap.get(c.id) || []).map((sk: any) => sk.skillName?.toLowerCase());
          return filterSkills.some(fs => cSkills.includes(fs));
        });
      }
    }
    if (subjectsFilter) {
      const filterSubjects = subjectsFilter.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
      if (filterSubjects.length > 0) {
        candidates = candidates.filter(c => {
          const cSubjects = (educationMap.get(c.id) || []).map((e: any) => e.majorSubjects?.toLowerCase()).filter(Boolean);
          return filterSubjects.some(fs => cSubjects.some((cs: string) => cs.includes(fs)));
        });
      }
    }
    if (degreeName) {
      const dn = degreeName.toLowerCase();
      candidates = candidates.filter(c => {
        const cDegrees = (educationMap.get(c.id) || []).map((e: any) => e.degreeTitle?.toLowerCase()).filter(Boolean);
        return cDegrees.some((d: string) => d.includes(dn));
      });
    }
    if (category) {
      const cat = category.toLowerCase();
      candidates = candidates.filter(c => {
        const cSkillCats = (skillsMap.get(c.id) || []).map((sk: any) => sk.skillCategory?.toLowerCase()).filter(Boolean);
        return cSkillCats.some((sc: string) => sc.includes(cat));
      });
    }
    if (subcategory) {
      const sub = subcategory.toLowerCase();
      candidates = candidates.filter(c => {
        const cSkillCats = (skillsMap.get(c.id) || []).map((sk: any) => sk.skillCategory?.toLowerCase()).filter(Boolean);
        return cSkillCats.some((sc: string) => sc.includes(sub));
      });
    }

    if (sort) {
      const dir = order === "asc" ? 1 : -1;
      candidates.sort((a: any, b: any) => {
        const av = a[sort] ?? "";
        const bv = b[sort] ?? "";
        if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
        return String(av).localeCompare(String(bv)) * dir;
      });
    }

    const pageNum = Math.max(1, parseInt(page));
    const lim = Math.min(100, Math.max(1, parseInt(limit)));
    const start = (pageNum - 1) * lim;
    const paginated = candidates.slice(start, start + lim);

    const nowUTC = new Date();
    const todayUTC = new Date(Date.UTC(nowUTC.getUTCFullYear(), nowUTC.getUTCMonth(), nowUTC.getUTCDate()));
    const thisWeekStart = new Date(todayUTC);
    thisWeekStart.setUTCDate(thisWeekStart.getUTCDate() - thisWeekStart.getUTCDay());
    const thisMonthStart = new Date(Date.UTC(nowUTC.getUTCFullYear(), nowUTC.getUTCMonth(), 1));

    const allCandidates = allProfiles;
    const joinedToday = allCandidates.filter(c => c.createdAt && new Date(c.createdAt) >= todayUTC).length;
    const joinedThisWeek = allCandidates.filter(c => c.createdAt && new Date(c.createdAt) >= thisWeekStart).length;
    const joinedThisMonth = allCandidates.filter(c => c.createdAt && new Date(c.createdAt) >= thisMonthStart).length;
    const verifiedCount = allCandidates.filter(c => c.profileStatus === "verified").length;
    const totalApplications = allApplications.length;
    const avgCompletion = allCandidates.length > 0
      ? Math.round(allCandidates.reduce((sum, c) => sum + (insightsMap.get(c.id)?.completionPercentage ?? 0), 0) / allCandidates.length)
      : 0;

    const maleCount = allCandidates.filter(c => c.gender?.toLowerCase() === "male").length;
    const femaleCount = allCandidates.filter(c => c.gender?.toLowerCase() === "female").length;
    const otherGenderCount = allCandidates.filter(c => c.gender && !["male", "female"].includes(c.gender.toLowerCase())).length;
    const unspecifiedGenderCount = allCandidates.filter(c => !c.gender).length;

    const stageNormalize = (s: string) => ({ new: "applied", pending: "applied", reviewed: "applied", interviewed: "interview", recommended: "offered", interview_scheduled: "interview", interview_completed: "interview", evaluation: "interview", on_hold: "applied" } as Record<string, string>)[s] || s;
    const stageCounts: Record<string, number> = {};
    allProfiles.forEach(c => {
      const raw = c.currentStage || "applied";
      const normalized = stageNormalize(raw);
      stageCounts[normalized] = (stageCounts[normalized] || 0) + 1;
    });

    res.json({
      candidates: paginated,
      total: candidates.length,
      page: pageNum,
      totalPages: Math.ceil(candidates.length / lim),
      suggestedJob: suggestedJob ? {
        id: suggestedJob.id,
        title: suggestedJob.title,
        requiredSkills: (suggestedJob as any).skillsForMatching ?? suggestedJob.requiredSkills ?? [],
      } : null,
      stats: {
        totalCandidates: allCandidates.length,
        joinedToday,
        joinedThisWeek,
        joinedThisMonth,
        verifiedCount,
        totalApplications,
        avgCompletion,
        maleCount,
        femaleCount,
        otherGenderCount,
        unspecifiedGenderCount,
        stageCounts,
      },
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/candidates/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [profile] = await db.select().from(candidateProfilesTable).where(eq(candidateProfilesTable.id, id));
    if (!profile) return res.status(404).json({ error: "Candidate not found" });

    const education = await db.select().from(candidateEducationTable).where(eq(candidateEducationTable.candidateId, id));
    const experience = await db.select().from(candidateExperienceTable).where(eq(candidateExperienceTable.candidateId, id));
    const skills = await db.select().from(candidateSkillsTable).where(eq(candidateSkillsTable.candidateId, id));
    const certifications = await db.select().from(candidateCertificationsTable).where(eq(candidateCertificationsTable.candidateId, id));
    const projects = await db.select().from(candidateProjectsTable).where(eq(candidateProjectsTable.candidateId, id));
    const strengths = await db.select().from(candidateStrengthsTable).where(eq(candidateStrengthsTable.candidateId, id));
    const [preferences] = await db.select().from(candidateJobPreferencesTable).where(eq(candidateJobPreferencesTable.candidateId, id));
    const [insights] = await db.select().from(candidateProfileInsightsTable).where(eq(candidateProfileInsightsTable.candidateId, id));
    const documents = await db.select().from(candidateDocumentsTable).where(eq(candidateDocumentsTable.candidateId, id));
    const [privacy] = await db.select().from(candidatePrivacySettingsTable).where(eq(candidatePrivacySettingsTable.candidateId, id));

    const applications = await db.select().from(jobApplicationsTable).where(eq(jobApplicationsTable.candidateId, id)).orderBy(desc(jobApplicationsTable.appliedAt));
    const jobIds = applications.map(a => a.jobId);
    let appliedJobs: any[] = [];
    if (jobIds.length > 0) {
      const jobs = await db.select().from(publishedJobsTable).where(inArray(publishedJobsTable.id, jobIds));
      appliedJobs = applications.map(app => {
        const job = jobs.find(j => j.id === app.jobId);
        return {
          applicationId: app.id,
          jobId: app.jobId,
          jobTitle: job?.title || "Unknown",
          company: job?.company || "",
          status: app.status,
          appliedAt: app.appliedAt,
          interviewDate: app.interviewDate,
          recruiterNotes: app.recruiterNotes,
          coverLetter: app.coverLetter,
        };
      });
    }

    res.json({
      profile: {
        id: profile.id,
        fullName: profile.fullName,
        email: profile.email,
        phone: profile.phone,
        cnic: profile.cnic,
        dateOfBirth: profile.dateOfBirth,
        gender: profile.gender,
        country: profile.country,
        state: profile.state,
        city: profile.city,
        area: profile.area,
        currentAddress: profile.currentAddress,
        socialProfile: profile.socialProfile,
        portfolioWebsite: profile.portfolioWebsite,
        professionalSummary: profile.professionalSummary,
        professionalOverview: profile.professionalOverview,
        profilePhotoUrl: profile.profilePhotoUrl,
        profileStatus: profile.profileStatus,
        blacklistReason: profile.blacklistReason || "",
        blacklistedAt: profile.blacklistedAt,
        blacklistedBy: profile.blacklistedBy || "",
        adminNotes: profile.adminNotes || "",
        adminAreasOfStrength: profile.adminAreasOfStrength || strengths.filter(s => s.type === "strength").map(s => s.title).join(", "),
        adminAreasOfImprovement: profile.adminAreasOfImprovement || strengths.filter(s => s.type === "improvement").map(s => s.title).join(", "),
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt,
      },
      education,
      experience,
      skills,
      certifications,
      projects,
      strengths,
      preferences,
      insights,
      documents,
      privacy,
      appliedJobs,
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/candidates/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [profile] = await db.select().from(candidateProfilesTable).where(eq(candidateProfilesTable.id, id));
    if (!profile) return res.status(404).json({ error: "Candidate not found" });
    await db.delete(candidateProfilesTable).where(eq(candidateProfilesTable.id, id));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/candidates/:id/stage", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { stage, applicationId } = req.body;
    await db.update(candidateProfilesTable).set({ currentStage: stage, updatedAt: new Date() }).where(eq(candidateProfilesTable.id, id));
    if (applicationId) {
      await db.update(jobApplicationsTable).set({ status: stage, updatedAt: new Date() }).where(eq(jobApplicationsTable.id, applicationId));
    } else {
      const apps = await db.select().from(jobApplicationsTable).where(eq(jobApplicationsTable.candidateId, id)).orderBy(desc(jobApplicationsTable.appliedAt));
      if (apps.length > 0) {
        await db.update(jobApplicationsTable).set({ status: stage, updatedAt: new Date() }).where(eq(jobApplicationsTable.id, apps[0].id));
      }
    }
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/candidates/:id/profile-status", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { profileStatus, blacklistReason } = req.body;
    const validStatuses = ["new", "reviewed", "verified", "blacklisted"];
    if (!validStatuses.includes(profileStatus)) return res.status(400).json({ error: "Invalid profile status" });
    const updateData: any = { profileStatus, updatedAt: new Date() };
    if (profileStatus === "blacklisted") {
      const reason = (blacklistReason || "").toString().trim();
      if (!reason) return res.status(400).json({ error: "Blacklist reason is required" });
      updateData.blacklistReason = reason;
      updateData.blacklistedAt = new Date();
      updateData.blacklistedBy = (req as any).adminUser?.email || (req as any).adminUser?.fullName || "admin";
    } else {
      updateData.blacklistReason = null;
      updateData.blacklistedAt = null;
      updateData.blacklistedBy = null;
    }
    await db.update(candidateProfilesTable).set(updateData).where(eq(candidateProfilesTable.id, id));
    const detail = profileStatus === "blacklisted"
      ? `Profile blacklisted — reason: ${updateData.blacklistReason}`
      : `Profile status changed to ${profileStatus}`;
    logActivity("candidate", id, "profile_status_updated", detail);
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/candidates/:id/blacklist-reason", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { blacklistReason } = req.body;
    const reason = (blacklistReason || "").toString().trim();
    if (!reason) return res.status(400).json({ error: "Reason is required" });
    await db.update(candidateProfilesTable).set({
      blacklistReason: reason,
      blacklistedAt: new Date(),
      blacklistedBy: (req as any).admin?.email || (req as any).admin?.fullName || "admin",
      updatedAt: new Date(),
    }).where(eq(candidateProfilesTable.id, id));
    logActivity("candidate", id, "blacklist_reason_updated", `Blacklist reason updated: ${reason}`);
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/candidates/:id/skill-based", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { skillBased } = req.body;
    const validValues = ["blue_collar", "grey_collar", "white_collar", "new_collar", null];
    if (!validValues.includes(skillBased)) return res.status(400).json({ error: "Invalid skill based value" });
    await db.update(candidateProfilesTable).set({ skillBased, updatedAt: new Date() }).where(eq(candidateProfilesTable.id, id));
    logActivity("candidate", id, "skill_based_updated", `Skill classification changed to ${skillBased || "unset"}`);
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/candidates/:id/admin-notes", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { adminNotes, adminAreasOfStrength, adminAreasOfImprovement } = req.body;
    await db.update(candidateProfilesTable)
      .set({
        adminNotes: adminNotes ?? null,
        adminAreasOfStrength: adminAreasOfStrength ?? null,
        adminAreasOfImprovement: adminAreasOfImprovement ?? null,
        updatedAt: new Date(),
      })
      .where(eq(candidateProfilesTable.id, id));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/candidates/:id/call-logs", adminAuth, async (req, res) => {
  try {
    const candidateId = parseInt(req.params.id);
    const logs = await db.select().from(candidateCallLogsTable)
      .where(eq(candidateCallLogsTable.candidateId, candidateId))
      .orderBy(desc(candidateCallLogsTable.callDate));
    res.json(logs);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/candidates/:id/call-logs", adminAuth, async (req, res) => {
  try {
    const candidateId = parseInt(req.params.id);
    const { callDate, duration, outcome, notes, nextCallDate, nextCallNotes, calledBy } = req.body;
    const [log] = await db.insert(candidateCallLogsTable).values({
      candidateId,
      callDate: callDate ? new Date(callDate) : new Date(),
      duration: duration || null,
      outcome: outcome || null,
      notes: notes || null,
      nextCallDate: nextCallDate ? new Date(nextCallDate) : null,
      nextCallNotes: nextCallNotes || null,
      calledBy: calledBy || null,
    }).returning();
    res.json(log);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/call-logs/:logId", adminAuth, async (req, res) => {
  try {
    const logId = parseInt(req.params.logId);
    const { callDate, duration, outcome, notes, nextCallDate, nextCallNotes, calledBy } = req.body;
    const [log] = await db.update(candidateCallLogsTable)
      .set({
        callDate: callDate ? new Date(callDate) : undefined,
        duration: duration || null,
        outcome: outcome || null,
        notes: notes || null,
        nextCallDate: nextCallDate ? new Date(nextCallDate) : null,
        nextCallNotes: nextCallNotes || null,
        calledBy: calledBy || null,
      })
      .where(eq(candidateCallLogsTable.id, logId))
      .returning();
    res.json(log);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/call-logs/:logId", adminAuth, async (req, res) => {
  try {
    const logId = parseInt(req.params.logId);
    await db.delete(candidateCallLogsTable).where(eq(candidateCallLogsTable.id, logId));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/candidates/bulk-action", async (req, res) => {
  try {
    const { candidateIds, action, stage } = req.body;
    if (!candidateIds?.length) return res.status(400).json({ error: "No candidates selected" });

    if (action === "delete") {
      await db.delete(candidateProfilesTable).where(inArray(candidateProfilesTable.id, candidateIds));
    } else if (action === "updateStage" && stage) {
      await db.update(candidateProfilesTable).set({ currentStage: stage, updatedAt: new Date() }).where(inArray(candidateProfilesTable.id, candidateIds));
      for (const cid of candidateIds) {
        const apps = await db.select().from(jobApplicationsTable).where(eq(jobApplicationsTable.candidateId, cid)).orderBy(desc(jobApplicationsTable.appliedAt));
        if (apps.length > 0) {
          await db.update(jobApplicationsTable).set({ status: stage, updatedAt: new Date() }).where(eq(jobApplicationsTable.id, apps[0].id));
        }
      }
    } else {
      return res.status(400).json({ error: "Invalid action" });
    }
    res.json({ success: true, affected: candidateIds.length });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// ═══════════════════════════════════════════════════════════════════════════
// INTERVIEW EVALUATION MODULE
// ═══════════════════════════════════════════════════════════════════════════

router.get("/candidates/:id/eval-prefill", async (req, res) => {
  try {
    const candidateId = parseInt(req.params.id);
    const [profile] = await db.select().from(candidateProfilesTable).where(eq(candidateProfilesTable.id, candidateId));
    if (!profile) return res.status(404).json({ error: "Candidate not found" });

    const [preferences] = await db.select().from(candidateJobPreferencesTable).where(eq(candidateJobPreferencesTable.candidateId, candidateId));
    const experience = await db.select().from(candidateExperienceTable).where(eq(candidateExperienceTable.candidateId, candidateId)).orderBy(desc(candidateExperienceTable.createdAt));
    const strengths = await db.select().from(candidateStrengthsTable).where(eq(candidateStrengthsTable.candidateId, candidateId));

    const latestExp = experience[0];
    const currentJobStatus = latestExp?.currentlyWorking ? "Currently Employed" : experience.length > 0 ? "Not Currently Employed" : "No Experience";
    const lastDrawnSalary = latestExp?.lastDrawnSalary || "";
    const salaryExpectation = preferences?.expectedSalary || "";
    const whenCanJoin = preferences?.availableToJoin || preferences?.availability || "";
    const areasOfStrength = strengths.filter(s => s.type === "strength").map(s => s.title).join(", ");
    const areasOfImprovement = strengths.filter(s => s.type === "improvement").map(s => s.title).join(", ");

    res.json({
      currentJobStatus,
      lastDrawnSalary,
      salaryExpectation,
      whenCanJoin,
      areasOfStrength,
      areasOfImprovement,
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/jobs/:jobId/evaluations", async (req, res) => {
  try {
    const jobId = parseInt(req.params.jobId);
    const evals = await db.select().from(interviewEvaluationsTable)
      .where(eq(interviewEvaluationsTable.jobId, jobId))
      .orderBy(desc(interviewEvaluationsTable.createdAt));

    const evalsByCandidate: Record<number, any> = {};
    for (const ev of evals) {
      if (!evalsByCandidate[ev.candidateId]) {
        evalsByCandidate[ev.candidateId] = {
          latestRound: ev.interviewRound,
          overallRating: ev.overallRating,
          finalDecision: ev.finalDecision,
          interviewerName: ev.interviewerName,
          lastEvaluatedDate: ev.updatedAt || ev.createdAt,
          totalRounds: 0,
        };
      }
      evalsByCandidate[ev.candidateId].totalRounds++;
    }

    res.json({ evaluations: evals, summary: evalsByCandidate });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/evaluations/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [ev] = await db.select().from(interviewEvaluationsTable).where(eq(interviewEvaluationsTable.id, id));
    if (!ev) return res.status(404).json({ error: "Evaluation not found" });
    res.json(ev);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/evaluations/candidate/:candidateId/job/:jobId", async (req, res) => {
  try {
    const candidateId = parseInt(req.params.candidateId);
    const jobId = parseInt(req.params.jobId);
    const evals = await db.select().from(interviewEvaluationsTable)
      .where(and(eq(interviewEvaluationsTable.candidateId, candidateId), eq(interviewEvaluationsTable.jobId, jobId)))
      .orderBy(desc(interviewEvaluationsTable.interviewRound));
    res.json({ evaluations: evals });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/evaluations", async (req, res) => {
  try {
    const {
      candidateId, jobId, applicationId, interviewDate, interviewRound, interviewType,
      interviewerName, generalNotes, profileInsights, skillsEvaluation, candidateSkillsEvaluation,
      otherEvaluation, redFlags, redFlagOther, overallRating, finalDecision,
    } = req.body;

    if (!candidateId || !jobId || !interviewDate || !interviewerName) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const ev = await insertAndReturn(interviewEvaluationsTable, {
      candidateId, jobId, applicationId: applicationId || null,
      interviewDate, interviewRound: interviewRound || 1,
      interviewType: interviewType || "physical",
      interviewerName, generalNotes: generalNotes || null,
      profileInsights: profileInsights || {},
      skillsEvaluation: skillsEvaluation || [],
      candidateSkillsEvaluation: candidateSkillsEvaluation || [],
      otherEvaluation: otherEvaluation || [],
      redFlags: redFlags || [],
      redFlagOther: redFlagOther || null,
      overallRating: overallRating || null,
      finalDecision: finalDecision || null,
    });

    logActivity("evaluation", ev.id, "created", `Interview evaluation created for candidate ${candidateId} - Round ${interviewRound || 1}`, undefined, interviewerName);

    const DECISION_STAGE_MAP: Record<string, string> = { reject: "rejected", hire: "hired", recommended: "offered", next_interview: "interview" };
    const mappedStage = DECISION_STAGE_MAP[finalDecision];
    if (mappedStage && (applicationId || ev.applicationId)) {
      const appId = applicationId || ev.applicationId;
      await db.update(jobApplicationsTable).set({ status: mappedStage, updatedAt: new Date() }).where(eq(jobApplicationsTable.id, appId));
      await db.update(candidateProfilesTable).set({ currentStage: mappedStage, updatedAt: new Date() }).where(eq(candidateProfilesTable.id, candidateId));

      const STAGE_EMAIL_MAP: Record<string, keyof typeof emailTemplates> = { offered: "offered", rejected: "rejected", hired: "hired" };
      const evalTriggerMap: Record<string, string> = { reject: "eval_reject", hire: "eval_hire", recommended: "eval_recommended" };
      const tmplKey = STAGE_EMAIL_MAP[mappedStage];
      if (tmplKey && typeof emailTemplates[tmplKey] === "function") {
        const [cand] = await db.select({ fullName: candidateProfilesTable.fullName, email: candidateProfilesTable.email }).from(candidateProfilesTable).where(eq(candidateProfilesTable.id, candidateId));
        const [j] = await db.select({ title: publishedJobsTable.title, company: publishedJobsTable.company }).from(publishedJobsTable).where(eq(publishedJobsTable.id, jobId));
        if (cand?.email && j) {
          const tmpl = (emailTemplates[tmplKey] as Function)({ first_name: cand.fullName, job_title: j.title, company_name: j.company });
          const triggerKey = evalTriggerMap[finalDecision] || mappedStage;
          sendTriggeredEmail(triggerKey, { to: cand.email, ...tmpl }).catch(() => {});
        }
      }
    }

    res.json(ev);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// ─── Interview Reports: aggregated evaluations + stats with filters ──────────
router.get("/reports/interviews", async (req, res) => {
  try {
    const jobId = req.query.jobId ? parseInt(req.query.jobId as string) : null;
    const decision = req.query.decision as string;
    const rating = req.query.rating as string;
    const interviewer = req.query.interviewer as string;
    const interviewType = req.query.interviewType as string;
    const fromDate = req.query.fromDate as string;
    const toDate = req.query.toDate as string;

    const rows = await db.select({
      id: interviewEvaluationsTable.id,
      candidateId: interviewEvaluationsTable.candidateId,
      jobId: interviewEvaluationsTable.jobId,
      interviewDate: interviewEvaluationsTable.interviewDate,
      interviewRound: interviewEvaluationsTable.interviewRound,
      interviewType: interviewEvaluationsTable.interviewType,
      interviewerName: interviewEvaluationsTable.interviewerName,
      overallRating: interviewEvaluationsTable.overallRating,
      finalDecision: interviewEvaluationsTable.finalDecision,
      generalNotes: interviewEvaluationsTable.generalNotes,
      redFlags: interviewEvaluationsTable.redFlags,
      createdAt: interviewEvaluationsTable.createdAt,
      candidateName: candidateProfilesTable.fullName,
      candidateEmail: candidateProfilesTable.email,
      jobTitle: publishedJobsTable.title,
      jobCompany: publishedJobsTable.company,
      jobLocation: publishedJobsTable.location,
    })
      .from(interviewEvaluationsTable)
      .leftJoin(candidateProfilesTable, eq(candidateProfilesTable.id, interviewEvaluationsTable.candidateId))
      .leftJoin(publishedJobsTable, eq(publishedJobsTable.id, interviewEvaluationsTable.jobId))
      .orderBy(desc(interviewEvaluationsTable.createdAt));

    let evals = rows;
    if (jobId) evals = evals.filter(e => e.jobId === jobId);
    if (decision) evals = evals.filter(e => e.finalDecision === decision);
    if (rating) evals = evals.filter(e => e.overallRating === rating);
    if (interviewer) evals = evals.filter(e => (e.interviewerName || "").toLowerCase().includes(interviewer.toLowerCase()));
    if (interviewType) evals = evals.filter(e => e.interviewType === interviewType);
    if (fromDate) evals = evals.filter(e => e.interviewDate >= fromDate);
    if (toDate) evals = evals.filter(e => e.interviewDate <= toDate);

    const ratingCounts: Record<string, number> = { excellent: 0, strong: 0, good: 0, average: 0, poor: 0 };
    const decisionCounts: Record<string, number> = { hire: 0, recommended: 0, next_interview: 0, hold: 0, reject: 0 };
    const typeCounts: Record<string, number> = {};
    const jobCounts: Record<string, { jobId: number; jobTitle: string; total: number; hired: number; rejected: number }> = {};
    const interviewerCounts: Record<string, { name: string; total: number; hired: number; rejected: number }> = {};
    const monthlyTrend: Record<string, { month: string; total: number; hired: number; rejected: number }> = {};
    const uniqueCandidates = new Set<number>();

    for (const ev of evals) {
      uniqueCandidates.add(ev.candidateId);
      if (ev.overallRating && ratingCounts[ev.overallRating] !== undefined) ratingCounts[ev.overallRating]++;
      if (ev.finalDecision && decisionCounts[ev.finalDecision] !== undefined) decisionCounts[ev.finalDecision]++;
      if (ev.interviewType) typeCounts[ev.interviewType] = (typeCounts[ev.interviewType] || 0) + 1;

      const jobKey = String(ev.jobId);
      if (!jobCounts[jobKey]) jobCounts[jobKey] = { jobId: ev.jobId, jobTitle: ev.jobTitle || `Job #${ev.jobId}`, total: 0, hired: 0, rejected: 0 };
      jobCounts[jobKey].total++;
      if (ev.finalDecision === "hire") jobCounts[jobKey].hired++;
      if (ev.finalDecision === "reject") jobCounts[jobKey].rejected++;

      const intKey = (ev.interviewerName || "Unknown").trim();
      if (!interviewerCounts[intKey]) interviewerCounts[intKey] = { name: intKey, total: 0, hired: 0, rejected: 0 };
      interviewerCounts[intKey].total++;
      if (ev.finalDecision === "hire") interviewerCounts[intKey].hired++;
      if (ev.finalDecision === "reject") interviewerCounts[intKey].rejected++;

      if (ev.interviewDate) {
        const month = ev.interviewDate.substring(0, 7);
        if (!monthlyTrend[month]) monthlyTrend[month] = { month, total: 0, hired: 0, rejected: 0 };
        monthlyTrend[month].total++;
        if (ev.finalDecision === "hire") monthlyTrend[month].hired++;
        if (ev.finalDecision === "reject") monthlyTrend[month].rejected++;
      }
    }

    const totalEvals = evals.length;
    const decisionsMade = decisionCounts.hire + decisionCounts.recommended + decisionCounts.reject + decisionCounts.hold;
    const hireRate = decisionsMade > 0 ? Math.round(((decisionCounts.hire + decisionCounts.recommended) / decisionsMade) * 100) : 0;
    const rejectRate = decisionsMade > 0 ? Math.round((decisionCounts.reject / decisionsMade) * 100) : 0;
    const pending = totalEvals - decisionsMade;

    const ratingScore: Record<string, number> = { poor: 1, average: 2, good: 3, strong: 4, excellent: 5 };
    let ratingTotal = 0, ratingN = 0;
    for (const ev of evals) {
      if (ev.overallRating && ratingScore[ev.overallRating]) {
        ratingTotal += ratingScore[ev.overallRating];
        ratingN++;
      }
    }
    const avgRating = ratingN > 0 ? +(ratingTotal / ratingN).toFixed(2) : 0;

    res.json({
      evaluations: evals,
      stats: {
        totalEvaluations: totalEvals,
        uniqueCandidates: uniqueCandidates.size,
        decisionsMade,
        pending,
        hireRate,
        rejectRate,
        avgRating,
        avgRatingLabel: avgRating >= 4.5 ? "Excellent" : avgRating >= 3.5 ? "Strong" : avgRating >= 2.5 ? "Good" : avgRating >= 1.5 ? "Average" : avgRating > 0 ? "Poor" : "—",
      },
      charts: {
        ratingCounts,
        decisionCounts,
        typeCounts,
        topJobs: Object.values(jobCounts).sort((a, b) => b.total - a.total).slice(0, 10),
        topInterviewers: Object.values(interviewerCounts).sort((a, b) => b.total - a.total).slice(0, 10),
        monthlyTrend: Object.values(monthlyTrend).sort((a, b) => a.month.localeCompare(b.month)),
      },
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/evaluations/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const {
      interviewDate, interviewRound, interviewType, interviewerName, generalNotes,
      profileInsights, skillsEvaluation, candidateSkillsEvaluation, otherEvaluation,
      redFlags, redFlagOther, overallRating, finalDecision,
    } = req.body;

    const updates: any = { updatedAt: new Date() };
    if (interviewDate !== undefined) updates.interviewDate = interviewDate;
    if (interviewRound !== undefined) updates.interviewRound = interviewRound;
    if (interviewType !== undefined) updates.interviewType = interviewType;
    if (interviewerName !== undefined) updates.interviewerName = interviewerName;
    if (generalNotes !== undefined) updates.generalNotes = generalNotes;
    if (profileInsights !== undefined) updates.profileInsights = profileInsights;
    if (skillsEvaluation !== undefined) updates.skillsEvaluation = skillsEvaluation;
    if (candidateSkillsEvaluation !== undefined) updates.candidateSkillsEvaluation = candidateSkillsEvaluation;
    if (otherEvaluation !== undefined) updates.otherEvaluation = otherEvaluation;
    if (redFlags !== undefined) updates.redFlags = redFlags;
    if (redFlagOther !== undefined) updates.redFlagOther = redFlagOther;
    if (overallRating !== undefined) updates.overallRating = overallRating;
    if (finalDecision !== undefined) updates.finalDecision = finalDecision;

    const ev = await updateAndReturn(interviewEvaluationsTable, updates, eq(interviewEvaluationsTable.id, id));
    if (!ev) return res.status(404).json({ error: "Evaluation not found" });

    if (finalDecision) {
      const DECISION_STAGE_MAP: Record<string, string> = { reject: "rejected", hire: "hired", recommended: "offered", next_interview: "interview" };
      const mappedStage = DECISION_STAGE_MAP[finalDecision];
      if (mappedStage && ev.applicationId) {
        await db.update(jobApplicationsTable).set({ status: mappedStage, updatedAt: new Date() }).where(eq(jobApplicationsTable.id, ev.applicationId));
        await db.update(candidateProfilesTable).set({ currentStage: mappedStage, updatedAt: new Date() }).where(eq(candidateProfilesTable.id, ev.candidateId));

        const STAGE_EMAIL_MAP: Record<string, keyof typeof emailTemplates> = { offered: "offered", rejected: "rejected", hired: "hired" };
        const evalTriggerMap: Record<string, string> = { reject: "eval_reject", hire: "eval_hire", recommended: "eval_recommended" };
        const tmplKey = STAGE_EMAIL_MAP[mappedStage];
        if (tmplKey && typeof emailTemplates[tmplKey] === "function") {
          const [cand] = await db.select({ fullName: candidateProfilesTable.fullName, email: candidateProfilesTable.email }).from(candidateProfilesTable).where(eq(candidateProfilesTable.id, ev.candidateId));
          const [j] = await db.select({ title: publishedJobsTable.title, company: publishedJobsTable.company }).from(publishedJobsTable).where(eq(publishedJobsTable.id, ev.jobId));
          if (cand?.email && j) {
            const tmpl = (emailTemplates[tmplKey] as Function)({ first_name: cand.fullName, job_title: j.title, company_name: j.company });
            const triggerKey = evalTriggerMap[finalDecision] || mappedStage;
            sendTriggeredEmail(triggerKey, { to: cand.email, ...tmpl }).catch(() => {});
          }
        }
      }
    }

    res.json(ev);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// ═══════════════════════════════════════════════════════════════════════════
// SKILLS MANAGEMENT MODULE
// ═══════════════════════════════════════════════════════════════════════════

router.get("/skills/all", async (req, res) => {
  try {
    const { search, categoryId, subcategoryId } = req.query;
    const conditions: any[] = [];
    if (categoryId) conditions.push(eq(masterSkillsTable.categoryId, Number(categoryId)));
    if (subcategoryId) conditions.push(eq(masterSkillsTable.subcategoryId, Number(subcategoryId)));
    if (search) conditions.push(like(masterSkillsTable.name, `%${search}%`));

    const skills = await db
      .select({
        id: masterSkillsTable.id,
        name: masterSkillsTable.name,
        categoryId: masterSkillsTable.categoryId,
        subcategoryId: masterSkillsTable.subcategoryId,
        categoryName: masterSkillCategoriesTable.name,
        subcategoryName: masterSkillSubcategoriesTable.name,
        createdAt: masterSkillsTable.createdAt,
      })
      .from(masterSkillsTable)
      .leftJoin(masterSkillCategoriesTable, eq(masterSkillsTable.categoryId, masterSkillCategoriesTable.id))
      .leftJoin(masterSkillSubcategoriesTable, eq(masterSkillsTable.subcategoryId, masterSkillSubcategoriesTable.id))
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(asc(masterSkillCategoriesTable.name), asc(masterSkillSubcategoriesTable.name), asc(masterSkillsTable.name));

    res.json(skills);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/skills/categories", async (_req, res) => {
  try {
    const cats = await db.select().from(masterSkillCategoriesTable).orderBy(asc(masterSkillCategoriesTable.name));
    res.json(cats);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/skills/subcategories", async (req, res) => {
  try {
    const { categoryId } = req.query;
    const conditions: any[] = [];
    if (categoryId) conditions.push(eq(masterSkillSubcategoriesTable.categoryId, Number(categoryId)));
    const subs = await db
      .select({
        id: masterSkillSubcategoriesTable.id,
        categoryId: masterSkillSubcategoriesTable.categoryId,
        name: masterSkillSubcategoriesTable.name,
        categoryName: masterSkillCategoriesTable.name,
        createdAt: masterSkillSubcategoriesTable.createdAt,
      })
      .from(masterSkillSubcategoriesTable)
      .leftJoin(masterSkillCategoriesTable, eq(masterSkillSubcategoriesTable.categoryId, masterSkillCategoriesTable.id))
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(asc(masterSkillCategoriesTable.name), asc(masterSkillSubcategoriesTable.name));
    res.json(subs);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/skills/categories", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Name is required" });
    const cat = await insertAndReturn(masterSkillCategoriesTable, { name: name.trim() });
    res.json(cat);
  } catch (e: any) {
    if (e?.constraint || e?.code === "23505") return res.status(409).json({ error: "Category already exists" });
    console.error(e); res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/skills/categories/:id", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Name is required" });
    const cat = await updateAndReturn(masterSkillCategoriesTable, { name: name.trim() }, eq(masterSkillCategoriesTable.id, Number(req.params.id)));
    if (!cat) return res.status(404).json({ error: "Not found" });
    res.json(cat);
  } catch (e: any) {
    if (e?.constraint || e?.code === "23505") return res.status(409).json({ error: "Category name already exists" });
    console.error(e); res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/skills/categories/:id", async (req, res) => {
  try {
    await db.delete(masterSkillCategoriesTable).where(eq(masterSkillCategoriesTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/skills/subcategories", async (req, res) => {
  try {
    const { name, categoryId } = req.body;
    if (!name?.trim() || !categoryId) return res.status(400).json({ error: "Name and categoryId required" });
    const sub = await insertAndReturn(masterSkillSubcategoriesTable, { name: name.trim(), categoryId: Number(categoryId) });
    res.json(sub);
  } catch (e: any) {
    if (e?.constraint || e?.code === "23505") return res.status(409).json({ error: "Subcategory already exists" });
    console.error(e); res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/skills/subcategories/:id", async (req, res) => {
  try {
    const { name, categoryId } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Name is required" });
    const updates: any = { name: name.trim() };
    if (categoryId) updates.categoryId = Number(categoryId);
    const sub = await updateAndReturn(masterSkillSubcategoriesTable, updates, eq(masterSkillSubcategoriesTable.id, Number(req.params.id)));
    if (!sub) return res.status(404).json({ error: "Not found" });
    res.json(sub);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/skills/subcategories/:id", async (req, res) => {
  try {
    await db.delete(masterSkillSubcategoriesTable).where(eq(masterSkillSubcategoriesTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/skills", async (req, res) => {
  try {
    const { name, categoryId, subcategoryId } = req.body;
    if (!name?.trim() || !categoryId || !subcategoryId) return res.status(400).json({ error: "Name, categoryId, and subcategoryId required" });
    const [sub] = await db.select().from(masterSkillSubcategoriesTable).where(eq(masterSkillSubcategoriesTable.id, Number(subcategoryId)));
    if (!sub || sub.categoryId !== Number(categoryId)) return res.status(400).json({ error: "Subcategory does not belong to the selected category" });
    const skill = await insertAndReturn(masterSkillsTable, { name: name.trim(), categoryId: Number(categoryId), subcategoryId: Number(subcategoryId) });
    res.json(skill);
  } catch (e: any) {
    if (e?.constraint || e?.code === "23505") return res.status(409).json({ error: "Skill already exists in this subcategory" });
    console.error(e); res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/skills/:id", async (req, res) => {
  try {
    const { name, categoryId, subcategoryId } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Name is required" });
    if (categoryId && subcategoryId) {
      const [sub] = await db.select().from(masterSkillSubcategoriesTable).where(eq(masterSkillSubcategoriesTable.id, Number(subcategoryId)));
      if (!sub || sub.categoryId !== Number(categoryId)) return res.status(400).json({ error: "Subcategory does not belong to the selected category" });
    }
    const updates: any = { name: name.trim() };
    if (categoryId) updates.categoryId = Number(categoryId);
    if (subcategoryId) updates.subcategoryId = Number(subcategoryId);
    const skill = await updateAndReturn(masterSkillsTable, updates, eq(masterSkillsTable.id, Number(req.params.id)));
    if (!skill) return res.status(404).json({ error: "Not found" });
    res.json(skill);
  } catch (e: any) {
    if (e?.constraint || e?.code === "23505") return res.status(409).json({ error: "Skill already exists in this subcategory" });
    console.error(e); res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/skills/:id", async (req, res) => {
  try {
    await db.delete(masterSkillsTable).where(eq(masterSkillsTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/skills/bulk-import", async (req, res) => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records) || records.length === 0) return res.status(400).json({ error: "No records provided" });

    let imported = 0, skipped = 0, duplicates = 0, failed = 0;
    const errors: string[] = [];

    for (const record of records) {
      const categoryName = record.category?.trim();
      const subcategoryName = record.subcategory?.trim();
      const skillName = record.skill?.trim();

      if (!categoryName || !subcategoryName || !skillName) { skipped++; continue; }

      try {
        let [cat] = await db.select().from(masterSkillCategoriesTable).where(like(masterSkillCategoriesTable.name, categoryName));
        if (!cat) {
          cat = await insertAndReturn(masterSkillCategoriesTable, { name: categoryName });
        }

        let [sub] = await db.select().from(masterSkillSubcategoriesTable).where(and(eq(masterSkillSubcategoriesTable.categoryId, cat.id), like(masterSkillSubcategoriesTable.name, subcategoryName)));
        if (!sub) {
          sub = await insertAndReturn(masterSkillSubcategoriesTable, { name: subcategoryName, categoryId: cat.id });
        }

        const [existing] = await db.select().from(masterSkillsTable).where(and(eq(masterSkillsTable.subcategoryId, sub.id), like(masterSkillsTable.name, skillName)));
        if (existing) { duplicates++; continue; }

        await db.insert(masterSkillsTable).values({ name: skillName, categoryId: cat.id, subcategoryId: sub.id });
        imported++;
      } catch (e: any) {
        failed++;
        errors.push(`Row: ${categoryName}/${subcategoryName}/${skillName}: ${e?.message || "Unknown error"}`);
      }
    }

    res.json({ imported, skipped, duplicates, failed, total: records.length, errors: errors.slice(0, 10) });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/skills/stats", async (_req, res) => {
  try {
    const [catCount] = await db.select({ count: count() }).from(masterSkillCategoriesTable);
    const [subCount] = await db.select({ count: count() }).from(masterSkillSubcategoriesTable);
    const [skillCount] = await db.select({ count: count() }).from(masterSkillsTable);
    res.json({
      categories: { total: catCount.count },
      subcategories: { total: subCount.count },
      skills: { total: skillCount.count },
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// ═══════════════════════════════════════════════════════════════════════════
// EMPLOYERS MODULE
// ═══════════════════════════════════════════════════════════════════════════

router.get("/employers", async (req, res) => {
  try {
    const { search, industry, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const offset = (pageNum - 1) * limitNum;

    let query = db.select().from(employersTable).$dynamic();
    // Only show converted employers — self-registrations (isSignupLead=true) stay in the Leads pipeline until converted
    const conditions: any[] = [ne(employersTable.isSignupLead, true)];

    if (search) {
      conditions.push(
        or(
          like(employersTable.employerName, `%${search}%`),
          like(employersTable.companyName, `%${search}%`),
          like(employersTable.email, `%${search}%`),
        )
      );
    }
    if (industry) {
      conditions.push(eq(employersTable.industry, industry));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    const employers = await (query as any).orderBy(desc(employersTable.createdAt)).limit(limitNum).offset(offset);

    const [totalResult] = conditions.length > 0
      ? await db.select({ count: count() }).from(employersTable).where(and(...conditions))
      : await db.select({ count: count() }).from(employersTable);

    const jobCounts = await db
      .select({ employerId: publishedJobsTable.employerId, count: count() })
      .from(publishedJobsTable)
      .where(isNotNull(publishedJobsTable.employerId))
      .groupBy(publishedJobsTable.employerId);

    const jobCountMap = Object.fromEntries(jobCounts.map(j => [j.employerId, j.count]));

    const hiredCounts = await db
      .select({ employerId: publishedJobsTable.employerId, count: count() })
      .from(jobApplicationsTable)
      .innerJoin(publishedJobsTable, eq(jobApplicationsTable.jobId, publishedJobsTable.id))
      .where(and(
        eq(jobApplicationsTable.status, "hired"),
        isNotNull(publishedJobsTable.employerId)
      ))
      .groupBy(publishedJobsTable.employerId);

    const hiredCountMap = Object.fromEntries(hiredCounts.map(h => [h.employerId, h.count]));

    const enriched = employers.map((emp: any) => ({
      ...emp,
      jobCount: jobCountMap[emp.id] || 0,
      hiredCount: hiredCountMap[emp.id] || 0,
    }));

    res.json({
      employers: enriched,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: totalResult.count,
        totalPages: Math.ceil(totalResult.count / limitNum),
      },
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/employers/list", async (_req, res) => {
  try {
    const employers = await db.select({
      id: employersTable.id,
      employerName: employersTable.employerName,
      companyName: employersTable.companyName,
    }).from(employersTable).where(eq(employersTable.isActive, true)).orderBy(employersTable.companyName);
    res.json(employers);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/employers/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [employer] = await db.select().from(employersTable).where(eq(employersTable.id, id));
    if (!employer) return res.status(404).json({ error: "Employer not found" });

    const jobs = await db.select({
      id: publishedJobsTable.id,
      title: publishedJobsTable.title,
      status: publishedJobsTable.status,
      jobType: publishedJobsTable.jobType,
      location: publishedJobsTable.location,
      createdAt: publishedJobsTable.createdAt,
    }).from(publishedJobsTable).where(eq(publishedJobsTable.employerId, id)).orderBy(desc(publishedJobsTable.createdAt));

    res.json({ ...employer, jobs });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/employers", async (req, res) => {
  try {
    const { employerName, email, phone, designation, companyName, industry, companySize, website, location, aboutCompany, employerStatus, servicesReceived } = req.body;
    if (!employerName || !email || !companyName) return res.status(400).json({ error: "Employer name, email, and company name are required" });

    const employer = await insertAndReturn(employersTable, {
      employerName, email, phone, designation, companyName, industry, companySize, website, location, aboutCompany,
      ...(employerStatus && { employerStatus }),
      ...(servicesReceived !== undefined && { servicesReceived: Number(servicesReceived) }),
    });
    res.json(employer);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/employers/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { employerName, email, phone, designation, companyName, industry, companySize, website, location, aboutCompany, isActive, employerStatus, servicesReceived } = req.body;

    const employer = await updateAndReturn(employersTable, {
        ...(employerName !== undefined && { employerName }),
        ...(email !== undefined && { email }),
        ...(phone !== undefined && { phone }),
        ...(designation !== undefined && { designation }),
        ...(companyName !== undefined && { companyName }),
        ...(industry !== undefined && { industry }),
        ...(companySize !== undefined && { companySize }),
        ...(website !== undefined && { website }),
        ...(location !== undefined && { location }),
        ...(aboutCompany !== undefined && { aboutCompany }),
        ...(isActive !== undefined && { isActive }),
        ...(employerStatus !== undefined && { employerStatus }),
        ...(servicesReceived !== undefined && { servicesReceived: Number(servicesReceived) }),
        updatedAt: new Date(),
      }, eq(employersTable.id, id));
    if (!employer) return res.status(404).json({ error: "Employer not found" });
    res.json(employer);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/employers/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.update(publishedJobsTable).set({ employerId: null }).where(eq(publishedJobsTable.employerId, id));
    await db.delete(employersTable).where(eq(employersTable.id, id));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/employers/:id/password", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { password } = req.body;
    if (!password || password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
    const hash = await bcrypt.hash(password, 10);
    const employer = await updateAndReturn(employersTable, { passwordHash: hash, updatedAt: new Date() }, eq(employersTable.id, id));
    if (!employer) return res.status(404).json({ error: "Employer not found" });
    logActivity("employer", id, "password_changed", `Password changed for employer "${employer.employerName}"`, (req as any).adminUser?.userId);
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/candidates/:id/password", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { password } = req.body;
    if (!password || password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
    const hash = await bcrypt.hash(password, 10);
    const candidate = await updateAndReturn(candidateProfilesTable, { passwordHash: hash, updatedAt: new Date() }, eq(candidateProfilesTable.id, id));
    if (!candidate) return res.status(404).json({ error: "Candidate not found" });
    logActivity("candidate", id, "password_changed", `Password changed for candidate "${candidate.fullName}"`, (req as any).adminUser?.userId);
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// ═══════════════════════════════════════════════════════════════════════════
// EMPLOYER REQUIREMENTS MODULE
// ═══════════════════════════════════════════════════════════════════════════

router.get("/requirements", adminAuth, async (req, res) => {
  try {
    const session = (req as any).adminUser;
    const isRestricted = session.role !== "superadmin" && session.role !== "admin" && !!session.roleId;
    const reqScope: string = session.rolePermissions?.requirements?.scope ?? "global";

    const { search, status, priority, employerId, page = "1", limit = "20" } = req.query;
    const conditions: any[] = [];
    if (search) {
      conditions.push(or(
        like(employerRequirementsTable.jobTitle, `%${search}%`),
        like(employerRequirementsTable.companyName, `%${search}%`),
        like(employerRequirementsTable.contactPerson, `%${search}%`)
      ));
    }
    if (status && status !== "all") conditions.push(eq(employerRequirementsTable.status, status as string));
    if (priority && priority !== "all") conditions.push(eq(employerRequirementsTable.priority, priority as string));
    if (employerId) conditions.push(eq(employerRequirementsTable.employerId, Number(employerId)));
    // Restricted users with "own" scope only see requirements assigned to them.
    if (isRestricted && reqScope === "own") {
      conditions.push(eq(employerRequirementsTable.assignedAdminUserId, session.userId));
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;
    const offset = (Number(page) - 1) * Number(limit);

    const [requirements, [{ total }]] = await Promise.all([
      db.select().from(employerRequirementsTable).where(where).orderBy(desc(employerRequirementsTable.createdAt)).limit(Number(limit)).offset(offset),
      db.select({ total: count() }).from(employerRequirementsTable).where(where),
    ]);

    res.json({ requirements, total, page: Number(page), limit: Number(limit) });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/requirements/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [req_item] = await db.select().from(employerRequirementsTable).where(eq(employerRequirementsTable.id, id));
    if (!req_item) return res.status(404).json({ error: "Requirement not found" });

    let employer = null;
    if (req_item.employerId) {
      const [emp] = await db.select().from(employersTable).where(eq(employersTable.id, req_item.employerId));
      employer = emp || null;
    }

    let termsConditions: any[] = [];
    const tcIds = (req_item.termsConditionsIds as number[]) || [];
    if (tcIds.length > 0) {
      termsConditions = await db.select().from(termsConditionsTable).where(inArray(termsConditionsTable.id, tcIds));
    }

    res.json({ ...req_item, employer, termsConditions });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/requirements", adminAuth, async (req, res) => {
  try {
    const session = (req as any).adminUser;
    const {
      employerId, leadId, companyName, companyAddress, contactPerson, contactEmail, contactPhone,
      jobTitle, department, jobCategory, jobSubcategory, numberOfPositions,
      jobType, workMode, location, experienceMin, experienceMax,
      requiredEducation, requiredDegree, requiredSkills, skillIds,
      preferredCertifications, salaryMin, salaryMax, salaryNegotiable,
      joiningDate, jobDescription, responsibilities, additionalRequirements,
      benefits, priority, termsAndConditions, proposedCharges, chargesType,
      chargesNotes, agreedPaymentNote, paymentStatus, payments, documentIds, termsConditionsIds, adminNotes, submittedBy,
    } = req.body;

    if (!jobTitle || !companyName) {
      return res.status(400).json({ error: "Job title and company name are required" });
    }

    const created = await insertAndReturn(employerRequirementsTable, {
      employerId: employerId || null,
      leadId: leadId || null,
      companyName, companyAddress: companyAddress || null,
      contactPerson: contactPerson || null,
      contactEmail: contactEmail || null, contactPhone: contactPhone || null,
      jobTitle, department: department || null,
      jobCategory: jobCategory || null, jobSubcategory: jobSubcategory || null,
      numberOfPositions: numberOfPositions || 1,
      jobType: jobType || "Full-time", workMode: workMode || "On-site",
      location: location || null,
      experienceMin: experienceMin || null, experienceMax: experienceMax || null,
      requiredEducation: requiredEducation || null, requiredDegree: requiredDegree || null,
      requiredSkills: requiredSkills || [], skillIds: skillIds || [],
      preferredCertifications: preferredCertifications || [],
      salaryMin: salaryMin || null, salaryMax: salaryMax || null,
      salaryNegotiable: salaryNegotiable || false,
      joiningDate: joiningDate || null,
      jobDescription: jobDescription || null,
      responsibilities: responsibilities || null,
      additionalRequirements: additionalRequirements || null,
      benefits: benefits || null,
      priority: priority || "normal",
      termsAndConditions: termsAndConditions || null,
      proposedCharges: proposedCharges || null,
      chargesType: chargesType || "per_hire",
      chargesNotes: chargesNotes || null,
      agreedPaymentNote: agreedPaymentNote || null,
      paymentStatus: paymentStatus || "unpaid",
      payments: payments || [],
      documentIds: documentIds || [],
      termsConditionsIds: termsConditionsIds || [],
      adminNotes: adminNotes || null,
      submittedBy: submittedBy || null,
      assignedAdminUserId: session.userId || null,
    });

    logActivity("requirement", created.id, "created", `Job requirement "${jobTitle}" created for ${companyName}`, session.userId, session.fullName);
    res.json(created);
  } catch (e: any) {
    console.error("Failed query:", e.message || e);
    const msg = e.message?.includes("foreign key") ? "Invalid employer or lead reference" : e.message?.includes("not-null") ? "Missing required field" : e.message || "Failed to create requirement";
    res.status(500).json({ error: msg });
  }
});

router.put("/requirements/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const updates: any = { updatedAt: new Date() };
    const fields = [
      "employerId", "leadId", "companyName", "companyAddress", "contactPerson", "contactEmail", "contactPhone",
      "jobTitle", "department", "jobCategory", "jobSubcategory", "numberOfPositions",
      "jobType", "workMode", "location", "experienceMin", "experienceMax",
      "requiredEducation", "requiredDegree", "requiredSkills", "skillIds",
      "preferredCertifications", "salaryMin", "salaryMax", "salaryNegotiable",
      "joiningDate", "jobDescription", "responsibilities", "additionalRequirements",
      "benefits", "status", "priority", "termsAndConditions", "proposedCharges",
      "chargesType", "chargesNotes", "agreedPaymentNote", "paymentStatus", "payments", "selectedPackage", "jobStage", "documentIds", "termsConditionsIds", "adminNotes", "submittedBy",
    ];
    fields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    if (updates.employerId === 0 || updates.employerId === "") updates.employerId = null;
    if (updates.leadId === 0 || updates.leadId === "") updates.leadId = null;

    const updated = await updateAndReturn(employerRequirementsTable, updates, eq(employerRequirementsTable.id, id));
    if (!updated) return res.status(404).json({ error: "Requirement not found" });
    res.json(updated);
  } catch (e: any) {
    console.error("Failed query:", e.message || e);
    const msg = e.message?.includes("foreign key") ? "Invalid employer or lead reference" : e.message?.includes("not-null") ? "Missing required field" : e.message || "Failed to update requirement";
    res.status(500).json({ error: msg });
  }
});

router.delete("/requirements/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(employerRequirementsTable).where(eq(employerRequirementsTable.id, id));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/requirements/:id/convert", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [requirement] = await db.select().from(employerRequirementsTable).where(eq(employerRequirementsTable.id, id));
    if (!requirement) return res.status(404).json({ error: "Requirement not found" });

    const adminUser = (req as any).adminUser;
    const slug = await generateUniqueJobSlug(requirement.jobTitle || "job");

    // Carry over commercial terms from the requirement into the job's Internal
    // Notes (visible only to the recruitment team, not to candidates) so the
    // recruiter handling the job knows the agreed charges & terms.
    const internalNotesParts: string[] = [];
    if (requirement.proposedCharges || requirement.chargesType) {
      const amount = requirement.proposedCharges
        ? (requirement.chargesType === "percentage"
            ? `${requirement.proposedCharges}%`
            : `PKR ${Number(requirement.proposedCharges).toLocaleString()}`)
        : "—";
      const typeLabel = requirement.chargesType === "percentage" ? "Percentage of Salary"
        : requirement.chargesType === "retainer" ? "Monthly Retainer"
        : requirement.chargesType === "fixed" ? "Fixed Amount"
        : "Per Hire";
      internalNotesParts.push(`Recruitment Charges: ${amount} (${typeLabel})`);
    }
    if (requirement.chargesNotes) {
      internalNotesParts.push(`Charges Notes: ${requirement.chargesNotes}`);
    }
    if (requirement.termsAndConditions) {
      internalNotesParts.push(`Terms & Conditions:\n${requirement.termsAndConditions}`);
    }
    if (requirement.adminNotes) {
      internalNotesParts.push(`Admin Notes: ${requirement.adminNotes}`);
    }
    const carriedNotes = internalNotesParts.join("\n\n");

    const job = await insertAndReturn(publishedJobsTable, {
      slug,
      title: requirement.jobTitle,
      company: requirement.companyName,
      notes: carriedNotes || null,
      employerId: requirement.employerId,
      department: requirement.department,
      location: requirement.location || "",
      jobType: requirement.jobType,
      workMode: requirement.workMode,
      jobCategory: requirement.jobCategory,
      jobSubcategory: requirement.jobSubcategory,
      numberOfPositions: requirement.numberOfPositions,
      experienceMin: requirement.experienceMin,
      experienceMax: requirement.experienceMax,
      requiredEducation: requirement.requiredEducation,
      requiredDegree: requirement.requiredDegree,
      requiredSkills: requirement.requiredSkills,
      salaryMin: requirement.salaryMin,
      salaryMax: requirement.salaryMax,
      salaryNegotiable: requirement.salaryNegotiable,
      joiningDate: requirement.joiningDate ? new Date(requirement.joiningDate) : null,
      description: requirement.jobDescription || "",
      responsibilities: requirement.responsibilities,
      requirements: requirement.additionalRequirements,
      benefits: requirement.benefits,
      status: "draft",
      createdById: adminUser?.id,
    });

    if (requirement.skillIds && Array.isArray(requirement.skillIds) && requirement.skillIds.length > 0) {
      const skillIdsArr = requirement.skillIds as number[];
      const skills = await db.select().from(masterSkillsTable).where(inArray(masterSkillsTable.id, skillIdsArr));
      if (skills.length > 0) {
        const skillCategories = await db.select().from(masterSkillCategoriesTable);
        const skillSubcats = await db.select().from(masterSkillSubcategoriesTable);
        const catMap: Record<number, string> = {};
        skillCategories.forEach(c => { catMap[c.id] = c.name; });
        const subMap: Record<number, string> = {};
        skillSubcats.forEach(s => { subMap[s.id] = s.name; });

        await db.insert(jobSkillsTable).values(
          skills.map(sk => ({
            jobId: job.id,
            skillId: sk.id,
            skillName: sk.name,
            categoryName: catMap[sk.categoryId] || "",
            subcategoryName: subMap[sk.subcategoryId] || "",
          }))
        );
      }
    }

    await db.update(employerRequirementsTable).set({
      status: "converted",
      convertedJobId: job.id,
      updatedAt: new Date(),
    }).where(eq(employerRequirementsTable.id, id));

    logActivity("requirement", id, "converted", `Requirement "${requirement.jobTitle}" converted to Job #${job.id}`, adminUser?.id, adminUser?.fullName);
    res.json({ requirement: { ...requirement, status: "converted", convertedJobId: job.id }, job });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// ═══════════════════════════════════════════════════════════════════════════
// EMAIL MANAGEMENT MODULE
// ═══════════════════════════════════════════════════════════════════════════

router.get("/email/config", async (_req, res) => {
  try {
    const { getEmailConfigForAdmin } = await import("../lib/email");
    const config = await getEmailConfigForAdmin();
    res.json(config);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/email/config", async (req, res) => {
  try {
    const { saveEmailSettings, clearEmailCache } = await import("../lib/email");
    const { smtp_host, smtp_port, smtp_user, smtp_pass, smtp_secure, smtp_from_name, smtp_from_email, admin_notification_email } = req.body;
    const settings: Record<string, string> = {};
    if (smtp_host !== undefined) settings.smtp_host = smtp_host;
    if (smtp_port !== undefined) settings.smtp_port = smtp_port;
    if (smtp_user !== undefined) settings.smtp_user = smtp_user;
    if (smtp_pass !== undefined) settings.smtp_pass = smtp_pass;
    if (smtp_secure !== undefined) settings.smtp_secure = smtp_secure;
    if (smtp_from_name !== undefined) settings.smtp_from_name = smtp_from_name;
    if (smtp_from_email !== undefined) settings.smtp_from_email = smtp_from_email;
    if (admin_notification_email !== undefined) settings.admin_notification_email = admin_notification_email;
    await saveEmailSettings(settings);
    clearEmailCache();
    res.json({ success: true, message: "SMTP configuration saved successfully" });
  } catch (e) { console.error(e); res.status(500).json({ error: "Failed to save configuration" }); }
});

router.get("/email/templates", async (_req, res) => {
  try {
    const templates = [
      {
        id: "registration_candidate",
        name: "Candidate Registration",
        trigger: "When a new candidate registers",
        variables: ["first_name", "login_link"],
        category: "Registration",
      },
      {
        id: "registration_employer",
        name: "Employer Registration",
        trigger: "When a new employer registers",
        variables: ["first_name", "company_name", "login_link"],
        category: "Registration",
      },
      {
        id: "forgot_password",
        name: "Forgot Password",
        trigger: "When a user requests a password reset",
        variables: ["first_name", "reset_link"],
        category: "Authentication",
      },
      {
        id: "application_submitted",
        name: "Application Submitted",
        trigger: "When a candidate applies for a job",
        variables: ["first_name", "job_title", "company_name", "login_link"],
        category: "Applications",
      },
      {
        id: "shortlisted",
        name: "Candidate Shortlisted",
        trigger: "When application status changes to shortlisted",
        variables: ["first_name", "job_title", "company_name", "login_link"],
        category: "Pipeline",
      },
      {
        id: "interviewed",
        name: "Interview Completed",
        trigger: "When application status changes to interview",
        variables: ["first_name", "job_title", "company_name", "login_link"],
        category: "Pipeline",
      },
      {
        id: "offered",
        name: "Job Offer",
        trigger: "When application status changes to offered or evaluation decision is 'Recommended'",
        variables: ["first_name", "job_title", "company_name", "login_link"],
        category: "Pipeline",
      },
      {
        id: "rejected",
        name: "Application Rejected",
        trigger: "When application status changes to rejected or evaluation decision is 'Reject'",
        variables: ["first_name", "job_title", "company_name", "login_link"],
        category: "Pipeline",
      },
      {
        id: "hired",
        name: "Candidate Hired",
        trigger: "When application status changes to hired or evaluation decision is 'Hire'",
        variables: ["first_name", "job_title", "company_name", "login_link"],
        category: "Pipeline",
      },
      {
        id: "requirementSubmitted",
        name: "Requirement Received",
        trigger: "When an employer submits a hiring requirement",
        variables: ["first_name", "job_title", "company_name"],
        category: "Requirements",
      },
      {
        id: "adminNotification",
        name: "Admin Notification",
        trigger: "System notifications sent to admin email",
        variables: ["subject", "message"],
        category: "System",
      },
    ];
    res.json({ templates });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/email/triggers", async (_req, res) => {
  try {
    const { getDisabledTriggers } = await import("../lib/email");
    const disabled = await getDisabledTriggers();
    const allTriggers = [
      { key: "registration_candidate", event: "Candidate Registration", template: "registration_candidate", endpoint: "POST /api/candidates" },
      { key: "registration_employer", event: "Employer Registration", template: "registration_employer", endpoint: "POST /api/employers/register" },
      { key: "application_submitted", event: "Job Application", template: "application_submitted", endpoint: "POST /api/jobs/:id/apply" },
      { key: "shortlisted", event: "Stage: Shortlisted", template: "shortlisted", endpoint: "PUT /api/admin/applications/:id/status" },
      { key: "interviewed", event: "Stage: Interview", template: "interviewed", endpoint: "PUT /api/admin/applications/:id/status" },
      { key: "offered", event: "Stage: Offered", template: "offered", endpoint: "PUT /api/admin/applications/:id/status" },
      { key: "rejected", event: "Stage: Rejected", template: "rejected", endpoint: "PUT /api/admin/applications/:id/status" },
      { key: "hired", event: "Stage: Hired", template: "hired", endpoint: "PUT /api/admin/applications/:id/status" },
      { key: "eval_reject", event: "Evaluation → Reject", template: "rejected", endpoint: "POST/PUT /api/admin/evaluations" },
      { key: "eval_hire", event: "Evaluation → Hire", template: "hired", endpoint: "POST/PUT /api/admin/evaluations" },
      { key: "eval_recommended", event: "Evaluation → Recommended", template: "offered", endpoint: "POST/PUT /api/admin/evaluations" },
      { key: "requirementSubmitted", event: "Requirement Submitted", template: "requirementSubmitted", endpoint: "POST /api/employers/requirements" },
      { key: "adminNotification", event: "Admin Alert (New Requirement)", template: "adminNotification", endpoint: "POST /api/employers/requirements" },
      { key: "forgot_password", event: "Forgot Password", template: "forgot_password", endpoint: "Not yet implemented" },
    ];
    const triggers = allTriggers.map(t => ({
      ...t,
      status: t.key === "forgot_password" ? "pending" : disabled.includes(t.key) ? "disabled" : "active",
    }));
    res.json({ triggers });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/email/triggers/:key", async (req, res) => {
  try {
    const { getDisabledTriggers, setDisabledTriggers } = await import("../lib/email");
    const { key } = req.params;
    const { enabled } = req.body;
    const disabled = await getDisabledTriggers();
    if (enabled) {
      await setDisabledTriggers(disabled.filter(k => k !== key));
    } else {
      if (!disabled.includes(key)) {
        await setDisabledTriggers([...disabled, key]);
      }
    }
    res.json({ success: true, message: `Trigger ${enabled ? "enabled" : "disabled"}` });
  } catch (e) { console.error(e); res.status(500).json({ error: "Failed to update trigger" }); }
});

router.post("/email/test", async (req, res) => {
  try {
    const { to, templateId } = req.body;
    if (!to) return res.status(400).json({ error: "Recipient email required" });

    const { sendEmail, emailTemplates: templates, isEmailConfigured } = await import("../lib/email");
    if (!(await isEmailConfigured())) {
      return res.status(400).json({ error: "SMTP is not configured. Please configure your SMTP settings first." });
    }

    const sampleVars = {
      first_name: "Test User",
      job_title: "Software Engineer",
      company_name: "Acme Corp",
      login_link: process.env.APP_URL || "https://gethired360.com",
      reset_link: (process.env.APP_URL || "https://gethired360.com") + "/reset-password?token=sample",
    };

    let email: { subject: string; html: string };
    const tmplKey = templateId as keyof typeof templates;
    if (tmplKey && typeof templates[tmplKey] === "function") {
      if (tmplKey === "adminNotification") {
        email = (templates[tmplKey] as Function)("Test Admin Notification", "This is a test notification from GetHired360 email system.");
      } else {
        email = (templates[tmplKey] as Function)(sampleVars);
      }
    } else {
      email = (templates.registration_candidate as Function)(sampleVars);
    }

    const ok = await sendEmail({ to, ...email });
    if (ok) {
      res.json({ success: true, message: `Test email sent to ${to}` });
    } else {
      res.status(500).json({ error: "Failed to send test email. Check SMTP configuration." });
    }
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: e.message || "Failed to send test email" });
  }
});

router.get("/email/preview/:templateId", async (req, res) => {
  try {
    const { emailTemplates: templates } = await import("../lib/email");
    const templateId = req.params.templateId;

    const sampleVars = {
      first_name: "Ahmed Hassan",
      job_title: "Senior Software Engineer",
      company_name: "TechVentures Pakistan",
      login_link: process.env.APP_URL || "https://gethired360.com",
      reset_link: (process.env.APP_URL || "https://gethired360.com") + "/reset-password?token=sample123",
    };

    const tmplKey = templateId as keyof typeof templates;
    if (!tmplKey || typeof templates[tmplKey] !== "function") {
      return res.status(404).json({ error: "Template not found" });
    }

    let email: { subject: string; html: string };
    if (tmplKey === "adminNotification") {
      email = (templates[tmplKey] as Function)("New Hiring Requirement Received", "A new requirement for Senior Software Engineer has been submitted by TechVentures Pakistan.");
    } else {
      email = (templates[tmplKey] as Function)(sampleVars);
    }

    res.json({ subject: email.subject, html: email.html });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// PROPOSAL COMMENTS MODERATION
router.get("/requirements/:id/comments", async (req, res) => {
  try {
    const requirementId = parseInt(req.params.id);
    const comments = await db.select()
      .from(proposalCommentsTable)
      .where(eq(proposalCommentsTable.requirementId, requirementId))
      .orderBy(desc(proposalCommentsTable.createdAt));
    res.json(comments);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/comments/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    if (!["approved", "rejected", "spam"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    const updated = await updateAndReturn(proposalCommentsTable, { status }, eq(proposalCommentsTable.id, id));
    if (!updated) return res.status(404).json({ error: "Comment not found" });
    res.json(updated);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/comments/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(proposalCommentsTable).where(eq(proposalCommentsTable.id, id));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/leads", adminAuth, async (req, res) => {
  try {
    const session = (req as any).adminUser;
    const { search, status, source, city, page = "1", limit = "20", sort = "createdAt", order = "desc" } = req.query as Record<string, string>;
    let leads = await db.select().from(leadsTable).orderBy(order === "asc" ? asc(leadsTable.createdAt) : desc(leadsTable.createdAt));

    // Restricted users: respect the scope set on their role ("own" = only assigned leads, "global" = all leads).
    const isRestricted = session.role !== "superadmin" && session.role !== "admin" && !!session.roleId;
    const leadsScope: string = session.rolePermissions?.leads?.scope ?? "own"; // default "own" for restricted users
    if (isRestricted && leadsScope === "own") {
      // Match by numeric FK when available, fall back to name match for legacy rows.
      leads = leads.filter(l =>
        l.assignedAdminUserId === session.userId ||
        (l.assignedAdminUserId == null && l.responsiblePerson === session.fullName)
      );
    }

    if (search) {
      const s = search.toLowerCase();
      leads = leads.filter(l => l.name?.toLowerCase().includes(s) || l.companyName?.toLowerCase().includes(s) || l.email?.toLowerCase().includes(s) || l.phone?.includes(s) || l.city?.toLowerCase().includes(s));
    }
    if (status && status !== "all") leads = leads.filter(l => l.status === status);
    if (source && source !== "all") leads = leads.filter(l => l.source === source);
    const { irrelevant } = req.query as Record<string, string>;
    if (irrelevant === "true") leads = leads.filter(l => l.isIrrelevant === true);
    else if (irrelevant === "false") leads = leads.filter(l => l.isIrrelevant === false);
    if (city) leads = leads.filter(l => l.city?.toLowerCase().includes(city.toLowerCase()));

    if (sort && sort !== "createdAt") {
      leads.sort((a: any, b: any) => {
        const av = a[sort] ?? "";
        const bv = b[sort] ?? "";
        return order === "asc" ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
      });
    }

    const total = leads.length;
    const pageNum = parseInt(page);
    const lim = parseInt(limit);
    const paginated = leads.slice((pageNum - 1) * lim, pageNum * lim);

    // Stats also scoped to the same filtered set for restricted users.
    const allLeadsForStats = isRestricted && leadsScope === "own"
      ? await db.select().from(leadsTable).then(rows => rows.filter(l =>
          l.assignedAdminUserId === session.userId ||
          (l.assignedAdminUserId == null && l.responsiblePerson === session.fullName)
        ))
      : await db.select().from(leadsTable);
    const statusCounts: Record<string, number> = {};
    let irrelevantCount = 0;
    allLeadsForStats.forEach(l => { statusCounts[l.status] = (statusCounts[l.status] || 0) + 1; if (l.isIrrelevant) irrelevantCount++; });

    res.json({
      leads: paginated,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / lim),
      stats: {
        total: allLeadsForStats.length,
        statusCounts,
        irrelevantCount,
      },
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/leads/responsible-persons", async (_req, res) => {
  try {
    const persons = await db.select().from(leadResponsiblePersonsTable).orderBy(asc(leadResponsiblePersonsTable.name));
    res.json(persons);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/leads/responsible-persons", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });
    const existing = await db.select().from(leadResponsiblePersonsTable).where(eq(leadResponsiblePersonsTable.name, name.trim()));
    if (existing.length > 0) return res.json(existing[0]);
    const person = await insertAndReturn(leadResponsiblePersonsTable, { name: name.trim() });
    res.status(201).json(person);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/leads/responsible-persons/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(leadResponsiblePersonsTable).where(eq(leadResponsiblePersonsTable.id, id));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/leads/upcoming-reminders", async (_req, res) => {
  try {
    const logs = await db.select({
      callLog: leadCallLogsTable,
      leadName: leadsTable.name,
      leadCompany: leadsTable.companyName,
      leadPhone: leadsTable.phone,
    })
    .from(leadCallLogsTable)
    .innerJoin(leadsTable, eq(leadCallLogsTable.leadId, leadsTable.id))
    .where(isNotNull(leadCallLogsTable.nextCallDate))
    .orderBy(asc(leadCallLogsTable.nextCallDate))
    .limit(50);
    res.json(logs);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/leads/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, id));
    if (!lead) return res.status(404).json({ error: "Lead not found" });
    res.json(lead);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/leads", async (req, res) => {
  try {
    const data = req.body;
    if (!data.name) return res.status(400).json({ error: "Name is required" });
    if (!data.phone) return res.status(400).json({ error: "Phone is required" });

    // Resolve responsiblePerson name → assignedAdminUserId FK so scope filtering works.
    let assignedAdminUserId: number | null = null;
    if (data.responsiblePerson) {
      const [matched] = await db.select({ id: adminUsersTable.id })
        .from(adminUsersTable)
        .where(eq(adminUsersTable.fullName, data.responsiblePerson));
      if (matched) assignedAdminUserId = matched.id;
    }

    const lead: any = await insertAndReturn(leadsTable, {
      name: data.name,
      companyName: data.companyName || null,
      companyAddress: data.companyAddress || null,
      city: data.city || null,
      phone: data.phone,
      email: data.email || null,
      status: data.status || "New",
      source: data.source || null,
      note: data.note || null,
      requiredStaff: data.requiredStaff || null,
      numberOfStaff: data.numberOfStaff ? parseInt(data.numberOfStaff) : null,
      responsiblePerson: data.responsiblePerson || null,
      initialRequirements: data.initialRequirements || null,
      isIrrelevant: data.isIrrelevant === true ? true : false,
      assignedAdminUserId,
    });
    // If admin didn't set responsiblePerson manually, auto-assign to a sales officer.
    if (lead?.id && !data.responsiblePerson) {
      (async () => {
        try { await assignLeadToNextSalesOfficer(lead.id, lead); }
        catch (e: any) { console.error("[admin/leads] auto-assign failed", e?.message); }
      })();
    }
    res.status(201).json(lead);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/leads/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = req.body;

    // Resolve responsiblePerson name → assignedAdminUserId FK so scope filtering works.
    let assignedAdminUserId: number | null = null;
    if (data.responsiblePerson) {
      const [matched] = await db.select({ id: adminUsersTable.id })
        .from(adminUsersTable)
        .where(eq(adminUsersTable.fullName, data.responsiblePerson));
      if (matched) assignedAdminUserId = matched.id;
    }

    const updated = await updateAndReturn(leadsTable, {
      name: data.name,
      companyName: data.companyName || null,
      companyAddress: data.companyAddress || null,
      city: data.city || null,
      phone: data.phone || null,
      email: data.email || null,
      status: data.status || "New",
      source: data.source || null,
      note: data.note || null,
      requiredStaff: data.requiredStaff || null,
      numberOfStaff: data.numberOfStaff ? parseInt(data.numberOfStaff) : null,
      responsiblePerson: data.responsiblePerson || null,
      initialRequirements: data.initialRequirements || null,
      isIrrelevant: data.isIrrelevant === true ? true : false,
      assignedAdminUserId,
      updatedAt: new Date(),
    }, eq(leadsTable.id, id));
    if (!updated) return res.status(404).json({ error: "Lead not found" });
    res.json(updated);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/leads/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(leadCallLogsTable).where(eq(leadCallLogsTable.leadId, id));
    await db.delete(leadRequirementsTable).where(eq(leadRequirementsTable.leadId, id));
    await db.delete(leadsTable).where(eq(leadsTable.id, id));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

import multer from "multer";
import * as XLSX from "xlsx";
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.post("/leads/import", upload.single("file"), async (req: any, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: "" });

    if (rows.length === 0) return res.status(400).json({ error: "No data found in file" });

    const headerMap: Record<string, string> = {};
    const firstRow = rows[0];
    const keys = Object.keys(firstRow);
    for (const key of keys) {
      const k = key.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (k.includes("name") && !k.includes("company") && !k.includes("degree") && !k.includes("staff") && !k.includes("responsible")) headerMap[key] = "name";
      else if (k.includes("address")) headerMap[key] = "companyAddress";
      else if (k.includes("company")) headerMap[key] = "companyName";
      else if (k.includes("city") || k.includes("location")) headerMap[key] = "city";
      else if (k.includes("phone") || k.includes("mobile") || k.includes("contact")) headerMap[key] = "phone";
      else if (k.includes("email") || k.includes("mail")) headerMap[key] = "email";
      else if (k.includes("status")) headerMap[key] = "status";
      else if (k.includes("source")) headerMap[key] = "source";
      else if (k.includes("note") || k.includes("remark") || k.includes("comment")) headerMap[key] = "note";
      else if (k.includes("requiredstaff") || k.includes("stafftype") || k.includes("position")) headerMap[key] = "requiredStaff";
      else if (k.includes("numberofstaff") || k.includes("staffcount") || k.includes("quantity") || k.includes("noofstaff")) headerMap[key] = "numberOfStaff";
      else if (k.includes("responsible") || k.includes("assignedto") || k.includes("assignee")) headerMap[key] = "responsiblePerson";
      else if (k.includes("initialrequirement") || k.includes("requirement")) headerMap[key] = "initialRequirements";
    }

    let imported = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const mapped: Record<string, any> = {};
      for (const [origKey, field] of Object.entries(headerMap)) {
        mapped[field] = String(row[origKey] ?? "").trim();
      }

      if (!mapped.name && !mapped.phone) { skipped++; continue; }
      if (!mapped.name) { errors.push(`Row ${i + 2}: Missing name`); skipped++; continue; }
      if (!mapped.phone) { errors.push(`Row ${i + 2}: Missing phone`); skipped++; continue; }

      try {
        const inserted: any = await insertAndReturn(leadsTable, {
          name: mapped.name,
          companyName: mapped.companyName || null,
          companyAddress: mapped.companyAddress || null,
          city: mapped.city || null,
          phone: mapped.phone,
          email: mapped.email || null,
          status: mapped.status || "New",
          source: mapped.source || null,
          note: mapped.note || null,
          requiredStaff: mapped.requiredStaff || null,
          numberOfStaff: mapped.numberOfStaff ? parseInt(mapped.numberOfStaff) : null,
          responsiblePerson: mapped.responsiblePerson || null,
          initialRequirements: mapped.initialRequirements || null,
        });
        // Auto-assign rows that didn't already specify a person.
        if (inserted?.id && !mapped.responsiblePerson) {
          try { await assignLeadToNextSalesOfficer(inserted.id, inserted); }
          catch (e: any) { console.error("[admin/leads/import] auto-assign failed", e?.message); }
        }
        imported++;
      } catch (err: any) {
        errors.push(`Row ${i + 2}: ${err.message}`);
        skipped++;
      }
    }

    res.json({ imported, skipped, total: rows.length, errors: errors.slice(0, 10) });
  } catch (e: any) { console.error(e); res.status(500).json({ error: e.message || "Failed to import" }); }
});

router.get("/leads/:id/requirements", async (req, res) => {
  try {
    const leadId = parseInt(req.params.id);
    const requirements = await db.select().from(leadRequirementsTable)
      .where(eq(leadRequirementsTable.leadId, leadId))
      .orderBy(asc(leadRequirementsTable.srNo));
    res.json(requirements);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/leads/:id/requirements", async (req, res) => {
  try {
    const leadId = parseInt(req.params.id);
    const { requiredStaff, numberOfStaff, urgency, typeOfJob, location, packagePreferences } = req.body;
    const existing = await db.select({ maxSr: sql<number>`COALESCE(MAX(${leadRequirementsTable.srNo}), 0)` })
      .from(leadRequirementsTable).where(eq(leadRequirementsTable.leadId, leadId));
    const srNo = (existing[0]?.maxSr || 0) + 1;
    const requirement = await insertAndReturn(leadRequirementsTable, {
      leadId, srNo,
      requiredStaff: requiredStaff || null,
      numberOfStaff: numberOfStaff ? parseInt(numberOfStaff) : null,
      urgency: urgency || null,
      typeOfJob: typeOfJob || null,
      location: location || null,
      packagePreferences: packagePreferences || null,
    });
    res.status(201).json(requirement);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/leads/:id/requirements/:reqId", async (req, res) => {
  try {
    const leadId = parseInt(req.params.id);
    const reqId = parseInt(req.params.reqId);
    if (isNaN(leadId) || isNaN(reqId)) return res.status(400).json({ error: "Invalid IDs" });
    const { requiredStaff, numberOfStaff, urgency, typeOfJob, location, packagePreferences } = req.body;
    const [updated] = await db.update(leadRequirementsTable).set({
      requiredStaff: requiredStaff || null,
      numberOfStaff: numberOfStaff ? parseInt(numberOfStaff) : null,
      urgency: urgency || null,
      typeOfJob: typeOfJob || null,
      location: location || null,
      packagePreferences: packagePreferences || null,
    }).where(and(eq(leadRequirementsTable.id, reqId), eq(leadRequirementsTable.leadId, leadId))).returning();
    if (!updated) return res.status(404).json({ error: "Requirement not found" });
    res.json(updated);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/leads/:id/requirements/:reqId", async (req, res) => {
  try {
    const leadId = parseInt(req.params.id);
    const reqId = parseInt(req.params.reqId);
    if (isNaN(leadId) || isNaN(reqId)) return res.status(400).json({ error: "Invalid IDs" });
    await db.delete(leadRequirementsTable).where(and(eq(leadRequirementsTable.id, reqId), eq(leadRequirementsTable.leadId, leadId)));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/leads/:id/call-logs", async (req, res) => {
  try {
    const leadId = parseInt(req.params.id);
    if (isNaN(leadId)) return res.status(400).json({ error: "Invalid lead ID" });
    const logs = await db.select().from(leadCallLogsTable)
      .where(eq(leadCallLogsTable.leadId, leadId))
      .orderBy(desc(leadCallLogsTable.callDate));
    res.json(logs);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/leads/:id/call-logs", async (req, res) => {
  try {
    const leadId = parseInt(req.params.id);
    if (isNaN(leadId)) return res.status(400).json({ error: "Invalid lead ID" });
    const { callDate, duration, contactPerson, outcome, notes, nextCallDate, nextCallNotes, calledBy } = req.body;
    const log = await insertAndReturn(leadCallLogsTable, {
      leadId,
      callDate: callDate ? new Date(callDate) : new Date(),
      duration: duration || null,
      contactPerson: contactPerson || null,
      outcome: outcome || null,
      notes: notes || null,
      nextCallDate: nextCallDate ? new Date(nextCallDate) : null,
      nextCallNotes: nextCallNotes || null,
      calledBy: calledBy || null,
    });
    res.status(201).json(log);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/leads/:id/call-logs/:logId", async (req, res) => {
  try {
    const leadId = parseInt(req.params.id);
    const logId = parseInt(req.params.logId);
    if (isNaN(leadId) || isNaN(logId)) return res.status(400).json({ error: "Invalid IDs" });
    const { callDate, duration, contactPerson, outcome, notes, nextCallDate, nextCallNotes, calledBy } = req.body;
    const [updated] = await db.update(leadCallLogsTable).set({
      callDate: callDate ? new Date(callDate) : undefined,
      duration: duration || null,
      contactPerson: contactPerson || null,
      outcome: outcome || null,
      notes: notes || null,
      nextCallDate: nextCallDate ? new Date(nextCallDate) : null,
      nextCallNotes: nextCallNotes || null,
      calledBy: calledBy || null,
    }).where(and(eq(leadCallLogsTable.id, logId), eq(leadCallLogsTable.leadId, leadId))).returning();
    if (!updated) return res.status(404).json({ error: "Call log not found" });
    res.json(updated);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/leads/:id/call-logs/:logId", async (req, res) => {
  try {
    const leadId = parseInt(req.params.id);
    const logId = parseInt(req.params.logId);
    if (isNaN(leadId) || isNaN(logId)) return res.status(400).json({ error: "Invalid IDs" });
    await db.delete(leadCallLogsTable).where(and(eq(leadCallLogsTable.id, logId), eq(leadCallLogsTable.leadId, leadId)));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// ===================== Hiring Report (composite scoring) =====================

const RATING_TO_NUM: Record<string, number> = { poor: 1, average: 2, good: 3, strong: 4, excellent: 5 };

function avgRating(items: any[] | null | undefined): { avg: number; rated: number; total: number } {
  if (!Array.isArray(items) || items.length === 0) return { avg: 0, rated: 0, total: 0 };
  let sum = 0; let rated = 0;
  for (const it of items) {
    const r = it?.rating;
    if (r && RATING_TO_NUM[r]) { sum += RATING_TO_NUM[r]; rated++; }
  }
  return { avg: rated > 0 ? sum / rated : 0, rated, total: items.length };
}

function tierForScore(score: number, opts?: { insufficient?: boolean }): { tier: string; label: string; color: string; suggestion: string } {
  if (opts?.insufficient) return {
    tier: "insufficient", label: "Insufficient Data", color: "#94a3b8",
    suggestion: "Interviewer did not rate any of the required skill areas. Cannot provide a hiring recommendation until skill ratings are completed.",
  };
  if (score >= 80) return {
    tier: "strong_hire", label: "Strong Hire", color: "#15803d",
    suggestion: "Excellent fit. Move to offer immediately. Strong skill match and minimal concerns.",
  };
  if (score >= 65) return {
    tier: "hire", label: "Hire", color: "#10b981",
    suggestion: "Solid candidate. Recommended for hire after standard reference checks.",
  };
  if (score >= 50) return {
    tier: "hold", label: "Hold / Next Round", color: "#f59e0b",
    suggestion: "Borderline. Consider another interview round or compare with other candidates before deciding.",
  };
  return {
    tier: "reject", label: "Not Recommended", color: "#ef4444",
    suggestion: "Significant gaps in required skills or red flags. Recommend declining.",
  };
}

function scoreEvaluation(ev: any): {
  composite: number;
  jobSkillsScore: number; jobSkillsCovered: number; jobSkillsTotal: number;
  profileSkillsScore: number;
  softSkillsScore: number;
  overallRatingScore: number;
  redFlagCount: number;
  redFlagPenalty: number;
  insufficientData: boolean;
  jobSkillsRated: boolean;
  profileSkillsRated: boolean;
  softSkillsRated: boolean;
} {
  const job = avgRating(ev.skillsEvaluation as any[]);
  const profile = avgRating(ev.candidateSkillsEvaluation as any[]);
  const soft = avgRating(ev.otherEvaluation as any[]);
  const jobScore = job.rated > 0 ? job.avg * 20 : 0;
  const profileScore = profile.rated > 0 ? profile.avg * 20 : 0;
  const softScore = soft.rated > 0 ? soft.avg * 20 : 0;

  const baseWeights = { job: 0.5, profile: 0.2, soft: 0.3 };
  let weightSum = 0;
  let weighted = 0;
  if (job.rated > 0) { weighted += jobScore * baseWeights.job; weightSum += baseWeights.job; }
  if (profile.rated > 0) { weighted += profileScore * baseWeights.profile; weightSum += baseWeights.profile; }
  if (soft.rated > 0) { weighted += softScore * baseWeights.soft; weightSum += baseWeights.soft; }

  let overallRatingScore = 0;
  if (ev.overallRating && RATING_TO_NUM[ev.overallRating]) {
    overallRatingScore = RATING_TO_NUM[ev.overallRating] * 20;
  }

  // Job Skills is the core competency assessment (50% weight). Without it,
  // a candidate cannot be meaningfully scored — soft skills or profile alone
  // are not enough to support a hire recommendation.
  // Insufficient when:
  //  - no skill areas rated at all, OR
  //  - Job Skills (the primary 50%-weight area) was not rated.
  const insufficientData = weightSum === 0 || job.rated === 0;
  let composite = weightSum > 0 ? weighted / weightSum : 0;

  const flags = Array.isArray(ev.redFlags) ? ev.redFlags : [];
  const redFlagCount = flags.length;
  const redFlagPenalty = Math.min(redFlagCount * 5, 25);
  if (!insufficientData) {
    composite = Math.max(0, Math.min(100, composite - redFlagPenalty));
  } else {
    composite = 0;
  }

  return {
    composite: Math.round(composite),
    jobSkillsScore: Math.round(jobScore),
    jobSkillsCovered: job.rated,
    jobSkillsTotal: job.total,
    profileSkillsScore: Math.round(profileScore),
    softSkillsScore: Math.round(softScore),
    overallRatingScore: Math.round(overallRatingScore),
    redFlagCount,
    redFlagPenalty,
    insufficientData,
    jobSkillsRated: job.rated > 0,
    profileSkillsRated: profile.rated > 0,
    softSkillsRated: soft.rated > 0,
  };
}

router.get("/hiring-report", async (req, res) => {
  try {
    const jobIdRaw = req.query.jobId && req.query.jobId !== "all" ? parseInt(String(req.query.jobId)) : NaN;
    const jobId = Number.isFinite(jobIdRaw) ? jobIdRaw : null;
    const fromDate = req.query.fromDate ? String(req.query.fromDate) : "";
    const toDate = req.query.toDate ? String(req.query.toDate) : "";
    const minScoreRaw = req.query.minScore ? parseInt(String(req.query.minScore)) : 0;
    const minScore = Number.isFinite(minScoreRaw) ? Math.max(0, Math.min(100, minScoreRaw)) : 0;

    const conditions: any[] = [];
    if (jobId) conditions.push(eq(interviewEvaluationsTable.jobId, jobId));
    if (fromDate) conditions.push(sql`${interviewEvaluationsTable.interviewDate} >= ${fromDate}`);
    if (toDate) conditions.push(sql`${interviewEvaluationsTable.interviewDate} <= ${toDate}`);

    const baseQuery = db.select({
      id: interviewEvaluationsTable.id,
      candidateId: interviewEvaluationsTable.candidateId,
      jobId: interviewEvaluationsTable.jobId,
      interviewDate: interviewEvaluationsTable.interviewDate,
      interviewRound: interviewEvaluationsTable.interviewRound,
      interviewType: interviewEvaluationsTable.interviewType,
      interviewerName: interviewEvaluationsTable.interviewerName,
      overallRating: interviewEvaluationsTable.overallRating,
      finalDecision: interviewEvaluationsTable.finalDecision,
      redFlags: interviewEvaluationsTable.redFlags,
      skillsEvaluation: interviewEvaluationsTable.skillsEvaluation,
      candidateSkillsEvaluation: interviewEvaluationsTable.candidateSkillsEvaluation,
      otherEvaluation: interviewEvaluationsTable.otherEvaluation,
      candidateName: candidateProfilesTable.fullName,
      candidateEmail: candidateProfilesTable.email,
      jobTitle: publishedJobsTable.title,
      jobCompany: publishedJobsTable.company,
    })
      .from(interviewEvaluationsTable)
      .leftJoin(candidateProfilesTable, eq(candidateProfilesTable.id, interviewEvaluationsTable.candidateId))
      .leftJoin(publishedJobsTable, eq(publishedJobsTable.id, interviewEvaluationsTable.jobId));

    const rows = conditions.length > 0
      ? await baseQuery.where(and(...conditions)).orderBy(desc(interviewEvaluationsTable.interviewDate))
      : await baseQuery.orderBy(desc(interviewEvaluationsTable.interviewDate));

    // Group by candidate+job — average across rounds, keep latest decision/rating.
    const groupMap = new Map<string, {
      key: string;
      candidateId: number; candidateName: string; candidateEmail: string; candidateAvatar: string | null;
      jobId: number; jobTitle: string; jobCompany: string;
      rounds: any[];
    }>();

    for (const r of rows) {
      const key = `${r.candidateId}_${r.jobId}`;
      let g = groupMap.get(key);
      if (!g) {
        g = {
          key,
          candidateId: r.candidateId,
          candidateName: r.candidateName || `Candidate #${r.candidateId}`,
          candidateEmail: r.candidateEmail || "",
          candidateAvatar: null,
          jobId: r.jobId,
          jobTitle: r.jobTitle || `Job #${r.jobId}`,
          jobCompany: r.jobCompany || "",
          rounds: [],
        };
        groupMap.set(key, g);
      }
      g.rounds.push(r);
    }

    const candidates = Array.from(groupMap.values()).map(g => {
      // Sort rounds ascending; score each
      const rounds = g.rounds.slice().sort((a, b) => {
        const ra = a.interviewRound || 0, rb = b.interviewRound || 0;
        if (ra !== rb) return ra - rb;
        const da = a.interviewDate || ""; const db_ = b.interviewDate || "";
        if (da !== db_) return da < db_ ? -1 : 1;
        return (a.id || 0) - (b.id || 0);
      });
      const scoredRounds = rounds.map(ev => ({
        roundId: ev.id,
        round: ev.interviewRound || 1,
        date: ev.interviewDate,
        type: ev.interviewType,
        interviewer: ev.interviewerName,
        overallRating: ev.overallRating,
        finalDecision: ev.finalDecision,
        ...scoreEvaluation(ev),
      }));

      // Average ONLY across rounds that have enough data; rounds with no skill ratings
      // shouldn't drag the score to 0 or inflate it from overall rating alone.
      const usableRounds = scoredRounds.filter(x => !x.insufficientData);
      const allInsufficient = usableRounds.length === 0;
      const denom = allInsufficient ? scoredRounds.length : usableRounds.length;
      const source = allInsufficient ? scoredRounds : usableRounds;
      const avgComposite = source.reduce((a, x) => a + x.composite, 0) / Math.max(1, denom);
      // Per-area averages: only across rounds that actually rated that area.
      const avgArea = (key: "jobSkillsScore" | "profileSkillsScore" | "softSkillsScore", flag: "jobSkillsRated" | "profileSkillsRated" | "softSkillsRated") => {
        const rated = scoredRounds.filter(x => x[flag]);
        if (rated.length === 0) return null as number | null;
        return Math.round(rated.reduce((a, x) => a + x[key], 0) / rated.length);
      };
      const avgJobSkills = avgArea("jobSkillsScore", "jobSkillsRated");
      const avgProfileSkills = avgArea("profileSkillsScore", "profileSkillsRated");
      const avgSoft = avgArea("softSkillsScore", "softSkillsRated");
      const totalFlags = scoredRounds.reduce((a, x) => a + x.redFlagCount, 0);
      const latest = scoredRounds[scoredRounds.length - 1];
      const latestEval = rounds[rounds.length - 1];
      const composite = allInsufficient ? 0 : Math.round(avgComposite);
      const tier = tierForScore(composite, { insufficient: allInsufficient });

      // Decision alignment: did the interviewer's decision match the model tier?
      // Skip the comparison entirely when we don't have enough data to recommend.
      const expectedDecision = composite >= 65 ? "hire_recommend" : composite >= 50 ? "hold_next" : "reject";
      const actualDecision = latest.finalDecision || "";
      const decisionMatchesModel = allInsufficient || !actualDecision ? true :
        (expectedDecision === "hire_recommend" && ["hire", "recommended"].includes(actualDecision)) ||
        (expectedDecision === "hold_next" && ["hold", "next_interview"].includes(actualDecision)) ||
        (expectedDecision === "reject" && actualDecision === "reject");

      return {
        candidateId: g.candidateId,
        candidateName: g.candidateName,
        candidateEmail: g.candidateEmail,
        candidateAvatar: g.candidateAvatar,
        jobId: g.jobId,
        jobTitle: g.jobTitle,
        jobCompany: g.jobCompany,
        latestEvalId: latestEval.id,
        rounds: scoredRounds,
        roundCount: scoredRounds.length,
        composite,
        insufficientData: allInsufficient,
        jobSkillsScore: avgJobSkills,
        profileSkillsScore: avgProfileSkills,
        softSkillsScore: avgSoft,
        redFlagCount: totalFlags,
        latestDecision: latest.finalDecision,
        latestRating: latest.overallRating,
        latestDate: latest.date,
        latestInterviewer: latest.interviewer,
        tier: tier.tier,
        tierLabel: tier.label,
        tierColor: tier.color,
        suggestion: tier.suggestion,
        decisionMatchesModel,
      };
    })
      .filter(c => c.insufficientData || c.composite >= minScore)
      .sort((a, b) => {
        // Insufficient-data candidates always sink to the bottom regardless of score.
        if (a.insufficientData !== b.insufficientData) return a.insufficientData ? 1 : -1;
        return b.composite - a.composite;
      });

    // Stats — exclude candidates with insufficient data from score-based aggregates.
    const total = candidates.length;
    const scored = candidates.filter(c => !c.insufficientData);
    const tierCounts: Record<string, number> = { strong_hire: 0, hire: 0, hold: 0, reject: 0, insufficient: 0 };
    const scoreBuckets = [
      { range: "0-39", min: 0, max: 39, count: 0 },
      { range: "40-49", min: 40, max: 49, count: 0 },
      { range: "50-64", min: 50, max: 64, count: 0 },
      { range: "65-79", min: 65, max: 79, count: 0 },
      { range: "80-89", min: 80, max: 89, count: 0 },
      { range: "90-100", min: 90, max: 100, count: 0 },
    ];
    let avgScore = 0;
    let alignedCount = 0;
    for (const c of candidates) {
      tierCounts[c.tier] = (tierCounts[c.tier] || 0) + 1;
      if (c.insufficientData) continue;
      const b = scoreBuckets.find(x => c.composite >= x.min && c.composite <= x.max);
      if (b) b.count++;
      avgScore += c.composite;
      if (c.latestDecision && c.decisionMatchesModel) alignedCount++;
    }
    avgScore = scored.length > 0 ? Math.round(avgScore / scored.length) : 0;
    const decisionsMade = candidates.filter(c => c.latestDecision).length;
    const alignmentRate = decisionsMade > 0 ? Math.round((alignedCount / decisionsMade) * 100) : 0;

    // Per-job aggregates (only when not filtered to one)
    const jobAgg: Record<string, { jobId: number; jobTitle: string; total: number; avg: number; sum: number; strongHires: number }> = {};
    for (const c of candidates) {
      const key = String(c.jobId);
      if (!jobAgg[key]) jobAgg[key] = { jobId: c.jobId, jobTitle: c.jobTitle, total: 0, avg: 0, sum: 0, strongHires: 0 };
      jobAgg[key].total++;
      jobAgg[key].sum += c.composite;
      if (c.tier === "strong_hire" || c.tier === "hire") jobAgg[key].strongHires++;
    }
    const topJobs = Object.values(jobAgg).map(j => ({ ...j, avg: Math.round(j.sum / j.total) })).sort((a, b) => b.total - a.total).slice(0, 8);

    res.json({
      candidates,
      stats: {
        total,
        avgScore,
        strongHires: tierCounts.strong_hire,
        hires: tierCounts.hire,
        holds: tierCounts.hold,
        rejects: tierCounts.reject,
        decisionsMade,
        pending: total - decisionsMade,
        alignmentRate,
        topCandidate: candidates[0] || null,
      },
      tierCounts,
      scoreBuckets,
      topJobs,
      formula: {
        weights: { jobSkills: 0.5, profileSkills: 0.2, softSkills: 0.3 },
        ratingScale: { poor: 1, average: 2, good: 3, strong: 4, excellent: 5 },
        redFlagPenaltyPerFlag: 5,
        maxRedFlagPenalty: 25,
        tiers: [
          { min: 80, label: "Strong Hire" },
          { min: 65, label: "Hire" },
          { min: 50, label: "Hold / Next Round" },
          { min: 0, label: "Not Recommended" },
        ],
      },
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// ===================== Interview Schedules =====================

router.get("/jobs/:id/interview-schedules", async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    if (!jobId) return res.status(400).json({ error: "Invalid job id" });

    const [job] = await db.select().from(publishedJobsTable).where(eq(publishedJobsTable.id, jobId));
    if (!job) return res.status(404).json({ error: "Job not found" });

    const apps = await db.select({ a: jobApplicationsTable, c: candidateProfilesTable })
      .from(jobApplicationsTable)
      .innerJoin(candidateProfilesTable, eq(jobApplicationsTable.candidateId, candidateProfilesTable.id))
      .where(eq(jobApplicationsTable.jobId, jobId))
      .orderBy(desc(jobApplicationsTable.appliedAt));

    const schedules = await db.select().from(interviewSchedulesTable)
      .where(eq(interviewSchedulesTable.jobId, jobId))
      .orderBy(asc(interviewSchedulesTable.candidateId), asc(interviewSchedulesTable.roundNumber), asc(interviewSchedulesTable.id));
    const roundsByCandidate: Record<number, any[]> = {};
    for (const s of schedules) {
      (roundsByCandidate[s.candidateId] ||= []).push(s);
    }

    const interviewers = await db.select({
      id: adminUsersTable.id,
      fullName: adminUsersTable.fullName,
      email: adminUsersTable.email,
    }).from(adminUsersTable).where(eq(adminUsersTable.isActive, true)).orderBy(asc(adminUsersTable.fullName));

    const rows = apps.map(({ a, c }) => {
      const rounds = roundsByCandidate[c.id] || [];
      return {
        applicationId: a.id,
        applicationStatus: a.status,
        appliedAt: a.appliedAt,
        candidate: {
          id: c.id,
          fullName: c.fullName,
          email: c.email,
          phone: c.phone,
          avatar: c.avatar,
        },
        rounds,
        schedule: rounds[0] || null,
      };
    });

    res.json({ job: { id: job.id, title: job.title, companyName: job.companyName }, rows, interviewers });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/interview-schedules", async (req, res) => {
  try {
    const { id: scheduleId, jobId, candidateId, applicationId, roundNumber, roundLabel, interviewDate, interviewTime, interviewLink, status, interviewerId, notes, sendEmail: shouldSend } = req.body;
    if (!jobId || !candidateId) return res.status(400).json({ error: "jobId and candidateId required" });

    let interviewerName: string | null = null;
    let interviewerEmail: string | null = null;
    if (interviewerId) {
      const [u] = await db.select().from(adminUsersTable).where(eq(adminUsersTable.id, Number(interviewerId)));
      if (u) { interviewerName = u.fullName; interviewerEmail = u.email; }
    }

    let existing: any[] = [];
    if (scheduleId) {
      existing = await db.select().from(interviewSchedulesTable).where(eq(interviewSchedulesTable.id, Number(scheduleId)));
    }

    let saved: any;
    if (existing.length > 0) {
      [saved] = await db.update(interviewSchedulesTable).set({
        applicationId: applicationId ? Number(applicationId) : existing[0].applicationId,
        roundNumber: roundNumber ? Number(roundNumber) : existing[0].roundNumber,
        roundLabel: roundLabel ?? existing[0].roundLabel,
        interviewDate: interviewDate || null,
        interviewTime: interviewTime || null,
        interviewLink: interviewLink || null,
        status: status || existing[0].status,
        interviewerId: interviewerId ? Number(interviewerId) : null,
        interviewerName,
        notes: notes ?? existing[0].notes,
        updatedAt: new Date(),
      }).where(eq(interviewSchedulesTable.id, existing[0].id)).returning();
    } else {
      let nextRound = roundNumber ? Number(roundNumber) : 1;
      if (!roundNumber) {
        const allRounds = await db.select().from(interviewSchedulesTable).where(and(
          eq(interviewSchedulesTable.jobId, Number(jobId)),
          eq(interviewSchedulesTable.candidateId, Number(candidateId)),
        ));
        nextRound = allRounds.length === 0 ? 1 : Math.max(...allRounds.map(r => r.roundNumber || 1)) + 1;
      }
      [saved] = await db.insert(interviewSchedulesTable).values({
        jobId: Number(jobId),
        candidateId: Number(candidateId),
        applicationId: applicationId ? Number(applicationId) : null,
        roundNumber: nextRound,
        roundLabel: roundLabel || null,
        interviewDate: interviewDate || null,
        interviewTime: interviewTime || null,
        interviewLink: interviewLink || null,
        status: status || "scheduled",
        interviewerId: interviewerId ? Number(interviewerId) : null,
        interviewerName,
        notes: notes || null,
      }).returning();
    }

    let emailSent = false;
    if (shouldSend) {
      const [cand] = await db.select().from(candidateProfilesTable).where(eq(candidateProfilesTable.id, Number(candidateId)));
      const [job] = await db.select().from(publishedJobsTable).where(eq(publishedJobsTable.id, Number(jobId)));
      if (cand?.email && job) {
        const dateStr = saved.interviewDate || "TBD";
        const timeStr = saved.interviewTime || "TBD";
        const linkBlock = saved.interviewLink
          ? `<p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">Interview Link: <a href="${saved.interviewLink}" style="color:#2563eb;font-weight:600;">${saved.interviewLink}</a></p>`
          : "";
        const interviewerLine = interviewerName
          ? `<p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">Interviewer: <strong>${interviewerName}</strong></p>`
          : "";
        const notesBlock = saved.notes
          ? `<p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">Notes: ${saved.notes}</p>`
          : "";
        const html = `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:32px 16px;"><tr><td align="center">
          <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.1);">
            <tr><td style="background:#0f172a;padding:24px 32px;text-align:center;"><h1 style="margin:0;color:#fff;font-size:24px;font-weight:800;letter-spacing:-.5px;">GET<span style="color:#22c55e;">HIRED</span>360</h1></td></tr>
            <tr><td style="padding:32px;">
              <h2 style="margin:0 0 16px;color:#0f172a;font-size:22px;">Your Interview is Scheduled</h2>
              <p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">Hi ${cand.fullName || "Candidate"},</p>
              <p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">Your <strong>${saved.roundLabel || `Round ${saved.roundNumber}`}</strong> interview for the position of <strong>${job.title}</strong>${job.companyName ? ` at <strong>${job.companyName}</strong>` : ""} has been scheduled.</p>
              <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:16px 20px;margin:16px 0;">
                <p style="margin:0 0 6px;color:#1e40af;font-size:14px;"><strong>Date:</strong> ${dateStr}</p>
                <p style="margin:0;color:#1e40af;font-size:14px;"><strong>Time:</strong> ${timeStr}</p>
              </div>
              ${interviewerLine}
              ${linkBlock}
              ${notesBlock}
              <p style="margin:24px 0 0;color:#475569;font-size:15px;line-height:1.6;">Please be prepared and join on time. Reply to this email if you need to reschedule.</p>
            </td></tr>
            <tr><td style="background:#f8fafc;padding:20px 32px;text-align:center;border-top:1px solid #e2e8f0;"><p style="margin:0;color:#94a3b8;font-size:12px;">&copy; ${new Date().getFullYear()} GetHired360. All rights reserved.</p></td></tr>
          </table></td></tr></table></body></html>`;
        emailSent = await sendEmail({
          to: cand.email,
          subject: `Interview Scheduled — ${job.title}`,
          html,
        });
        if (emailSent) {
          await db.update(interviewSchedulesTable).set({ lastEmailSentAt: new Date() }).where(eq(interviewSchedulesTable.id, saved.id));
          saved.lastEmailSentAt = new Date();
        }
      }
    }

    res.json({ schedule: saved, emailSent });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/interview-schedules/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(interviewSchedulesTable).where(eq(interviewSchedulesTable.id, id));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/users", async (_req, res) => {
  try {
    const users = await db.select({
      id: adminUsersTable.id,
      fullName: adminUsersTable.fullName,
      email: adminUsersTable.email,
      role: adminUsersTable.role,
      roleId: adminUsersTable.roleId,
      phone: adminUsersTable.phone,
      avatar: adminUsersTable.avatar,
      isActive: adminUsersTable.isActive,
      createdAt: adminUsersTable.createdAt,
      updatedAt: adminUsersTable.updatedAt,
    }).from(adminUsersTable).orderBy(asc(adminUsersTable.fullName));
    res.json(users);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/users", async (req, res) => {
  try {
    const { fullName, email, password, role, roleId, phone, isActive } = req.body;
    if (!fullName || !email || !password) return res.status(400).json({ error: "Name, email and password are required" });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await insertAndReturn(adminUsersTable, {
      fullName,
      email,
      passwordHash,
      role: role || "recruiter",
      roleId: roleId || null,
      phone: phone || null,
      isActive: isActive !== undefined ? isActive : true,
    });
    res.status(201).json({ id: user.id, fullName: user.fullName, email: user.email, role: user.role, roleId: user.roleId, phone: user.phone, isActive: user.isActive, createdAt: user.createdAt });
  } catch (e: any) {
    if (e.message?.includes("unique") || e.code === "23505") return res.status(400).json({ error: "Email already exists" });
    console.error(e); res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/users/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { fullName, email, role, roleId, phone, isActive, password } = req.body;
    const updateData: any = { updatedAt: new Date() };
    if (fullName !== undefined) updateData.fullName = fullName;
    if (email !== undefined) updateData.email = email;
    if (role !== undefined) updateData.role = role;
    if (roleId !== undefined) updateData.roleId = roleId || null;
    if (phone !== undefined) updateData.phone = phone || null;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (password) updateData.passwordHash = await bcrypt.hash(password, 10);
    const updated = await updateAndReturn(adminUsersTable, updateData, eq(adminUsersTable.id, id));
    if (!updated) return res.status(404).json({ error: "User not found" });
    res.json({ id: updated.id, fullName: updated.fullName, email: updated.email, role: updated.role, roleId: updated.roleId, phone: updated.phone, isActive: updated.isActive, createdAt: updated.createdAt, updatedAt: updated.updatedAt });
  } catch (e: any) {
    if (e.message?.includes("unique") || e.code === "23505") return res.status(400).json({ error: "Email already exists" });
    console.error(e); res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/users/:id/reset-password", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
    const passwordHash = await bcrypt.hash(newPassword, 10);
    const updated = await updateAndReturn(adminUsersTable, { passwordHash, updatedAt: new Date() }, eq(adminUsersTable.id, id));
    if (!updated) return res.status(404).json({ error: "User not found" });
    res.json({ success: true, message: "Password reset successfully" });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/users/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(adminUsersTable).where(eq(adminUsersTable.id, id));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/roles", async (_req, res) => {
  try {
    const roles = await db.select().from(rolesTable).orderBy(asc(rolesTable.name));
    res.json(roles);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/roles/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [role] = await db.select().from(rolesTable).where(eq(rolesTable.id, id));
    if (!role) return res.status(404).json({ error: "Role not found" });
    res.json(role);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/roles", async (req, res) => {
  try {
    const { name, description, permissions } = req.body;
    if (!name) return res.status(400).json({ error: "Role name is required" });
    const role = await insertAndReturn(rolesTable, {
      name,
      description: description || null,
      permissions: permissions || {},
    });
    res.status(201).json(role);
  } catch (e: any) {
    if (e.message?.includes("unique") || e.code === "23505") return res.status(400).json({ error: "Role name already exists" });
    console.error(e); res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/roles/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, description, permissions, isActive } = req.body;
    const updated = await updateAndReturn(rolesTable, {
      name,
      description: description || null,
      permissions: permissions || {},
      isActive: isActive !== undefined ? isActive : true,
      updatedAt: new Date(),
    }, eq(rolesTable.id, id));
    if (!updated) return res.status(404).json({ error: "Role not found" });
    res.json(updated);
  } catch (e: any) {
    if (e.message?.includes("unique") || e.code === "23505") return res.status(400).json({ error: "Role name already exists" });
    console.error(e); res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/roles/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(rolesTable).where(eq(rolesTable.id, id));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/terms-conditions", async (req, res) => {
  try {
    const items = await db.select().from(termsConditionsTable).orderBy(desc(termsConditionsTable.createdAt));
    res.json(items);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/terms-conditions", async (req, res) => {
  try {
    const { name, description, content, isActive } = req.body;
    if (!name || !content) return res.status(400).json({ error: "Name and content are required" });
    const [item] = await db.insert(termsConditionsTable).values({
      name, description: description || null, content, isActive: isActive !== false,
    }).returning();
    res.json(item);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/terms-conditions/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, description, content, isActive } = req.body;
    const fields: any = { updatedAt: new Date() };
    if (name !== undefined) fields.name = name;
    if (description !== undefined) fields.description = description;
    if (content !== undefined) fields.content = content;
    if (isActive !== undefined) fields.isActive = isActive;
    const [item] = await db.update(termsConditionsTable).set(fields).where(eq(termsConditionsTable.id, id)).returning();
    if (!item) return res.status(404).json({ error: "Template not found" });
    res.json(item);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/terms-conditions/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(termsConditionsTable).where(eq(termsConditionsTable.id, id));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/documents", async (req, res) => {
  try {
    const docs = await db.select().from(policyDocumentsTable).orderBy(asc(policyDocumentsTable.sortOrder), desc(policyDocumentsTable.createdAt));
    res.json(docs);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/documents", async (req, res) => {
  try {
    const { title, content, category, isActive, sortOrder } = req.body;
    if (!title || !content) return res.status(400).json({ error: "Title and content are required" });
    const [doc] = await db.insert(policyDocumentsTable).values({
      title, content, category: category || "general", isActive: isActive !== false, sortOrder: sortOrder || 0,
    }).returning();
    res.json(doc);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/documents/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { title, content, category, isActive, sortOrder } = req.body;
    const fields: any = { updatedAt: new Date() };
    if (title !== undefined) fields.title = title;
    if (content !== undefined) fields.content = content;
    if (category !== undefined) fields.category = category;
    if (isActive !== undefined) fields.isActive = isActive;
    if (sortOrder !== undefined) fields.sortOrder = sortOrder;
    const [doc] = await db.update(policyDocumentsTable).set(fields).where(eq(policyDocumentsTable.id, id)).returning();
    if (!doc) return res.status(404).json({ error: "Document not found" });
    res.json(doc);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/documents/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(policyDocumentsTable).where(eq(policyDocumentsTable.id, id));
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// ═══════════════════════════════════════════════════════════════════════════
// ACTIVITY LOG
// ═══════════════════════════════════════════════════════════════════════════

router.get("/activity-logs", adminAuth, async (req, res) => {
  try {
    const { search, entityType, action, page = "1", limit = "25" } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 25));
    const offset = (pageNum - 1) * limitNum;

    const conditions: any[] = [];
    if (entityType && entityType !== "all") conditions.push(eq(activityLogsTable.entityType, entityType));
    if (action && action !== "all") conditions.push(eq(activityLogsTable.action, action));
    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      conditions.push(
        or(
          like(activityLogsTable.description, term),
          like(activityLogsTable.performedByName, term),
        )
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [logs, countResult] = await Promise.all([
      db.select().from(activityLogsTable)
        .where(where)
        .orderBy(desc(activityLogsTable.createdAt))
        .limit(limitNum)
        .offset(offset),
      db.select({ count: count() }).from(activityLogsTable).where(where),
    ]);

    res.json({ logs, total: countResult[0]?.count ?? 0 });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// ─── CMS SETTINGS ─────────────────────────────────────────────────────────────
router.get("/cms", adminAuth, async (_req, res) => {
  try {
    const settings = await db.select().from(cmsSettingsTable);
    const result: Record<string, any> = {};
    for (const s of settings) {
      try { result[s.key] = JSON.parse(s.value || "null"); }
      catch { result[s.key] = s.value; }
    }
    res.json(result);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/cms/:key", adminAuth, async (req, res) => {
  try {
    const { key } = req.params;
    const { value } = req.body;
    const strValue = typeof value === "string" ? value : JSON.stringify(value);
    const [setting] = await db.insert(cmsSettingsTable)
      .values({ key, value: strValue, updatedAt: new Date() })
      .onConflictDoUpdate({ target: cmsSettingsTable.key, set: { value: strValue, updatedAt: new Date() } })
      .returning();
    res.json(setting);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/cms/bulk", adminAuth, async (req, res) => {
  try {
    const { settings } = req.body;
    for (const [key, value] of Object.entries(settings || {})) {
      const strValue = typeof value === "string" ? value : JSON.stringify(value);
      await db.insert(cmsSettingsTable)
        .values({ key, value: strValue, updatedAt: new Date() })
        .onConflictDoUpdate({ target: cmsSettingsTable.key, set: { value: strValue, updatedAt: new Date() } });
    }
    res.json({ success: true });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

export default router;
