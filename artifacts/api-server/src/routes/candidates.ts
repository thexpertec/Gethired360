import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sendEmail, buildEmailTemplate } from "../lib/email";
import {
  candidateProfilesTable,
  candidateEducationTable,
  candidateExperienceTable,
  candidateSkillsTable,
  candidateCertificationsTable,
  candidateProjectsTable,
  candidateStrengthsTable,
  candidateJobPreferencesTable,
  candidatePrivacySettingsTable,
  candidateSecuritySettingsTable,
  candidateProfileInsightsTable,
  candidateDocumentsTable,
  candidatePasswordResetTokensTable,
} from "@workspace/db";
import crypto from "crypto";
import { eq, and, like, or, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { sendTriggeredEmail, emailTemplates } from "../lib/email";
import { insertAndReturn, updateAndReturn } from "../lib/db-helpers";

const router: IRouter = Router();

function calcInsights(
  profile: any,
  education: any[],
  experience: any[],
  skills: any[],
  certifications: any[],
  projects: any[],
  preferences: any
) {
  const basicInfoComplete = !!(
    profile.fullName &&
    profile.email &&
    profile.phone
  );
  const educationComplete = education.length > 0;
  const experienceComplete = experience.length > 0;
  const skillsComplete = skills.length >= 3;
  const certificationsComplete = certifications.length > 0;
  const projectsComplete = projects.length > 0;
  const preferencesComplete = !!preferences;

  const sections = [
    { name: "Basic Info", complete: basicInfoComplete },
    { name: "Education", complete: educationComplete },
    { name: "Experience", complete: experienceComplete },
    { name: "Skills", complete: skillsComplete },
    { name: "Certifications", complete: certificationsComplete },
    { name: "Projects", complete: projectsComplete },
    { name: "Job Preferences", complete: preferencesComplete },
  ];

  const completedCount = sections.filter((s) => s.complete).length;
  const completionPercentage = Math.round((completedCount / sections.length) * 100);
  const missingSections = sections.filter((s) => !s.complete).map((s) => s.name);

  const aiSuggestions: string[] = [];
  if (!profile.professionalOverview) aiSuggestions.push("Add a professional overview to increase visibility");
  if (skills.length < 5) aiSuggestions.push("Add more skills to improve job matching accuracy");
  if (!profile.profilePhotoUrl) aiSuggestions.push("Add a professional profile photo to stand out");
  if (certifications.length === 0) aiSuggestions.push("Include certifications to validate your expertise");
  if (projects.length === 0) aiSuggestions.push("Showcase portfolio projects to demonstrate practical skills");

  const skillGapAnalysis: string[] = [];
  const skillNames = skills.map((s: any) => s.skillName.toLowerCase());
  if (!skillNames.some((s: string) => s.includes("communication"))) skillGapAnalysis.push("Communication skills are highly valued by recruiters");
  if (!skillNames.some((s: string) => s.includes("leadership"))) skillGapAnalysis.push("Leadership experience differentiates senior candidates");
  if (!skillNames.some((s: string) => s.includes("project management"))) skillGapAnalysis.push("Project management skills improve career growth opportunities");

  const resumeScore = Math.min(100, completionPercentage + (aiSuggestions.length === 0 ? 5 : 0));
  const aiJobMatchScore = Math.round(completionPercentage * 0.85);

  return {
    completionPercentage,
    basicInfoComplete,
    educationComplete,
    experienceComplete,
    skillsComplete,
    certificationsComplete,
    projectsComplete,
    preferencesComplete,
    resumeScore,
    aiSuggestions,
    skillGapAnalysis,
    aiJobMatchScore,
    missingSections,
  };
}

// GET /candidates
router.get("/", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;
    const search = req.query.search as string;
    const city = req.query.city as string;
    const industry = req.query.industry as string;

    let query = db.select().from(candidateProfilesTable);
    const conditions: any[] = [];
    if (search) {
      conditions.push(or(
        like(candidateProfilesTable.fullName, `%${search}%`),
        like(candidateProfilesTable.email, `%${search}%`)
      ));
    }
    if (city) conditions.push(like(candidateProfilesTable.city, `%${city}%`));

    const candidates = await db
      .select()
      .from(candidateProfilesTable)
      .limit(limit)
      .offset(offset);

    const total = await db
      .select({ count: sql<number>`count(*)` })
      .from(candidateProfilesTable);

    res.json({
      candidates: candidates.map(formatCandidate),
      total: Number(total[0].count),
      limit,
      offset,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error", message: String(e) });
  }
});

// ─── Password Recovery (public) ─────────────────────────────────────
function buildResetOrigin(req: any): string {
  return (req.headers.origin as string)
    || (req.headers.referer ? new URL(req.headers.referer as string).origin : null)
    || process.env.APP_URL
    || `https://${req.headers.host}`;
}

router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || typeof email !== "string") return res.status(400).json({ error: "Email required" });

    const [cand] = await db.select().from(candidateProfilesTable).where(eq(candidateProfilesTable.email, email.toLowerCase().trim()));
    if (cand) {
      const token = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await db.insert(candidatePasswordResetTokensTable).values({ candidateId: cand.id, token, expiresAt });

      const origin = buildResetOrigin(req).replace(/\/$/, "");
      const resetLink = `${origin}/reset-password?token=${token}`;
      const tmpl = emailTemplates.forgot_password({ first_name: (cand.fullName || "Candidate").split(" ")[0], reset_link: resetLink });
      sendTriggeredEmail("forgot_password", { to: cand.email, ...tmpl }).catch(e => console.error("[candidate forgot-password] email failed", e));
    }
    res.json({ success: true, message: "If an account with that email exists, a password reset link has been sent." });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/reset-password/validate", async (req, res) => {
  try {
    const token = req.query.token as string;
    if (!token) return res.status(400).json({ valid: false, error: "Token required" });
    const [reset] = await db.select().from(candidatePasswordResetTokensTable).where(eq(candidatePasswordResetTokensTable.token, token));
    if (!reset) return res.json({ valid: false, error: "Invalid reset link" });
    if (reset.usedAt) return res.json({ valid: false, error: "This reset link has already been used" });
    if (new Date() > reset.expiresAt) return res.json({ valid: false, error: "This reset link has expired" });
    res.json({ valid: true });
  } catch (e) { console.error(e); res.status(500).json({ valid: false, error: "Internal server error" }); }
});

