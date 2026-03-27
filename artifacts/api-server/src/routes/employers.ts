import { Router } from "express";
import { db } from "@workspace/db";
import { employersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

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

export default router;
