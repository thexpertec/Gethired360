// Round-robin assignment of new leads to active "Sales Officer" admin users.
//
// Algorithm:
//   1. Resolve the "Sales Officer" role id (created/seeded at startup).
//   2. Query active admin users (isActive = true) holding that roleId.
//   3. Pick the officer with the FEWEST existing leads assigned. Ties are
//      broken by least-recently-assigned (earliest assignedAt, NULLs first),
//      then by user id for full determinism.
//   4. Update the lead row (assignedAdminUserId, assignedAt, responsiblePerson)
//      and email the officer with the lead details.
//
// Deactivated officers are simply absent from the candidate list, so they
// never receive new leads. Reactivating them puts them back in rotation.

import { db, leadsTable, adminUsersTable, rolesTable } from "@workspace/db";
import { and, asc, eq, inArray, isNull, sql } from "drizzle-orm";
import { sendEmail } from "./email";

export const SALES_OFFICER_ROLE_NAME = "Sales Officer";

/** Cached role id (looked up once per process; we re-resolve if missing). */
let salesOfficerRoleIdCache: number | null = null;

async function getSalesOfficerRoleId(): Promise<number | null> {
  if (salesOfficerRoleIdCache != null) return salesOfficerRoleIdCache;
  const [row] = await db
    .select({ id: rolesTable.id })
    .from(rolesTable)
    .where(eq(rolesTable.name, SALES_OFFICER_ROLE_NAME));
  if (row?.id) {
    salesOfficerRoleIdCache = row.id;
    return row.id;
  }
  return null;
}

/** Make sure the "Sales Officer" role exists. Safe to call repeatedly. */
export async function ensureSalesOfficerRole(): Promise<number> {
  const existingId = await getSalesOfficerRoleId();
  if (existingId) return existingId;
  const [created] = await db
    .insert(rolesTable)
    .values({
      name: SALES_OFFICER_ROLE_NAME,
      description:
        "Sales officers receive new website / popup leads automatically in round-robin and follow up by phone.",
      permissions: {
        dashboard: { view: true },
        leads: { view: true, create: true, edit: true, delete: false },
      },
      isActive: true,
    })
    .returning();
  salesOfficerRoleIdCache = created.id;
  console.log("[leadAssignment] Seeded 'Sales Officer' role id =", created.id);
  return created.id;
}

export interface ActiveSalesOfficer {
  id: number;
  fullName: string;
  email: string;
}

/** Returns active sales officers (deactivated users are excluded). */
export async function getActiveSalesOfficers(): Promise<ActiveSalesOfficer[]> {
  const roleId = await getSalesOfficerRoleId();
  if (!roleId) return [];
  const rows = await db
    .select({
      id: adminUsersTable.id,
      fullName: adminUsersTable.fullName,
      email: adminUsersTable.email,
    })
    .from(adminUsersTable)
    .where(and(eq(adminUsersTable.roleId, roleId), eq(adminUsersTable.isActive, true)))
    .orderBy(asc(adminUsersTable.id));
  return rows;
}

interface LeadForEmail {
  id: number;
  name: string;
  phone: string;
  companyName?: string | null;
  email?: string | null;
  city?: string | null;
  source?: string | null;
  note?: string | null;
}

export interface AssignmentResult {
  assigned: boolean;
  reason?: "no-active-officers" | "lead-not-found";
  officer?: ActiveSalesOfficer;
}

/**
 * Pick the next sales officer (least leads → least-recently-assigned → lowest id),
 * update the lead, and send the assignment email.
 *
 * Pass `lead` if you already have it (saves a query); otherwise it's loaded.
 */