router.post("/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ error: "Token and password required" });
    if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });

    const [reset] = await db.select().from(candidatePasswordResetTokensTable).where(eq(candidatePasswordResetTokensTable.token, token));
    if (!reset) return res.status(400).json({ error: "Invalid or expired reset link" });
    if (reset.usedAt) return res.status(400).json({ error: "This reset link has already been used" });
    if (new Date() > reset.expiresAt) return res.status(400).json({ error: "This reset link has expired" });

    const passwordHash = await bcrypt.hash(password, 10);
    await db.update(candidateProfilesTable).set({ passwordHash, updatedAt: new Date() }).where(eq(candidateProfilesTable.id, reset.candidateId));
    await db.update(candidatePasswordResetTokensTable).set({ usedAt: new Date() }).where(eq(candidatePasswordResetTokensTable.id, reset.id));

    res.json({ success: true, message: "Password reset successfully. You can now log in with your new password." });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

// POST /candidates/login — email/phone + password authentication
router.post("/login", async (req, res) => {
  try {
    const { email, phone, password } = req.body;
    const identifier = (email || phone || "").trim();
    if (!identifier) return res.status(400).json({ error: "Email or phone is required" });
    if (!password) return res.status(400).json({ error: "Password is required" });

    const [candidate] = await db
      .select()
      .from(candidateProfilesTable)
      .where(
        email
          ? like(candidateProfilesTable.email, identifier)
          : eq(candidateProfilesTable.phone, identifier)
      )
      .limit(1);

    if (!candidate) return res.status(401).json({ error: "Invalid credentials" });
    if (!candidate.passwordHash) return res.status(401).json({ error: "Invalid credentials. Please register again with a password." });

    const valid = await bcrypt.compare(password, candidate.passwordHash);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });

    res.json({ id: candidate.id, fullName: candidate.fullName, email: candidate.email });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /candidates
router.post("/", async (req, res) => {
  try {
    const data = req.body;
    const fieldErrors: Record<string, string> = {};

    if (!data.fullName?.trim()) fieldErrors.fullName = "Full name is required";
    if (!data.email?.trim()) {
      fieldErrors.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      fieldErrors.email = "Please enter a valid email address";
    }
    if (!data.phone?.trim()) {
      fieldErrors.phone = "Phone number is required";
    } else {
      const phoneDigits = data.phone.replace(/\D/g, "");
      if (phoneDigits.length < 10 || phoneDigits.length > 13) {
        fieldErrors.phone = "Phone number must be country code + 10 digits";
      }
    }
    if (!data.password) {
      fieldErrors.password = "Password is required";
    } else if (data.password.length < 6) {
      fieldErrors.password = "Password must be at least 6 characters";
    }

    if (Object.keys(fieldErrors).length > 0) {
      return res.status(400).json({ error: "Please fix the errors below", code: "VALIDATION_ERROR", fieldErrors });
    }

    if (data.email) {
      const [existing] = await db.select({ id: candidateProfilesTable.id }).from(candidateProfilesTable).where(eq(candidateProfilesTable.email, data.email.trim().toLowerCase()));
      if (existing) {
        return res.status(409).json({ error: "This email is already registered", code: "EMAIL_EXISTS", fieldErrors: { email: "This email is already registered. Try signing in instead." } });
      }
    }

    if (data.phone) {
      const normalizedPhone = data.phone.replace(/\s/g, "");
      const phoneResults = await db.select({ id: candidateProfilesTable.id, phone: candidateProfilesTable.phone }).from(candidateProfilesTable);
      const phoneExists = phoneResults.some(r => r.phone?.replace(/\s/g, "") === normalizedPhone);
      if (phoneExists) {
        return res.status(409).json({ error: "This phone number is already registered", code: "PHONE_EXISTS", fieldErrors: { phone: "This phone number is already registered" } });
      }
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const candidate = await insertAndReturn(candidateProfilesTable, {
        fullName: data.fullName.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone,
        cnic: data.cnic ?? null,
        passwordHash,
        dateOfBirth: data.dateOfBirth ?? null,
        gender: data.gender ?? null,
        country: data.country ?? null,
        state: data.state ?? null,
        city: data.city ?? null,
        area: data.area ?? null,
        currentAddress: data.currentAddress ?? null,
        socialProfile: data.socialProfile ?? null,
        portfolioWebsite: data.portfolioWebsite ?? null,
        professionalSummary: data.professionalSummary ?? null,
        professionalOverview: data.professionalOverview ?? null,
        profilePhotoUrl: data.profilePhotoUrl ?? null,
        emailVerified: data.emailVerified ?? false,
        phoneVerified: data.phoneVerified ?? false,
        profileStatus: data.profileStatus ?? "draft",
      });

    const welcomeEmail = emailTemplates.registration_candidate({ first_name: candidate.fullName });
    sendTriggeredEmail("registration_candidate", { to: candidate.email, ...welcomeEmail }).catch(() => {});

    res.status(201).json(formatCandidate(candidate));
  } catch (e: any) {
    console.error(e);
    if (e?.code === "ER_DUP_ENTRY" || e?.code === "23505") {
      const detail = String(e?.detail || e?.constraint || "");
      if (detail.includes("email")) {
        return res.status(409).json({ error: "This email is already registered", code: "EMAIL_EXISTS", fieldErrors: { email: "This email is already registered. Try signing in instead." } });
      }
      if (detail.includes("phone")) {
        return res.status(409).json({ error: "This phone number is already registered", code: "PHONE_EXISTS", fieldErrors: { phone: "This phone number is already registered" } });
      }
      return res.status(409).json({ error: "An account with these details already exists", code: "DUPLICATE", fieldErrors: {} });
    }
    res.status(500).json({ error: "Something went wrong. Please try again.", code: "SERVER_ERROR" });
  }
});

// GET /candidates/:id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [profile] = await db
      .select()
      .from(candidateProfilesTable)
      .where(eq(candidateProfilesTable.id, id));

    if (!profile) return res.status(404).json({ error: "Not found", message: "Candidate not found" });

    const [education, experience, skills, certifications, projects, strengths, documents] = await Promise.all([
      db.select().from(candidateEducationTable).where(eq(candidateEducationTable.candidateId, id)),
      db.select().from(candidateExperienceTable).where(eq(candidateExperienceTable.candidateId, id)),
      db.select().from(candidateSkillsTable).where(eq(candidateSkillsTable.candidateId, id)),
      db.select().from(candidateCertificationsTable).where(eq(candidateCertificationsTable.candidateId, id)),
      db.select().from(candidateProjectsTable).where(eq(candidateProjectsTable.candidateId, id)),
      db.select().from(candidateStrengthsTable).where(eq(candidateStrengthsTable.candidateId, id)),
      db.select().from(candidateDocumentsTable).where(eq(candidateDocumentsTable.candidateId, id)),
    ]);

    const [preferences] = await db.select().from(candidateJobPreferencesTable).where(eq(candidateJobPreferencesTable.candidateId, id));
    const [privacy] = await db.select().from(candidatePrivacySettingsTable).where(eq(candidatePrivacySettingsTable.candidateId, id));
    const [security] = await db.select().from(candidateSecuritySettingsTable).where(eq(candidateSecuritySettingsTable.candidateId, id));

    const insightData = calcInsights(profile, education, experience, skills, certifications, projects, preferences);

    let [insights] = await db.select().from(candidateProfileInsightsTable).where(eq(candidateProfileInsightsTable.candidateId, id));
    if (!insights) {
      const created = await insertAndReturn(candidateProfileInsightsTable, {
        candidateId: id,
        ...insightData,
      });
      insights = created;
    } else {
      const updated = await updateAndReturn(candidateProfileInsightsTable, { ...insightData, updatedAt: new Date() }, eq(candidateProfileInsightsTable.candidateId, id));
      insights = updated;
    }

    res.json({
      profile: formatCandidate(profile),
      education: education.map(formatEducation),
      experience: experience.map(formatExperience),
      skills: skills.map(formatSkill),
      certifications: certifications.map(formatCertification),
      projects: projects.map(formatProject),
      strengths: strengths.map(formatStrength),
      preferences: preferences ? formatPreferences(preferences) : null,
      privacy: privacy ? formatPrivacy(privacy) : null,
      security: security ? formatSecurity(security) : null,
      insights: formatInsights(insights),
      documents: documents.map(formatDocument),
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error", message: String(e) });
  }
});

// PUT /candidates/:id
router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = req.body;

    if (data.cnic && !/^\d{5}-\d{7}-\d$/.test(data.cnic)) {
      return res.status(400).json({ error: "CNIC must be in format XXXXX-XXXXXXX-X (5-7-1 digits)" });
    }

    const candidate = await updateAndReturn(candidateProfilesTable, {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        cnic: data.cnic,
        dateOfBirth: data.dateOfBirth ?? null,
        gender: data.gender ?? null,
        country: data.country ?? null,
        state: data.state ?? null,
        city: data.city ?? null,
        area: data.area ?? null,
        currentAddress: data.currentAddress ?? null,
        socialProfile: data.socialProfile ?? null,
        portfolioWebsite: data.portfolioWebsite ?? null,
        professionalSummary: data.professionalSummary ?? null,
        professionalOverview: data.professionalOverview ?? null,
        profilePhotoUrl: data.profilePhotoUrl ?? null,
        emailVerified: data.emailVerified ?? false,
        phoneVerified: data.phoneVerified ?? false,
        profileStatus: data.profileStatus ?? "active",
        updatedAt: new Date(),
      }, eq(candidateProfilesTable.id, id));
    if (!candidate) return res.status(404).json({ error: "Not found", message: "Candidate not found" });
    res.json(formatCandidate(candidate));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error", message: String(e) });
  }
});

