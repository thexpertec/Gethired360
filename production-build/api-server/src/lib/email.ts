import nodemailer from "nodemailer";
import { db } from "../../../db/index";
import { emailSettingsTable } from "../../../db/index";
import { eq } from "drizzle-orm";

let cachedTransporter: nodemailer.Transporter | null = null;
let cachedConfig: Record<string, string> = {};
let configLoadedAt = 0;

async function loadDbSettings(): Promise<Record<string, string>> {
  if (Date.now() - configLoadedAt < 30_000 && Object.keys(cachedConfig).length > 0) {
    return cachedConfig;
  }
  try {
    const rows = await db.select().from(emailSettingsTable);
    const map: Record<string, string> = {};
    for (const r of rows) map[r.key] = r.value;
    cachedConfig = map;
    configLoadedAt = Date.now();
    return map;
  } catch {
    return cachedConfig;
  }
}

export function clearEmailCache() {
  cachedTransporter = null;
  cachedConfig = {};
  configLoadedAt = 0;
}

async function getSmtpConfig() {
  const dbSettings = await loadDbSettings();
  return {
    host: dbSettings.smtp_host || process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(dbSettings.smtp_port || process.env.SMTP_PORT || "587"),
    secure: (dbSettings.smtp_secure || process.env.SMTP_SECURE || "false") === "true",
    user: dbSettings.smtp_user || process.env.SMTP_USER || "",
    pass: dbSettings.smtp_pass || process.env.SMTP_PASS || "",
    fromName: dbSettings.smtp_from_name || process.env.SMTP_FROM_NAME || "GetHired360",
    fromEmail: dbSettings.smtp_from_email || process.env.SMTP_FROM_EMAIL || dbSettings.smtp_user || process.env.SMTP_USER || "noreply@gethired360.com",
    adminNotificationEmail: dbSettings.admin_notification_email || process.env.ADMIN_NOTIFICATION_EMAIL || "",
  };
}

async function getTransporter() {
  const cfg = await getSmtpConfig();
  if (!cfg.user || !cfg.pass) return null;
  cachedTransporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: { user: cfg.user, pass: cfg.pass },
  });
  return cachedTransporter;
}

export async function isEmailConfigured(): Promise<boolean> {
  const cfg = await getSmtpConfig();
  return !!(cfg.user && cfg.pass);
}

export function isEmailConfiguredSync(): boolean {
  return !!(
    (cachedConfig.smtp_user || process.env.SMTP_USER) &&
    (cachedConfig.smtp_pass || process.env.SMTP_PASS)
  );
}

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail({ to, subject, html, text }: SendEmailOptions): Promise<boolean> {
  const configured = await isEmailConfigured();
  if (!configured) {
    console.warn("[Email] SMTP not configured — skipping email to", to);
    return false;
  }

  try {
    const transport = await getTransporter();
    if (!transport) return false;
    const cfg = await getSmtpConfig();
    const info = await transport.sendMail({
      from: `"${cfg.fromName}" <${cfg.fromEmail}>`,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]+>/g, ""),
    });

    console.log("[Email] Sent:", info.messageId, "to:", to);
    return true;
  } catch (err) {
    console.error("[Email] Failed to send to", to, err);
    return false;
  }
}

export async function verifySmtpConnection(): Promise<boolean> {
  const configured = await isEmailConfigured();
  if (!configured) {
    console.warn("[Email] SMTP not configured — skipping verification");
    return false;
  }

  try {
    const transport = await getTransporter();
    if (!transport) return false;
    await transport.verify();
    console.log("[Email] SMTP connection verified successfully");
    return true;
  } catch (err) {
    console.error("[Email] SMTP connection failed:", err);
    return false;
  }
}