export async function assignLeadToNextSalesOfficer(
  leadId: number,
  lead?: LeadForEmail,
): Promise<AssignmentResult> {
  const officers = await getActiveSalesOfficers();
  if (officers.length === 0) {
    return { assigned: false, reason: "no-active-officers" };
  }

  // Per-officer load: count of leads + most-recent assignedAt timestamp.
  // We compute this only across the officer set so the query stays small.
  const officerIds = officers.map((o) => o.id);
  const stats = await db
    .select({
      userId: leadsTable.assignedAdminUserId,
      cnt: sql<number>`count(*)::int`.as("cnt"),
      lastAssigned: sql<Date | null>`max(${leadsTable.assignedAt})`.as("last_assigned"),
    })
    .from(leadsTable)
    .where(inArray(leadsTable.assignedAdminUserId, officerIds))
    .groupBy(leadsTable.assignedAdminUserId);

  const toMs = (v: unknown): number => {
    if (!v) return 0;
    if (v instanceof Date) return v.getTime();
    const t = new Date(v as string).getTime();
    return Number.isFinite(t) ? t : 0;
  };

  const statsByUser = new Map<number, { cnt: number; lastAssignedMs: number }>();
  for (const s of stats) {
    if (s.userId != null) {
      statsByUser.set(s.userId, { cnt: s.cnt, lastAssignedMs: toMs(s.lastAssigned) });
    }
  }

  // Build the ranked list — fewest leads first, then oldest lastAssigned (NULL = never), then id.
  const ranked = [...officers].sort((a, b) => {
    const sa = statsByUser.get(a.id) || { cnt: 0, lastAssignedMs: 0 };
    const sb = statsByUser.get(b.id) || { cnt: 0, lastAssignedMs: 0 };
    if (sa.cnt !== sb.cnt) return sa.cnt - sb.cnt;
    if (sa.lastAssignedMs !== sb.lastAssignedMs) return sa.lastAssignedMs - sb.lastAssignedMs;
    return a.id - b.id;
  });

  const chosen = ranked[0];
  const now = new Date();

  // Atomic claim: only assign if the lead does not already have an assignee.
  // If two requests race on the SAME lead, only one update succeeds; the other
  // one returns 0 rows and we exit cleanly without sending a duplicate email.
  // Note on burst correctness: when many DIFFERENT leads come in concurrently
  // they may read the same pre-update officer counts and all pick the same
  // officer for that tick. The next request rebalances, so the distribution is
  // eventually balanced rather than strictly per-request balanced — acceptable
  // for sales-lead volumes. If perfect strict ordering is later required,
  // wrap this whole function in a SERIALIZABLE transaction.
  const [updated] = await db
    .update(leadsTable)
    .set({
      assignedAdminUserId: chosen.id,
      assignedAt: now,
      responsiblePerson: chosen.fullName,
      updatedAt: now,
    })
    .where(and(eq(leadsTable.id, leadId), isNull(leadsTable.assignedAdminUserId)))
    .returning();

  if (!updated) {
    // Either the lead doesn't exist OR it was already assigned by a parallel call.
    return { assigned: false, reason: "lead-not-found" };
  }

  // Send the email asynchronously — never let a mail failure block the request.
  (async () => {
    try {
      await sendLeadAssignmentEmail(chosen, lead || (updated as any));
    } catch (e: any) {
      console.error("[leadAssignment] email failed", e?.message);
    }
  })();

  console.log(
    `[leadAssignment] Lead #${leadId} → ${chosen.fullName} <${chosen.email}> ` +
      `(load was ${statsByUser.get(chosen.id)?.cnt ?? 0})`,
  );

  return { assigned: true, officer: chosen };
}

function escapeHtml(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]!));
}

async function sendLeadAssignmentEmail(officer: ActiveSalesOfficer, lead: LeadForEmail) {
  const company = lead.companyName || "—";
  const subject = `New lead assigned to you — ${company}`;
  const rows: Array<[string, string | null | undefined]> = [
    ["Name", lead.name],
    ["Phone", lead.phone],
    ["Company", lead.companyName],
    ["Email", lead.email],
    ["City", lead.city],
    ["Source", lead.source],
  ];
  const tableRows = rows
    .filter(([, v]) => v && String(v).trim() !== "")
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 14px;color:#64748b;border-bottom:1px solid #f1f5f9">${k}</td>` +
        `<td style="padding:6px 14px;font-weight:600;color:#0f172a;border-bottom:1px solid #f1f5f9">${escapeHtml(String(v))}</td></tr>`,
    )
    .join("\n");

  const html = `
    <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:560px;margin:0 auto">
      <div style="background:linear-gradient(135deg,#10b981,#059669);color:#fff;padding:20px 24px;border-radius:12px 12px 0 0">
        <div style="font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;opacity:.9">Sales Officer · GetHired360</div>
        <div style="font-size:20px;font-weight:800;margin-top:6px">A new lead has been assigned to you</div>
      </div>
      <div style="background:#fff;border:1px solid #e2e8f0;border-top:none;padding:20px 24px;border-radius:0 0 12px 12px">
        <p style="margin:0 0 14px;color:#334155">Hi ${escapeHtml(officer.fullName)}, a new website inquiry just came in. Please call within the next business hour.</p>
        <table style="border-collapse:collapse;width:100%;font-size:14px"><tbody>${tableRows}</tbody></table>
        ${lead.note ? `<div style="margin-top:14px;padding:10px 12px;background:#f8fafc;border-left:3px solid #10b981;border-radius:6px;font-size:13px;color:#475569;white-space:pre-wrap">${escapeHtml(lead.note)}</div>` : ""}
        <p style="margin-top:18px;font-size:12px;color:#94a3b8">Lead #${lead.id} · You were chosen by automatic round-robin distribution.</p>
      </div>
    </div>
  `;
  await sendEmail({ to: officer.email, subject, html });
}