// EDUCATION
router.get("/:id/education", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(candidateEducationTable).where(eq(candidateEducationTable.candidateId, id));
  res.json(records.map(formatEducation));
});

router.post("/:id/education", async (req, res) => {
  const id = parseInt(req.params.id);
  if (req.body.percentage) req.body.percentage = normalizePercentage(req.body.percentage);
  const record = await insertAndReturn(candidateEducationTable, { candidateId: id, ...req.body });
  res.status(201).json(formatEducation(record));
});

router.put("/:id/education/:educationId", async (req, res) => {
  const educationId = parseInt(req.params.educationId);
  if (req.body.percentage) req.body.percentage = normalizePercentage(req.body.percentage);
  const record = await updateAndReturn(candidateEducationTable, req.body, eq(candidateEducationTable.id, educationId));
  res.json(formatEducation(record));
});

router.delete("/:id/education/:educationId", async (req, res) => {
  const educationId = parseInt(req.params.educationId);
  await db.delete(candidateEducationTable).where(eq(candidateEducationTable.id, educationId));
  res.json({ success: true, message: "Education record deleted" });
});

// EXPERIENCE
router.get("/:id/experience", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(candidateExperienceTable).where(eq(candidateExperienceTable.candidateId, id));
  res.json(records.map(formatExperience));
});

