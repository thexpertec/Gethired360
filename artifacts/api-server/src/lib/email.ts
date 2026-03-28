import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const FROM_NAME = process.env.SMTP_FROM_NAME || "GetHired360";
const FROM_EMAIL = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || "noreply@gethired360.com";

export function isEmailConfigured(): boolean {
  return !!(process.env.SMTP_USER && process.env.SMTP_PASS);
}

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail({ to, subject, html, text }: SendEmailOptions): Promise<boolean> {
  if (!isEmailConfigured()) {
    console.warn("[Email] SMTP not configured — skipping email to", to);
    return false;
  }

  try {
    const info = await transporter.sendMail({
      from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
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
  if (!isEmailConfigured()) {
    console.warn("[Email] SMTP not configured — skipping verification");
    return false;
  }

  try {
    await transporter.verify();
    console.log("[Email] SMTP connection verified successfully");
    return true;
  } catch (err) {
    console.error("[Email] SMTP connection failed:", err);
    return false;
  }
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

export const emailTemplates = {
  candidateWelcome(name: string) {
    return {
      subject: "Welcome to GetHired360!",
      html: buildEmailTemplate(`
        <h2 style="margin:0 0 16px;color:#0f172a;font-size:22px;">Welcome aboard, ${name}!</h2>
        <p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">
          Your candidate account has been created successfully. You're now ready to explore thousands of job opportunities tailored to your skills.
        </p>
        <table cellpadding="0" cellspacing="0" style="margin:24px 0;">
          <tr>
            <td style="background-color:#16a34a;border-radius:8px;padding:12px 28px;">
              <a href="${process.env.APP_URL || "https://gethired360.com"}/login" style="color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;">
                Complete Your Profile
              </a>
            </td>
          </tr>
        </table>
        <p style="margin:0;color:#475569;font-size:14px;line-height:1.6;">
          A complete profile increases your chances of getting matched with the right jobs. Start by adding your education, skills, and work experience.
        </p>
      `, "Welcome to GetHired360"),
    };
  },

  employerWelcome(name: string, companyName: string) {
    return {
      subject: "Welcome to GetHired360 — Employer Portal",
      html: buildEmailTemplate(`
        <h2 style="margin:0 0 16px;color:#0f172a;font-size:22px;">Welcome, ${name}!</h2>
        <p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">
          Your employer account for <strong>${companyName}</strong> has been created. You can now submit hiring requirements and explore our recruitment packages.
        </p>
        <table cellpadding="0" cellspacing="0" style="margin:24px 0;">
          <tr>
            <td style="background-color:#2563eb;border-radius:8px;padding:12px 28px;">
              <a href="${process.env.APP_URL || "https://gethired360.com"}/employer-login" style="color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;">
                Go to Dashboard
              </a>
            </td>
          </tr>
        </table>
        <p style="margin:0;color:#475569;font-size:14px;line-height:1.6;">
          Need help with hiring? Check out our <a href="${process.env.APP_URL || "https://gethired360.com"}/services" style="color:#2563eb;font-weight:600;">hiring packages</a> or contact our recruitment team.
        </p>
      `, "Welcome to GetHired360"),
    };
  },

  requirementSubmitted(name: string, jobTitle: string, companyName: string) {
    return {
      subject: `Requirement Received: ${jobTitle} — GetHired360`,
      html: buildEmailTemplate(`
        <h2 style="margin:0 0 16px;color:#0f172a;font-size:22px;">Requirement Received!</h2>
        <p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">
          Hi ${name}, we've received your hiring requirement for <strong>${jobTitle}</strong> at <strong>${companyName}</strong>.
        </p>
        <div style="background-color:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:16px 20px;margin:16px 0;">
          <p style="margin:0;color:#166534;font-size:14px;font-weight:600;">What happens next?</p>
          <ul style="margin:8px 0 0;padding-left:20px;color:#166534;font-size:14px;line-height:1.8;">
            <li>Our recruitment team will review your requirement</li>
            <li>We'll start sourcing candidates within 24-48 hours</li>
            <li>You'll receive shortlisted profiles directly</li>
          </ul>
        </div>
        <p style="margin:16px 0 0;color:#475569;font-size:14px;line-height:1.6;">
          If you have any questions, reach out to us at <a href="mailto:info@gethired360.com" style="color:#2563eb;font-weight:600;">info@gethired360.com</a>.
        </p>
      `, `Requirement Received: ${jobTitle}`),
    };
  },

  applicationReceived(candidateName: string, jobTitle: string, companyName: string) {
    return {
      subject: `Application Submitted: ${jobTitle} at ${companyName}`,
      html: buildEmailTemplate(`
        <h2 style="margin:0 0 16px;color:#0f172a;font-size:22px;">Application Submitted!</h2>
        <p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">
          Hi ${candidateName}, your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been received successfully.
        </p>
        <div style="background-color:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:16px 20px;margin:16px 0;">
          <p style="margin:0;color:#1e40af;font-size:14px;">
            Our team will review your profile and get back to you. Keep your profile updated for the best match results.
          </p>
        </div>
        <table cellpadding="0" cellspacing="0" style="margin:24px 0;">
          <tr>
            <td style="background-color:#16a34a;border-radius:8px;padding:12px 28px;">
              <a href="${process.env.APP_URL || "https://gethired360.com"}/login" style="color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;">
                View My Applications
              </a>
            </td>
          </tr>
        </table>
      `, `Application Submitted: ${jobTitle}`),
    };
  },

  adminNotification(subject: string, message: string) {
    return {
      subject: `[Admin] ${subject}`,
      html: buildEmailTemplate(`
        <h2 style="margin:0 0 16px;color:#0f172a;font-size:22px;">${subject}</h2>
        <p style="margin:0;color:#475569;font-size:15px;line-height:1.6;">${message}</p>
      `, subject),
    };
  },
};
