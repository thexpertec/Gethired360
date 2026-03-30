import { Router } from "express";
import { db } from "@workspace/db";
import { employersTable, employerRequirementsTable, proposalCommentsTable } from "@workspace/db/schema";
import { eq, desc, and } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { sendTriggeredEmail, emailTemplates, getAdminNotificationEmail } from "../lib/email";

const router = Router();

router.post("/register", async (req, res) => {
  try {
    const { employerName, email, phone, companyName, password } = req.body;

    if (!employerName || !email || !phone || !companyName || !password) {
      return res.status(400).json({ error: "All fields are required: name, email, phone, company name, and password." });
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
      })
      .returning({
        id: employersTable.id,
        employerName: employersTable.employerName,
        companyName: employersTable.companyName,
        email: employersTable.email,
      });

    const welcomeEmail = emailTemplates.registration_employer({ first_name: employer.employerName, company_name: employer.companyName });
    sendTriggeredEmail("registration_employer", { to: employer.email, ...welcomeEmail }).catch(() => {});

    return res.status(201).json(employer);
  } catch (err: any) {
    console.error("Employer register error:", err);
    if (err.code === "23505") {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    return res.status(500).json({ error: "Registration failed." });
  }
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

    const [requirement] = await db
      .insert(employerRequirementsTable)
      .values({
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
      })
      .returning();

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

    const { adminNotes, ...publicData } = requirement;
    res.json({ ...publicData, employer });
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
    const [created] = await db.insert(proposalCommentsTable).values({
      requirementId,
      name: name.trim(),
      comment: comment.trim(),
      status: "approved",
    }).returning();
    res.json(created);
  } catch (e) { console.error(e); res.status(500).json({ error: "Internal server error" }); }
});

export default router;