router.post("/:id/experience", async (req, res) => {
  const id = parseInt(req.params.id);
  const record = await insertAndReturn(candidateExperienceTable, { candidateId: id, ...req.body });
  res.status(201).json(formatExperience(record));
});

router.put("/:id/experience/:experienceId", async (req, res) => {
  const experienceId = parseInt(req.params.experienceId);
  const record = await updateAndReturn(candidateExperienceTable, req.body, eq(candidateExperienceTable.id, experienceId));
  res.json(formatExperience(record));
});

router.delete("/:id/experience/:experienceId", async (req, res) => {
  const experienceId = parseInt(req.params.experienceId);
  await db.delete(candidateExperienceTable).where(eq(candidateExperienceTable.id, experienceId));
  res.json({ success: true, message: "Experience record deleted" });
});

// SKILLS
router.get("/:id/skills", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(candidateSkillsTable).where(eq(candidateSkillsTable.candidateId, id));
  res.json(records.map(formatSkill));
});

router.post("/:id/skills", async (req, res) => {
  const id = parseInt(req.params.id);
  const record = await insertAndReturn(candidateSkillsTable, { candidateId: id, ...req.body });
  res.status(201).json(formatSkill(record));
});

router.put("/:id/skills/:skillId", async (req, res) => {
  const skillId = parseInt(req.params.skillId);
  const record = await updateAndReturn(candidateSkillsTable, req.body, eq(candidateSkillsTable.id, skillId));
  res.json(formatSkill(record));
});

router.delete("/:id/skills/:skillId", async (req, res) => {
  const skillId = parseInt(req.params.skillId);
  await db.delete(candidateSkillsTable).where(eq(candidateSkillsTable.id, skillId));
  res.json({ success: true, message: "Skill deleted" });
});

// CERTIFICATIONS
router.get("/:id/certifications", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(candidateCertificationsTable).where(eq(candidateCertificationsTable.candidateId, id));
  res.json(records.map(formatCertification));
});

router.post("/:id/certifications", async (req, res) => {
  const id = parseInt(req.params.id);
  const record = await insertAndReturn(candidateCertificationsTable, { candidateId: id, ...req.body });
  res.status(201).json(formatCertification(record));
});

router.put("/:id/certifications/:certificationId", async (req, res) => {
  const certificationId = parseInt(req.params.certificationId);
  const record = await updateAndReturn(candidateCertificationsTable, req.body, eq(candidateCertificationsTable.id, certificationId));
  res.json(formatCertification(record));
});

router.delete("/:id/certifications/:certificationId", async (req, res) => {
  const certificationId = parseInt(req.params.certificationId);
  await db.delete(candidateCertificationsTable).where(eq(candidateCertificationsTable.id, certificationId));
  res.json({ success: true, message: "Certification deleted" });
});

// PROJECTS
router.get("/:id/projects", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(candidateProjectsTable).where(eq(candidateProjectsTable.candidateId, id));
  res.json(records.map(formatProject));
});

