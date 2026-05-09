import { Router } from "express";
import { db } from "@workspace/db";
import { employersTable, employerRequirementsTable, proposalCommentsTable, masterSkillCategoriesTable, masterSkillSubcategoriesTable, masterSkillsTable, policyDocumentsTable, termsConditionsTable, employerPasswordResetTokensTable, leadsTable } from "@workspace/db/schema";
import crypto from "crypto";
import { eq, desc, and, inArray } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { sendTriggeredEmail, sendEmail, emailTemplates, getAdminNotificationEmail, buildEmailTemplate } from "../lib/email";
import { insertAndReturn, updateAndReturn } from "../lib/db-helpers";

const router = Router();

router.post("/register", async (req, res) => {
  try {
    const { employerName, email, phone, companyName, password } = req.body;

    if (!employerName || !email || !phone || !companyName || !password) {
      return res.status(400).json({ error: "All fields are required: name, email, phone, company name, and password." });
    }

    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      return res.status(400).json({ error: "Phone number must be country code + 10 digits." });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const existing = await db
      .select({ id: employersTable.id })
      .from(employersTable)
      .where(eq(employersTable.email, email.trim().toLowerCase()))
      .limit(1);

    if (existing.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const [employer] = await db
      .insert(employersTable)
      .values({
        employerName: employerName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        companyName: companyName.trim(),
        passwordHash,
        isSignupLead: true,
      })
      .returning({
        id: employersTable.id,
        employerName: employersTable.employerName,
        companyName: employersTable.companyName,
        email: employersTable.email,
      });

    const welcomeEmail = emailTemplates.registration_employer({ first_name: employer.employerName, company_name: employer.companyName });
    sendTriggeredEmail("registration_employer", { to: employer.email, ...welcomeEmail }).catch(() => {});

    // Also create a Lead so the signup appears in the admin Leads pipeline
    try {
      await db.insert(leadsTable).values({
        name: employer.employerName,
        companyName: employer.companyName,
        phone: phone.trim(),
        email: employer.email,
        source: "Signed Up",
        status: "New",
        note: `Self-registered via employer signup form. Employer ID: ${employer.id}`,
      });
    } catch (_leadErr) {
      // Non-blocking — lead creation failure should not prevent registration
    }

    return res.status(201).json(employer);
  } catch (err: any) {
    console.error("Employer register error:", err);
    if (err.code === "23505") {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    return res.status(500).json({ error: "Registration failed." });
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

    const [employer] = await db.select().from(employersTable).where(eq(employersTable.email, email.toLowerCase().trim()));
    if (employer && employer.isActive) {
      const token = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await db.insert(employerPasswordResetTokensTable).values({ employerId: employer.id, token, expiresAt });

      const origin = buildResetOrigin(req).replace(/\/$/, "");
      const resetLink = `${origin}/employer-reset-password?token=${token}`;
      const tmpl = emailTemplates.forgot_password({ first_name: (employer.employerName || "Employer").split(" ")[0], reset_link: resetLink });
      sendTriggeredEmail("forgot_password", { to: employer.email, ...tmpl }).catch(e => console.error("[employer forgot-password] email failed", e));
    }
    res.json({ success: true, message: "If an account with that email exists, a password reset link has been sent." });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/reset-password/validate", async (req, res) => {
  try {
    const token = req.query.token as string;
    if (!token) return res.status(400).json({ valid: false, error: "Token required" });
    const [reset] = await db.select().from(employerPasswordResetTokensTable).where(eq(employerPasswordResetTokensTable.token, token));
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

    const [reset] = await db.select().from(employerPasswordResetTokensTable).where(eq(employerPasswordResetTokensTable.token, token));
    if (!reset) return res.status(400).json({ error: "Invalid or expired reset link" });
    if (reset.usedAt) return res.status(400).json({ error: "This reset link has already been used" });
    if (new Date() > reset.expiresAt) return res.status(400).json({ error: "This reset link has expired" });

    const passwordHash = await bcrypt.hash(password, 10);
    await db.update(employersTable).set({ passwordHash, updatedAt: new Date() }).where(eq(employersTable.id, reset.employerId));
    await db.update(employerPasswordResetTokensTable).set({ usedAt: new Date() }).where(eq(employerPasswordResetTokensTable.id, reset.id));

    res.json({ success: true, message: "Password reset successfully. You can now log in with your new password." });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const [employer] = await db
      .select()
      .from(employersTable)
      .where(eq(employersTable.email, email.trim().toLowerCase()))
      .limit(1);

    if (!employer || !employer.passwordHash) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    if (!employer.isActive) {
      return res.status(403).json({ error: "Your account has been deactivated. Please contact support." });
    }

    const valid = await bcrypt.compare(password, employer.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    return res.json({
      id: employer.id,
      employerName: employer.employerName,
      companyName: employer.companyName,
      email: employer.email,
      phone: employer.phone,
    });
  } catch (err) {
    console.error("Employer login error:", err);
    return res.status(500).json({ error: "Login failed." });
  }
});

router.get("/me/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [employer] = await db
      .select({
        id: employersTable.id,
        employerName: employersTable.employerName,
        email: employersTable.email,
        phone: employersTable.phone,
        companyName: employersTable.companyName,
        designation: employersTable.designation,
        industry: employersTable.industry,
        companySize: employersTable.companySize,
        website: employersTable.website,
        location: employersTable.location,
        aboutCompany: employersTable.aboutCompany,
        emailVerified: employersTable.emailVerified,
        phoneVerified: employersTable.phoneVerified,
        createdAt: employersTable.createdAt,
      })
      .from(employersTable)
      .where(eq(employersTable.id, id))
      .limit(1);

    if (!employer) {
      return res.status(404).json({ error: "Employer not found." });
    }

    return res.json(employer);
  } catch (err) {
    console.error("Employer me error:", err);
    return res.status(500).json({ error: "Failed to fetch employer profile." });
  }
});

router.post("/requirements", async (req, res) => {
  try {
    const {
      employerId, companyName, contactPerson, contactEmail, contactPhone,
      jobTitle, department, jobCategory, jobSubcategory,
      numberOfPositions, jobType, workMode, location,
      experienceMin, experienceMax, requiredEducation, requiredDegree,
      requiredSkills, preferredCertifications,
      salaryMin, salaryMax, salaryNegotiable, joiningDate,
      jobDescription, responsibilities, additionalRequirements, benefits,
    } = req.body;

    if (!companyName || !jobTitle) {
      return res.status(400).json({ error: "Company name and job title are required." });
    }

    const requirement = await insertAndReturn(employerRequirementsTable, {
        employerId: employerId ? parseInt(employerId) : null,
        companyName,
        contactPerson: contactPerson || null,
        contactEmail: contactEmail || null,
        contactPhone: contactPhone || null,
        jobTitle,
        department: department || null,
        jobCategory: jobCategory || null,
        jobSubcategory: jobSubcategory || null,
        numberOfPositions: numberOfPositions ? parseInt(numberOfPositions) : 1,
        jobType: jobType || "Full-time",
        workMode: workMode || "On-site",
        location: location || null,
        experienceMin: experienceMin ? parseInt(experienceMin) : null,
        experienceMax: experienceMax ? parseInt(experienceMax) : null,
        requiredEducation: requiredEducation || null,
        requiredDegree: requiredDegree || null,
        requiredSkills: requiredSkills || [],
        preferredCertifications: preferredCertifications || [],
        salaryMin: salaryMin ? parseInt(salaryMin) : null,
        salaryMax: salaryMax ? parseInt(salaryMax) : null,
        salaryNegotiable: salaryNegotiable || false,
        joiningDate: joiningDate || null,
        jobDescription: jobDescription || null,
        responsibilities: responsibilities || null,
        additionalRequirements: additionalRequirements || null,
        benefits: benefits || null,
        submittedBy: contactPerson || companyName,
        status: "submitted",
      });

    if (contactEmail) {
      const reqEmail = emailTemplates.requirementSubmitted({ first_name: contactPerson || companyName, job_title: jobTitle, company_name: companyName });
      sendTriggeredEmail("requirementSubmitted", { to: contactEmail, ...reqEmail }).catch(() => {});
    }

    getAdminNotificationEmail().then(adminEmail => {
      if (adminEmail) {
        const adminNotif = emailTemplates.adminNotification(
          `New Requirement: ${jobTitle}`,
          `A new hiring requirement has been submitted by <strong>${companyName}</strong> for the position of <strong>${jobTitle}</strong> (${numberOfPositions || 1} position${(numberOfPositions || 1) > 1 ? "s" : ""}). Please review it in the admin dashboard.`
        );
        sendTriggeredEmail("adminNotification", { to: adminEmail, ...adminNotif }).catch(() => {});
      }
    }).catch(() => {});

    return res.status(201).json(requirement);
  } catch (err) {
    console.error("Employer requirements submit error:", err);
    return res.status(500).json({ error: "Failed to submit requirements." });
  }
});

router.get("/requirements/:employerId", async (req, res) => {
  try {
    const employerId = parseInt(req.params.employerId);
    const requirements = await db
      .select()
      .from(employerRequirementsTable)
      .where(eq(employerRequirementsTable.employerId, employerId))
      .orderBy(desc(employerRequirementsTable.createdAt));

    return res.json(requirements);
  } catch (err) {
    console.error("Employer requirements list error:", err);
    return res.status(500).json({ error: "Failed to fetch requirements." });
  }
});

router.get("/proposal/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [requirement] = await db.select().from(employerRequirementsTable).where(eq(employerRequirementsTable.id, id));
    if (!requirement) return res.status(404).json({ error: "Proposal not found" });

    let employer = null;
    if (requirement.employerId) {
      const [emp] = await db.select({
        companyName: employersTable.companyName,
        location: employersTable.location,
        website: employersTable.website,
        industry: employersTable.industry,
      }).from(employersTable).where(eq(employersTable.id, requirement.employerId));
      employer = emp || null;
    }

    let documents: any[] = [];
    const docIds = (requirement.documentIds as number[]) || [];
    if (docIds.length > 0) {
      documents = await db.select({
        id: policyDocumentsTable.id,
        title: policyDocumentsTable.title,
        content: policyDocumentsTable.content,
        category: policyDocumentsTable.category,
      }).from(policyDocumentsTable).where(
        and(inArray(policyDocumentsTable.id, docIds), eq(policyDocumentsTable.isActive, true))
      );
    }

    let termsConditions: any[] = [];
    const tcIds = (requirement.termsConditionsIds as number[]) || [];
    if (tcIds.length > 0) {
      termsConditions = await db.select({
        id: termsConditionsTable.id,
        name: termsConditionsTable.name,
        description: termsConditionsTable.description,
        content: termsConditionsTable.content,
      }).from(termsConditionsTable).where(
        and(inArray(termsConditionsTable.id, tcIds), eq(termsConditionsTable.isActive, true))
      );
    }

    const { adminNotes, ...publicData } = requirement;
    res.json({ ...publicData, employer, documents, termsConditions });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.put("/proposal/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [existing] = await db.select().from(employerRequirementsTable).where(eq(employerRequirementsTable.id, id));
    if (!existing) return res.status(404).json({ error: "Proposal not found" });

    const VALID_JOB_TYPES = ["Full-time", "Part-time", "Contract", "Freelance", "Internship"];
    const VALID_WORK_MODES = ["On-site", "Remote", "Hybrid"];
    const VALID_PACKAGES = ["starter", "professional", "premium"];
    const VALID_STAGES = ["requirement", "sourcing", "screening", "shortlisted", "interview_scheduled", "interview_completed", "evaluation", "offered", "hired", "closed"];

    const allowedFields = [
      "companyName", "companyAddress", "contactPerson", "contactEmail", "contactPhone",
      "jobTitle", "department", "jobCategory", "jobSubcategory",
      "numberOfPositions", "jobType", "workMode", "location",
      "experienceMin", "experienceMax", "requiredEducation", "requiredDegree",
      "requiredSkills", "skillIds", "preferredCertifications",
      "salaryMin", "salaryMax", "salaryNegotiable", "joiningDate",
      "jobDescription", "responsibilities", "additionalRequirements", "benefits",
      "selectedPackage",
    ];
    const updates: Record<string, any> = {};
    for (const f of allowedFields) {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    }
    if (Object.keys(updates).length === 0) return res.status(400).json({ error: "No valid fields to update" });

    if (updates.jobType && !VALID_JOB_TYPES.includes(updates.jobType)) return res.status(400).json({ error: "Invalid job type" });
    if (updates.workMode && !VALID_WORK_MODES.includes(updates.workMode)) return res.status(400).json({ error: "Invalid work mode" });
    if (updates.selectedPackage && !VALID_PACKAGES.includes(updates.selectedPackage)) return res.status(400).json({ error: "Invalid package" });
    
    if (updates.numberOfPositions !== undefined) updates.numberOfPositions = Math.max(1, parseInt(updates.numberOfPositions) || 1);
    if (updates.experienceMin !== undefined) updates.experienceMin = Math.max(0, parseInt(updates.experienceMin) || 0);
    if (updates.experienceMax !== undefined) updates.experienceMax = updates.experienceMax === null ? null : Math.max(0, parseInt(updates.experienceMax) || 0);
    if (updates.salaryMin !== undefined) updates.salaryMin = Math.max(0, parseInt(updates.salaryMin) || 0);
    if (updates.salaryMax !== undefined) updates.salaryMax = Math.max(0, parseInt(updates.salaryMax) || 0);

    updates.updatedAt = new Date();

    const updated = await updateAndReturn(employerRequirementsTable, updates, eq(employerRequirementsTable.id, id));
    const { adminNotes, ...publicData } = updated;
    res.json(publicData);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/proposal/skills/all", async (_req, res) => {
  try {
    const categories = await db.select().from(masterSkillCategoriesTable).orderBy(masterSkillCategoriesTable.name);
    const subcategories = await db.select().from(masterSkillSubcategoriesTable).orderBy(masterSkillSubcategoriesTable.name);
    const skills = await db.select().from(masterSkillsTable).orderBy(masterSkillsTable.name);

    const tree = categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      subcategories: subcategories
        .filter(sub => sub.categoryId === cat.id)
        .map(sub => ({
          id: sub.id,
          name: sub.name,
          skills: skills.filter(s => s.subcategoryId === sub.id).map(s => ({ id: s.id, name: s.name })),
        })),
    }));
    res.json(tree);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.get("/proposal/:id/comments", async (req, res) => {
  try {
    const requirementId = parseInt(req.params.id);
    const comments = await db.select()
      .from(proposalCommentsTable)
      .where(and(
        eq(proposalCommentsTable.requirementId, requirementId),
        eq(proposalCommentsTable.status, "approved")
      ))
      .orderBy(desc(proposalCommentsTable.createdAt));
    res.json(comments);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/proposal/:id/comments", async (req, res) => {
  try {
    const requirementId = parseInt(req.params.id);
    const { name, comment } = req.body;
    if (!name?.trim() || !comment?.trim()) {
      return res.status(400).json({ error: "Name and comment are required" });
    }
    const created = await insertAndReturn(proposalCommentsTable, {
      requirementId,
      name: name.trim(),
      comment: comment.trim(),
      status: "approved",
    });
    res.json(created);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

const employerOtpStore = new Map<string, { code: string; expiresAt: number }>();

router.post("/verification/send-otp", async (req, res) => {
  try {
    const { employerId, type } = req.body;
    if (!employerId || !["email", "phone"].includes(type)) {
      return res.status(400).json({ error: "employerId and type (email/phone) are required" });
    }
    const [employer] = await db.select().from(employersTable).where(eq(employersTable.id, employerId));
    if (!employer) return res.status(404).json({ error: "Employer not found" });

    if (type === "email" && employer.emailVerified) return res.status(400).json({ error: "Email already verified" });
    if (type === "phone" && employer.phoneVerified) return res.status(400).json({ error: "Phone already verified" });

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const key = `employer_${employerId}_${type}`;
    employerOtpStore.set(key, { code, expiresAt: Date.now() + 10 * 60 * 1000 });

    const destination = type === "email" ? employer.email : employer.phone;

    if (type === "email") {
      const firstName = employer.employerName?.split(" ")[0] || "Employer";
      const emailHtml = buildEmailTemplate(
        `<h2 style="margin:0 0 16px;color:#0f172a;font-size:22px;">Email Verification</h2>` +
        `<p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">Hi ${firstName},</p>` +
        `<p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">Please use the following verification code to verify your email address on GetHired360:</p>` +
        `<div style="background-color:#eff6ff;border:2px solid #3b82f6;border-radius:12px;padding:24px;margin:24px 0;text-align:center;">` +
        `<span style="font-size:36px;font-weight:800;letter-spacing:8px;color:#2563eb;">${code}</span>` +
        `</div>` +
        `<p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">This code will expire in <strong>10 minutes</strong>.</p>` +
        `<p style="margin:0 0 16px;color:#94a3b8;font-size:13px;">If you did not request this verification, please ignore this email.</p>`,
        "Email Verification"
      );

      const sent = await sendEmail({
        to: employer.email,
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

    console.log(`[OTP] Employer verification code for ${type} (${destination}): ${code}`);

    res.json({
      success: true,
      message: type === "email"
        ? `Verification code sent to ${employer.email}`
        : `Verification code sent to your phone`,
    });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

router.post("/verification/verify-otp", async (req, res) => {
  try {
    const { employerId, type, code } = req.body;
    if (!employerId || !["email", "phone"].includes(type) || !code) {
      return res.status(400).json({ error: "employerId, type, and code are required" });
    }

    const key = `employer_${employerId}_${type}`;
    const stored = employerOtpStore.get(key);

    if (!stored) return res.status(400).json({ error: "No verification code found. Please request a new one." });
    if (Date.now() > stored.expiresAt) {
      employerOtpStore.delete(key);
      return res.status(400).json({ error: "Verification code expired. Please request a new one." });
    }
    if (stored.code !== code) return res.status(400).json({ error: "Invalid verification code" });

    employerOtpStore.delete(key);

    const updateData = type === "email"
      ? { emailVerified: true }
      : { phoneVerified: true };

    await db.update(employersTable)
      .set(updateData)
      .where(eq(employersTable.id, employerId));

    res.json({ success: true, message: `${type === "email" ? "Email" : "Phone"} verified successfully` });
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

export default router;
