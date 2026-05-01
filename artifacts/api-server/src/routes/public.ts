// Public, unauthenticated endpoints for the marketing site (popups, forms).
// Rate-limited to prevent abuse. Mounted at /api/public in routes/index.ts.
import { Router, type IRouter } from "express";
import { db, leadsTable } from "@workspace/db";
import { rateLimit } from "../lib/messaging";
import { sendEmail } from "../lib/email";
import { assignLeadToNextSalesOfficer } from "../lib/leadAssignment";

const router: IRouter = Router();

function clientIp(req: any): string {
  const fwd = (req.headers["x-forwarded-for"] || "").toString().split(",")[0].trim();
  return fwd || req.ip || req.connection?.remoteAddress || "unknown";
}

// POST /api/public/lead-inquiry  — { name, phone, companyName, email?, city?, source? }
router.post("/lead-inquiry", async (req, res) => {
  try {
    const ip = clientIp(req);
    if (!rateLimit(`lead-inquiry:ip:${ip}`, 5, 60_000)) {
      return res.status(429).json({ error: "Too many requests. Please try again in a minute." });
    }
    if (!rateLimit(`lead-inquiry:ip-hr:${ip}`, 30, 3_600_000)) {
      return res.status(429).json({ error: "Hourly limit reached." });
    }

    const { name, phone, companyName, companyAddress, email, city, source, page } = req.body || {};
    const cleanName = typeof name === "string" ? name.trim().slice(0, 200) : "";
    const cleanPhone = typeof phone === "string" ? phone.trim().slice(0, 50) : "";
    const cleanCompany = typeof companyName === "string" ? companyName.trim().slice(0, 200) : "";
    const cleanAddress = typeof companyAddress === "string" ? companyAddress.trim().slice(0, 1000) : null;
    const cleanEmail = typeof email === "string" ? email.trim().slice(0, 240) : null;
    const cleanCity = typeof city === "string" ? city.trim().slice(0, 100) : null;
    const cleanSource = typeof source === "string" ? source.trim().slice(0, 80) : "Website Popup";
    const cleanPage = typeof page === "string" ? page.trim().slice(0, 200) : null;

    if (!cleanName || cleanName.length < 2) return res.status(400).json({ error: "Name is required." });
    if (!cleanPhone || cleanPhone.length < 6) return res.status(400).json({ error: "A valid phone number is required." });
    if (!cleanCompany) return res.status(400).json({ error: "Company name is required." });
    // Very loose phone shape — only digits, +, spaces, dashes, parens.
    if (!/^[+()\-\s\d]+$/.test(cleanPhone)) return res.status(400).json({ error: "Phone number contains invalid characters." });

    const note = `Website popup inquiry${cleanPage ? ` from ${cleanPage}` : ""}.\nA representative should call to collect requirements.`;

    const [lead] = await db.insert(leadsTable).values({
      name: cleanName,
      phone: cleanPhone,
      companyName: cleanCompany,
      companyAddress: cleanAddress,
      email: cleanEmail,
      city: cleanCity,
      source: cleanSource,
      status: "New",
      note,
    }).returning();

    // Round-robin to an active Sales Officer (also emails the officer).
    // Fire-and-forget — never block the response on it.
    (async () => {
      try {
        await assignLeadToNextSalesOfficer(lead.id, {
          id: lead.id,
          name: cleanName,
          phone: cleanPhone,
          companyName: cleanCompany,
          email: cleanEmail,
          city: cleanCity,
          source: cleanSource,
          note,
        });
      } catch (e) {
        console.error("[public/lead-inquiry] auto-assign failed", (e as any)?.message);
      }
    })();

    // Fire-and-forget admin notification.
    (async () => {
      try {
        const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
        if (!adminEmail) return;
        const subject = `New website inquiry — ${cleanCompany}`;
        const lines = [
          `<p>A new lead has just submitted the popup form on the website.</p>`,
          `<table style="border-collapse:collapse"><tbody>`,
          `<tr><td style="padding:4px 12px;color:#64748b">Name</td><td style="padding:4px 12px;font-weight:600">${escapeHtml(cleanName)}</td></tr>`,
          `<tr><td style="padding:4px 12px;color:#64748b">Phone</td><td style="padding:4px 12px;font-weight:600">${escapeHtml(cleanPhone)}</td></tr>`,
          `<tr><td style="padding:4px 12px;color:#64748b">Company</td><td style="padding:4px 12px;font-weight:600">${escapeHtml(cleanCompany)}</td></tr>`,
          cleanEmail ? `<tr><td style="padding:4px 12px;color:#64748b">Email</td><td style="padding:4px 12px;font-weight:600">${escapeHtml(cleanEmail)}</td></tr>` : "",
          cleanCity ? `<tr><td style="padding:4px 12px;color:#64748b">City</td><td style="padding:4px 12px;font-weight:600">${escapeHtml(cleanCity)}</td></tr>` : "",
          cleanPage ? `<tr><td style="padding:4px 12px;color:#64748b">Source page</td><td style="padding:4px 12px;font-weight:600">${escapeHtml(cleanPage)}</td></tr>` : "",
          `</tbody></table>`,
          `<p style="margin-top:16px">Please call them within the next business hour to collect requirements.</p>`,
        ].filter(Boolean).join("\n");
        await sendEmail({ to: adminEmail, subject, html: lines });
      } catch (e) {
        console.error("[public/lead-inquiry] admin email failed", (e as any)?.message);
      }
    })();

    return res.json({ ok: true, leadId: lead?.id });
  } catch (e: any) {
    console.error("[public/lead-inquiry]", e?.message);
    return res.status(500).json({ error: "Could not submit. Please try again." });
  }
});

function escapeHtml(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

export default router;