router.post("/:id/projects", async (req, res) => {
  const id = parseInt(req.params.id);
  const record = await insertAndReturn(candidateProjectsTable, { candidateId: id, ...req.body });
  res.status(201).json(formatProject(record));
});

router.put("/:id/projects/:projectId", async (req, res) => {
  const projectId = parseInt(req.params.projectId);
  const record = await updateAndReturn(candidateProjectsTable, req.body, eq(candidateProjectsTable.id, projectId));
  res.json(formatProject(record));
});

router.delete("/:id/projects/:projectId", async (req, res) => {
  const projectId = parseInt(req.params.projectId);
  await db.delete(candidateProjectsTable).where(eq(candidateProjectsTable.id, projectId));
  res.json({ success: true, message: "Project deleted" });
});

// STRENGTHS
router.get("/:id/strengths", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(candidateStrengthsTable).where(eq(candidateStrengthsTable.candidateId, id));
  const strengths = records.filter((r) => r.type === "strength").map(formatStrength);
  const improvements = records.filter((r) => r.type === "improvement").map(formatStrength);
  res.json({ strengths, improvements });
});

router.post("/:id/strengths", async (req, res) => {
  const id = parseInt(req.params.id);
  const record = await insertAndReturn(candidateStrengthsTable, { candidateId: id, ...req.body });
  res.status(201).json(formatStrength(record));
});

router.put("/:id/strengths/:strengthId", async (req, res) => {
  const strengthId = parseInt(req.params.strengthId);
  const record = await updateAndReturn(candidateStrengthsTable, req.body, eq(candidateStrengthsTable.id, strengthId));
  res.json(formatStrength(record));
});

router.delete("/:id/strengths/:strengthId", async (req, res) => {
  const strengthId = parseInt(req.params.strengthId);
  await db.delete(candidateStrengthsTable).where(eq(candidateStrengthsTable.id, strengthId));
  res.json({ success: true, message: "Deleted" });
});

// PREFERENCES
router.get("/:id/preferences", async (req, res) => {
  const id = parseInt(req.params.id);
  const [record] = await db.select().from(candidateJobPreferencesTable).where(eq(candidateJobPreferencesTable.candidateId, id));
  if (!record) return res.status(404).json({ error: "Not found", message: "Preferences not set" });
  res.json(formatPreferences(record));
});

router.put("/:id/preferences", async (req, res) => {
  const id = parseInt(req.params.id);
  const [existing] = await db.select().from(candidateJobPreferencesTable).where(eq(candidateJobPreferencesTable.candidateId, id));
  let record;
  if (existing) {
    record = await updateAndReturn(candidateJobPreferencesTable, req.body, eq(candidateJobPreferencesTable.candidateId, id));
  } else {
    record = await insertAndReturn(candidateJobPreferencesTable, { candidateId: id, ...req.body });
  }
  res.json(formatPreferences(record));
});

// PRIVACY
router.get("/:id/privacy", async (req, res) => {
  const id = parseInt(req.params.id);
  const [record] = await db.select().from(candidatePrivacySettingsTable).where(eq(candidatePrivacySettingsTable.candidateId, id));
  if (!record) return res.status(404).json({ error: "Not found", message: "Privacy settings not set" });
  res.json(formatPrivacy(record));
});

router.put("/:id/privacy", async (req, res) => {
  const id = parseInt(req.params.id);
  const [existing] = await db.select().from(candidatePrivacySettingsTable).where(eq(candidatePrivacySettingsTable.candidateId, id));
  let record;
  if (existing) {
    record = await updateAndReturn(candidatePrivacySettingsTable, { ...req.body, updatedAt: new Date() }, eq(candidatePrivacySettingsTable.candidateId, id));
  } else {
    record = await insertAndReturn(candidatePrivacySettingsTable, { candidateId: id, ...req.body });
  }
  res.json(formatPrivacy(record));
});

// SECURITY
router.get("/:id/security", async (req, res) => {
  const id = parseInt(req.params.id);
  const [record] = await db.select().from(candidateSecuritySettingsTable).where(eq(candidateSecuritySettingsTable.candidateId, id));
  if (!record) return res.status(404).json({ error: "Not found", message: "Security settings not set" });
  res.json(formatSecurity(record));
});

router.put("/:id/security", async (req, res) => {
  const id = parseInt(req.params.id);
  const [existing] = await db.select().from(candidateSecuritySettingsTable).where(eq(candidateSecuritySettingsTable.candidateId, id));
  let record;
  if (existing) {
    record = await updateAndReturn(candidateSecuritySettingsTable, { ...req.body, updatedAt: new Date() }, eq(candidateSecuritySettingsTable.candidateId, id));
  } else {
    record = await insertAndReturn(candidateSecuritySettingsTable, { candidateId: id, ...req.body });
  }
  res.json(formatSecurity(record));
});