export async function getEmailConfigForAdmin() {
  const cfg = await getSmtpConfig();
  const configured = !!(cfg.user && cfg.pass);
  let connectionStatus = "not_configured";
  if (configured) {
    try {
      const ok = await verifySmtpConnection();
      connectionStatus = ok ? "connected" : "failed";
    } catch {
      connectionStatus = "failed";
    }
  }
  return {
    configured,
    host: cfg.host,
    port: String(cfg.port),
    user: cfg.user ? `${cfg.user.substring(0, 3)}***` : "Not set",
    secure: cfg.secure,
    fromName: cfg.fromName,
    fromEmail: cfg.fromEmail,
    adminNotificationEmail: cfg.adminNotificationEmail || "Not set",
    connectionStatus,
    smtp_host: cfg.host,
    smtp_port: String(cfg.port),
    smtp_user: cfg.user,
    smtp_secure: String(cfg.secure),
    smtp_from_name: cfg.fromName,
    smtp_from_email: cfg.fromEmail,
    admin_notification_email: cfg.adminNotificationEmail,
  };
}

export async function saveEmailSettings(settings: Record<string, string>) {
  clearEmailCache();
  for (const [key, value] of Object.entries(settings)) {
    if (value === undefined || value === null) continue;
    const existing = await db.select().from(emailSettingsTable).where(eq(emailSettingsTable.key, key));
    if (existing.length > 0) {
      await db.update(emailSettingsTable).set({ value, updatedAt: new Date() }).where(eq(emailSettingsTable.key, key));
    } else {
      await db.insert(emailSettingsTable).values({ key, value });
    }
  }
}

export async function getDisabledTriggers(): Promise<string[]> {
  const dbSettings = await loadDbSettings();
  const val = dbSettings.disabled_triggers;
  if (!val) return [];
  try { return JSON.parse(val); } catch { return []; }
}

export async function setDisabledTriggers(triggers: string[]) {
  await saveEmailSettings({ disabled_triggers: JSON.stringify(triggers) });
}

export async function isTriggerEnabled(triggerKey: string): Promise<boolean> {
  const disabled = await getDisabledTriggers();
  return !disabled.includes(triggerKey);
}

export async function sendTriggeredEmail(triggerKey: string, options: SendEmailOptions): Promise<boolean> {
  const enabled = await isTriggerEnabled(triggerKey);
  if (!enabled) {
    console.log(`[Email] Trigger "${triggerKey}" is disabled — skipping email to ${options.to}`);
    return false;
  }
  return sendEmail(options);
}

export async function getAdminNotificationEmail(): Promise<string> {
  const cfg = await getSmtpConfig();
  return cfg.adminNotificationEmail;
}

function appUrl(): string {
  return process.env.APP_URL || "https://gethired360.com";
}

export function buildEmailTemplate(content: string, title?: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title || "GetHired360"}</title>
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
          <tr>
            <td style="background-color:#0f172a;padding:24px 32px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:800;letter-spacing:-0.5px;">
                GET<span style="color:#22c55e;">HIRED</span>360
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${content}
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;padding:20px 32px;text-align:center;border-top:1px solid #e2e8f0;">
              <p style="margin:0;color:#94a3b8;font-size:12px;">
                &copy; ${new Date().getFullYear()} GetHired360. All rights reserved.
              </p>
              <p style="margin:4px 0 0;color:#94a3b8;font-size:12px;">
                Smart Hiring. Faster Results. Better Talent.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function btn(label: string, href: string, color = "#16a34a"): string {
  return `<table cellpadding="0" cellspacing="0" style="margin:24px 0;"><tr><td style="background-color:${color};border-radius:8px;padding:12px 28px;"><a href="${href}" style="color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;">${label}</a></td></tr></table>`;
}

function p(text: string): string {
  return `<p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">${text}</p>`;
}

function heading(text: string): string {
  return `<h2 style="margin:0 0 16px;color:#0f172a;font-size:22px;">${text}</h2>`;
}

function infoBox(text: string, bgColor = "#eff6ff", borderColor = "#bfdbfe", textColor = "#1e40af"): string {
  return `<div style="background-color:${bgColor};border:1px solid ${borderColor};border-radius:12px;padding:16px 20px;margin:16px 0;"><p style="margin:0;color:${textColor};font-size:14px;line-height:1.6;">${text}</p></div>`;
}

interface TemplateVars {
  first_name: string;
  job_title?: string;
  company_name?: string;
  login_link?: string;
  reset_link?: string;
}