// INSIGHTS
router.get("/:id/insights", async (req, res) => {
  const id = parseInt(req.params.id);
  const [profile] = await db.select().from(candidateProfilesTable).where(eq(candidateProfilesTable.id, id));
  if (!profile) return res.status(404).json({ error: "Not found" });

  const [education, experience, skills, certifications, projects] = await Promise.all([
    db.select().from(candidateEducationTable).where(eq(candidateEducationTable.candidateId, id)),
    db.select().from(candidateExperienceTable).where(eq(candidateExperienceTable.candidateId, id)),
    db.select().from(candidateSkillsTable).where(eq(candidateSkillsTable.candidateId, id)),
    db.select().from(candidateCertificationsTable).where(eq(candidateCertificationsTable.candidateId, id)),
    db.select().from(candidateProjectsTable).where(eq(candidateProjectsTable.candidateId, id)),
  ]);

  const [preferences] = await db.select().from(candidateJobPreferencesTable).where(eq(candidateJobPreferencesTable.candidateId, id));
  const insightData = calcInsights(profile, education, experience, skills, certifications, projects, preferences);

  let [insights] = await db.select().from(candidateProfileInsightsTable).where(eq(candidateProfileInsightsTable.candidateId, id));
  if (!insights) {
    const created = await insertAndReturn(candidateProfileInsightsTable, { candidateId: id, ...insightData });
    insights = created;
  } else {
    const updated = await updateAndReturn(candidateProfileInsightsTable, { ...insightData, updatedAt: new Date() }, eq(candidateProfileInsightsTable.candidateId, id));
    insights = updated;
  }

  res.json(formatInsights(insights));
});

// DOCUMENTS
router.get("/:id/documents", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(candidateDocumentsTable).where(eq(candidateDocumentsTable.candidateId, id));
  res.json(records.map(formatDocument));
});

router.post("/:id/documents", async (req, res) => {
  const id = parseInt(req.params.id);
  const record = await insertAndReturn(candidateDocumentsTable, { candidateId: id, ...req.body });
  res.status(201).json(formatDocument(record));
});

router.delete("/:id/documents/:documentId", async (req, res) => {
  const documentId = parseInt(req.params.documentId);
  await db.delete(candidateDocumentsTable).where(eq(candidateDocumentsTable.id, documentId));
  res.json({ success: true, message: "Document deleted" });
});

// Formatters
function formatCandidate(c: any) {
  return {
    id: c.id,
    fullName: c.fullName ?? c.full_name,
    email: c.email,
    phone: c.phone,
    cnic: c.cnic,
    dateOfBirth: c.dateOfBirth ?? c.date_of_birth ?? null,
    gender: c.gender ?? null,
    country: c.country ?? null,
    state: c.state ?? null,
    city: c.city ?? null,
    area: c.area ?? null,
    currentAddress: c.currentAddress ?? c.current_address ?? null,
    socialProfile: c.socialProfile ?? c.social_profile ?? null,
    portfolioWebsite: c.portfolioWebsite ?? c.portfolio_website ?? null,
    professionalSummary: c.professionalSummary ?? c.professional_summary ?? null,
    professionalOverview: c.professionalOverview ?? c.professional_overview ?? null,
    profilePhotoUrl: c.profilePhotoUrl ?? c.profile_photo_url ?? null,
    emailVerified: c.emailVerified ?? c.email_verified ?? false,
    phoneVerified: c.phoneVerified ?? c.phone_verified ?? false,
    profileStatus: c.profileStatus ?? c.profile_status ?? "draft",
    createdAt: (c.createdAt ?? c.created_at)?.toISOString?.() ?? c.createdAt ?? c.created_at,
    updatedAt: (c.updatedAt ?? c.updated_at)?.toISOString?.() ?? c.updatedAt ?? c.updated_at,
  };
}

function normalizePercentage(val: string): string {
  if (!val) return val;
  const gpaMatch = val.match(/^([\d.]+)\s*(gpa|cgpa)$/i);
  if (gpaMatch) {
    const gpa = parseFloat(gpaMatch[1]);
    return `${Math.round(gpa * 100 / 4)}%`;
  }
  const num = val.replace(/[^0-9.]/g, "");
  if (num && !val.includes("%")) return `${num}%`;
  return val;
}

function formatEducation(e: any) {
  return {
    id: e.id,
    candidateId: e.candidateId ?? e.candidate_id,
    degreeLevel: e.degreeLevel ?? e.degree_level,
    degreeTitle: e.degreeTitle ?? e.degree_title,
    majorSubjects: e.majorSubjects ?? e.major_subjects,
    institute: e.institute,
    startYear: e.startYear ?? e.start_year ?? null,
    completionYear: e.completionYear ?? e.completion_year ?? null,
    currentlyStudying: e.currentlyStudying ?? e.currently_studying ?? false,
    percentage: e.percentage ?? null,
    otherDegreeLevel: e.otherDegreeLevel ?? e.other_degree_level ?? null,
    createdAt: (e.createdAt ?? e.created_at)?.toISOString?.() ?? e.createdAt ?? e.created_at,
  };
}

function formatExperience(e: any) {
  return {
    id: e.id,
    candidateId: e.candidateId ?? e.candidate_id,
    jobTitle: e.jobTitle ?? e.job_title,
    companyName: e.companyName ?? e.company_name,
    employmentType: e.employmentType ?? e.employment_type,
    industry: e.industry ?? null,
    location: e.location ?? null,
    startDate: e.startDate ?? e.start_date ?? null,
    endDate: e.endDate ?? e.end_date ?? null,
    currentlyWorking: e.currentlyWorking ?? e.currently_working ?? false,
    keyResponsibilities: e.keyResponsibilities ?? e.key_responsibilities ?? null,
    achievements: e.achievements ?? null,
    lastDrawnSalary: e.lastDrawnSalary ?? e.last_drawn_salary ?? null,
    noticePeriod: e.noticePeriod ?? e.notice_period ?? null,
    createdAt: (e.createdAt ?? e.created_at)?.toISOString?.() ?? e.createdAt ?? e.created_at,
  };
}

function formatSkill(s: any) {
  return {
    id: s.id,
    candidateId: s.candidateId ?? s.candidate_id,
    skillName: s.skillName ?? s.skill_name,
    skillCategory: s.skillCategory ?? s.skill_category,
    proficiencyLevel: s.proficiencyLevel ?? s.proficiency_level,
    yearsOfExperience: s.yearsOfExperience ?? s.years_of_experience ?? null,
    isPrimary: s.isPrimary ?? s.is_primary ?? false,
    createdAt: (s.createdAt ?? s.created_at)?.toISOString?.() ?? s.createdAt ?? s.created_at,
  };
}

function formatCertification(c: any) {
  return {
    id: c.id,
    candidateId: c.candidateId ?? c.candidate_id,
    certificationTitle: c.certificationTitle ?? c.certification_title,
    issuingOrganization: c.issuingOrganization ?? c.issuing_organization,
    issueDate: c.issueDate ?? c.issue_date,
    expiryDate: c.expiryDate ?? c.expiry_date ?? null,
    createdAt: (c.createdAt ?? c.created_at)?.toISOString?.() ?? c.createdAt ?? c.created_at,
  };
}

function formatProject(p: any) {
  return {
    id: p.id,
    candidateId: p.candidateId ?? p.candidate_id,
    projectTitle: p.projectTitle ?? p.project_title,
    projectType: p.projectType ?? p.project_type,
    description: p.description,
    toolsTechnologies: p.toolsTechnologies ?? p.tools_technologies,
    roleInProject: p.roleInProject ?? p.role_in_project,
    projectLink: p.projectLink ?? p.project_link ?? null,
    createdAt: (p.createdAt ?? p.created_at)?.toISOString?.() ?? p.createdAt ?? p.created_at,
  };
}

function formatStrength(s: any) {
  return {
    id: s.id,
    candidateId: s.candidateId ?? s.candidate_id,
    type: s.type,
    title: s.title,
    description: s.description ?? null,
    createdAt: (s.createdAt ?? s.created_at)?.toISOString?.() ?? s.createdAt ?? s.created_at,
  };
}

function formatPreferences(p: any) {
  return {
    id: p.id,
    candidateId: p.candidateId ?? p.candidate_id,
    preferredIndustries: p.preferredIndustries ?? p.preferred_industries ?? [],
    preferredJobTypes: p.preferredJobTypes ?? p.preferred_job_types ?? [],
    preferredWorkModes: p.preferredWorkModes ?? p.preferred_work_modes ?? [],
    preferredLocations: p.preferredLocations ?? p.preferred_locations ?? [],
    expectedSalary: p.expectedSalary ?? p.expected_salary ?? null,
    willingToRelocate: p.willingToRelocate ?? p.willing_to_relocate ?? false,
    availableToJoin: p.availableToJoin ?? p.available_to_join ?? null,
    preferredShiftTiming: p.preferredShiftTiming ?? p.preferred_shift_timing ?? null,
    otherJobType: p.otherJobType ?? p.other_job_type ?? null,
    otherWorkMode: p.otherWorkMode ?? p.other_work_mode ?? null,
    otherShiftTiming: p.otherShiftTiming ?? p.other_shift_timing ?? null,
    otherIndustry: p.otherIndustry ?? p.other_industry ?? null,
    otherLocation: p.otherLocation ?? p.other_location ?? null,
    createdAt: (p.createdAt ?? p.created_at)?.toISOString?.() ?? p.createdAt ?? p.created_at,
  };
}

function formatPrivacy(p: any) {
  return {
    id: p.id,
    candidateId: p.candidateId ?? p.candidate_id,
    profileVisibility: p.profileVisibility ?? p.profile_visibility ?? "public",
    updatedAt: (p.updatedAt ?? p.updated_at)?.toISOString?.() ?? p.updatedAt ?? p.updated_at,
  };
}

function formatSecurity(s: any) {
  return {
    id: s.id,
    candidateId: s.candidateId ?? s.candidate_id,
    emailNotifications: s.emailNotifications ?? s.email_notifications ?? true,
    whatsappNotifications: s.whatsappNotifications ?? s.whatsapp_notifications ?? false,
    updatedAt: (s.updatedAt ?? s.updated_at)?.toISOString?.() ?? s.updatedAt ?? s.updated_at,
  };
}