export const emailTemplates = {
  registration_candidate({ first_name, login_link }: TemplateVars) {
    const link = login_link || `${appUrl()}/login`;
    return {
      subject: "Welcome to GetHired360 — Your Account is Ready",
      html: buildEmailTemplate(
        heading("Welcome to GetHired360!") +
        p(`Hi ${first_name},`) +
        p("Thank you for registering with GetHired360. Your candidate account has been created successfully.") +
        p("You can now browse job listings, set up your profile, and start applying for positions that match your skills and experience.") +
        p("A complete profile helps our system match you with the right opportunities. We recommend adding your education, skills, and work history as a first step.") +
        btn("Log In to Your Account", link) +
        p("If you did not create this account, please ignore this email."),
        "Welcome to GetHired360"
      ),
    };
  },

  registration_employer({ first_name, company_name, login_link }: TemplateVars) {
    const link = login_link || `${appUrl()}/employer-login`;
    return {
      subject: "Welcome to GetHired360 — Employer Account Created",
      html: buildEmailTemplate(
        heading("Welcome to GetHired360!") +
        p(`Hi ${first_name},`) +
        p(`Your employer account for <strong>${company_name || "your company"}</strong> has been created successfully.`) +
        p("You can now submit hiring requirements, explore our recruitment packages, and let our team find the best candidates for your open positions.") +
        p("Our recruitment experts are ready to help you hire quickly and reliably.") +
        btn("Go to Employer Dashboard", link, "#2563eb") +
        p("If you did not create this account, please ignore this email."),
        "Welcome to GetHired360"
      ),
    };
  },

  forgot_password({ first_name, reset_link }: TemplateVars) {
    const link = reset_link || `${appUrl()}/reset-password`;
    return {
      subject: "Reset Your Password — GetHired360",
      html: buildEmailTemplate(
        heading("Password Reset Request") +
        p(`Hi ${first_name},`) +
        p("We received a request to reset your password. Click the button below to set a new password. This link will expire in 1 hour.") +
        btn("Reset My Password", link, "#dc2626") +
        p("If you did not request a password reset, you can safely ignore this email. Your account remains secure.") +
        p(`<span style="color:#94a3b8;font-size:13px;">If the button does not work, copy and paste this link into your browser: ${link}</span>`),
        "Reset Your Password"
      ),
    };
  },

  application_submitted({ first_name, job_title, company_name, login_link }: TemplateVars) {
    const link = login_link || `${appUrl()}/login`;
    return {
      subject: `Application Submitted — ${job_title || "New Position"}`,
      html: buildEmailTemplate(
        heading("Application Submitted Successfully") +
        p(`Hi ${first_name},`) +
        p(`Your application for <strong>${job_title}</strong> at <strong>${company_name}</strong> has been received.`) +
        p("Our recruitment team will review your profile and get back to you with an update. In the meantime, make sure your profile is up to date for the best results.") +
        btn("View My Applications", link) +
        p("Thank you for choosing GetHired360. We wish you the best of luck."),
        `Application Submitted — ${job_title}`
      ),
    };
  },

  shortlisted({ first_name, job_title, company_name, login_link }: TemplateVars) {
    const link = login_link || `${appUrl()}/login`;
    return {
      subject: `You Have Been Shortlisted — ${job_title || "Position Update"}`,
      html: buildEmailTemplate(
        heading("Great News — You Are Shortlisted!") +
        p(`Hi ${first_name},`) +
        p(`Congratulations! You have been shortlisted for the position of <strong>${job_title}</strong> at <strong>${company_name}</strong>.`) +
        p("Our team is reviewing shortlisted candidates and will contact you soon with the next steps. Please make sure your contact details are correct.") +
        btn("View Application Status", link) +
        p("Keep an eye on your email and phone for further updates from our team."),
        `Shortlisted — ${job_title}`
      ),
    };
  },

  interviewed({ first_name, job_title, company_name, login_link }: TemplateVars) {
    const link = login_link || `${appUrl()}/login`;
    return {
      subject: `Interview Update — ${job_title || "Position Update"}`,
      html: buildEmailTemplate(
        heading("Interview Completed") +
        p(`Hi ${first_name},`) +
        p(`Thank you for attending the interview for <strong>${job_title}</strong> at <strong>${company_name}</strong>.`) +
        p("Our team is currently evaluating all candidates. We will share the outcome with you as soon as a decision is made. We appreciate your time and effort.") +
        btn("Check Application Status", link) +
        p("If you have any questions, feel free to reach out to our team."),
        `Interview Update — ${job_title}`
      ),
    };
  },

  offered({ first_name, job_title, company_name, login_link }: TemplateVars) {
    const link = login_link || `${appUrl()}/login`;
    return {
      subject: `Job Offer — ${job_title || "New Opportunity"} at ${company_name || "Company"}`,
      html: buildEmailTemplate(
        heading("You Have Received a Job Offer!") +
        p(`Hi ${first_name},`) +
        p(`We are pleased to inform you that you have been offered the position of <strong>${job_title}</strong> at <strong>${company_name}</strong>.`) +
        p("Please log in to your account to review the offer details. Our team will also reach out to discuss the next steps, including joining date and documentation.") +
        btn("Review Offer Details", link, "#2563eb") +
        p("Congratulations once again. We look forward to welcoming you on board."),
        `Job Offer — ${job_title}`
      ),
    };
  },

  rejected({ first_name, job_title, company_name, login_link }: TemplateVars) {
    const link = login_link || `${appUrl()}/jobs`;
    return {
      subject: `Application Update — ${job_title || "Position Update"}`,
      html: buildEmailTemplate(
        heading("Application Update") +
        p(`Hi ${first_name},`) +
        p(`Thank you for your interest in the <strong>${job_title}</strong> position at <strong>${company_name}</strong>.`) +
        p("After careful review, we regret to inform you that we have decided to move forward with other candidates at this time. This does not reflect on your abilities, and we encourage you to apply for other positions.") +
        btn("Browse More Jobs", link) +
        p("We appreciate the time you invested in the process. We wish you all the best in your job search."),
        `Application Update — ${job_title}`
      ),
    };
  },

  hired({ first_name, job_title, company_name, login_link }: TemplateVars) {
    const link = login_link || `${appUrl()}/login`;
    return {
      subject: `Welcome Aboard — ${job_title || "New Role"} at ${company_name || "Company"}`,
      html: buildEmailTemplate(
        heading("Welcome Aboard!") +
        p(`Hi ${first_name},`) +
        p(`We are excited to confirm that you have been hired for the position of <strong>${job_title}</strong> at <strong>${company_name}</strong>.`) +
        p("Our team will reach out shortly with your joining details, documentation requirements, and onboarding information. Please keep your phone and email accessible.") +
        btn("Go to Dashboard", link, "#16a34a") +
        p("Congratulations and welcome to the team. We are glad to have helped you find your next opportunity."),
        `Welcome Aboard — ${job_title}`
      ),
    };
  },

  requirementSubmitted({ first_name, job_title, company_name }: TemplateVars) {
    return {
      subject: `Requirement Received — ${job_title || "New Position"}`,
      html: buildEmailTemplate(
        heading("Hiring Requirement Received") +
        p(`Hi ${first_name},`) +
        p(`We have received your hiring requirement for <strong>${job_title}</strong> at <strong>${company_name}</strong>.`) +
        infoBox(
          "<strong>What happens next:</strong><br>Our recruitment team will review your requirement and begin sourcing candidates within 24 to 48 hours. You will receive shortlisted profiles directly.",
          "#f0fdf4", "#bbf7d0", "#166534"
        ) +
        p('If you have any questions, contact us at <a href="mailto:info@gethired360.com" style="color:#2563eb;font-weight:600;">info@gethired360.com</a>.'),
        `Requirement Received — ${job_title}`
      ),
    };
  },

  adminNotification(subject: string, message: string) {
    return {
      subject: `[Admin] ${subject}`,
      html: buildEmailTemplate(
        heading(subject) +
        p(message),
        subject
      ),
    };
  },
};