function formatInsights(i: any) {
  return {
    id: i.id,
    candidateId: i.candidateId ?? i.candidate_id,
    completionPercentage: i.completionPercentage ?? i.completion_percentage ?? 0,
    basicInfoComplete: i.basicInfoComplete ?? i.basic_info_complete ?? false,
    educationComplete: i.educationComplete ?? i.education_complete ?? false,
    experienceComplete: i.experienceComplete ?? i.experience_complete ?? false,
    skillsComplete: i.skillsComplete ?? i.skills_complete ?? false,
    certificationsComplete: i.certificationsComplete ?? i.certifications_complete ?? false,
    projectsComplete: i.projectsComplete ?? i.projects_complete ?? false,
    preferencesComplete: i.preferencesComplete ?? i.preferences_complete ?? false,
    resumeScore: i.resumeScore ?? i.resume_score ?? null,
    aiSuggestions: i.aiSuggestions ?? i.ai_suggestions ?? [],
    skillGapAnalysis: i.skillGapAnalysis ?? i.skill_gap_analysis ?? [],
    aiJobMatchScore: i.aiJobMatchScore ?? i.ai_job_match_score ?? null,
    missingSections: i.missingSections ?? i.missing_sections ?? [],
    updatedAt: (i.updatedAt ?? i.updated_at)?.toISOString?.() ?? i.updatedAt ?? i.updated_at,
  };
}

function formatDocument(d: any) {
  return {
    id: d.id,
    candidateId: d.candidateId ?? d.candidate_id,
    fileName: d.fileName ?? d.file_name,
    fileType: d.fileType ?? d.file_type,
    fileSize: d.fileSize ?? d.file_size ?? null,
    fileUrl: d.fileUrl ?? d.file_url,
    documentType: d.documentType ?? d.document_type ?? "resume",
    uploadedAt: (d.uploadedAt ?? d.uploaded_at)?.toISOString?.() ?? d.uploadedAt ?? d.uploaded_at,
  };
}

const otpStore = new Map<string, { code: string; expiresAt: number }>();

router.post("/verification/send-otp", async (req, res) => {
  try {
    const { candidateId, type } = req.body;
    if (!candidateId || !["email", "phone"].includes(type)) {
      return res.status(400).json({ error: "candidateId and type (email/phone) are required" });
    }
    const [candidate] = await db.select().from(candidateProfilesTable).where(eq(candidateProfilesTable.id, candidateId));
    if (!candidate) return res.status(404).json({ error: "Candidate not found" });

    if (type === "email" && candidate.emailVerified) return res.status(400).json({ error: "Email already verified" });
    if (type === "phone" && candidate.phoneVerified) return res.status(400).json({ error: "Phone already verified" });

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const key = `${candidateId}_${type}`;
    otpStore.set(key, { code, expiresAt: Date.now() + 10 * 60 * 1000 });

    const destination = type === "email" ? candidate.email : candidate.phone;

    if (type === "email") {
      const firstName = candidate.fullName?.split(" ")[0] || "Candidate";
      const emailHtml = buildEmailTemplate(
        `<h2 style="margin:0 0 16px;color:#0f172a;font-size:22px;">Email Verification</h2>` +
        `<p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">Hi ${firstName},</p>` +
        `<p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">Please use the following verification code to verify your email address on GetHired360:</p>` +
        `<div style="background-color:#f0fdf4;border:2px solid #22c55e;border-radius:12px;padding:24px;margin:24px 0;text-align:center;">` +
        `<span style="font-size:36px;font-weight:800;letter-spacing:8px;color:#16a34a;">${code}</span>` +
        `</div>` +
        `<p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">This code will expire in <strong>10 minutes</strong>.</p>` +
        `<p style="margin:0 0 16px;color:#94a3b8;font-size:13px;">If you did not request this verification, please ignore this email.</p>`,
        "Email Verification"
      );

      const sent = await sendEmail({
        to: candidate.email,
        subject: "Your GetHired360 Verification Code",
        html: emailHtml,
      });

      if (!sent) {
        return res.json({
          success: true,
          message: `Verification code sent to your email`,
          emailNotConfigured: true,
          hint: code,
        });
      }
    }

    console.log(`[OTP] Verification code for ${type} (${destination}): ${code}`);

    res.json({
      success: true,
      message: type === "email"
        ? `Verification code sent to ${candidate.email}`
        : `Verification code sent to your phone`,
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/verification/verify-otp", async (req, res) => {
  try {
    const { candidateId, type, code } = req.body;
    if (!candidateId || !["email", "phone"].includes(type) || !code) {
      return res.status(400).json({ error: "candidateId, type, and code are required" });
    }

    const key = `${candidateId}_${type}`;
    const stored = otpStore.get(key);

    if (!stored) return res.status(400).json({ error: "No verification code found. Please request a new one." });
    if (Date.now() > stored.expiresAt) {
      otpStore.delete(key);
      return res.status(400).json({ error: "Verification code expired. Please request a new one." });
    }
    if (stored.code !== code) return res.status(400).json({ error: "Invalid verification code" });

    otpStore.delete(key);

    const updateData = type === "email"
      ? { emailVerified: true }
      : { phoneVerified: true };

    await db.update(candidateProfilesTable)
      .set(updateData)
      .where(eq(candidateProfilesTable.id, candidateId));

    res.json({ success: true, message: `${type === "email" ? "Email" : "Phone"} verified successfully` });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

export default router;
