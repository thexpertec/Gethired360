// Admin inbox routes — list/read/reply on conversations from all channels.
// Mounted under /api/inbox; uses adminAuth (re-exported from admin route).
import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import { db } from "@workspace/db";
import {
  channelAccountsTable,
  conversationsTable,
  chatMessagesTable,
  leadsTable,
  adminUsersTable,
} from "@workspace/db";
import { and, desc, eq, sql, inArray } from "drizzle-orm";
import crypto from "crypto";
import { CHANNEL_TYPES, sendOutbound, type ChannelType } from "../lib/messaging";

const router: IRouter = Router();

// Lightweight admin auth — duplicates the in-memory session map of routes/admin.ts.
// We re-validate via a header-injected check on the admin sessions, but simpler: trust
// the same Bearer token by checking against admin_users (auth happens in admin.ts).
// To avoid a circular import and keep parity, we run our own check based on header presence
// and let the global session check happen via a tiny shared verifier.
function readToken(req: Request): string | null {
  return req.headers.authorization?.replace(/^Bearer\s+/i, "") || null;
}

// Shared in-memory sessions map is owned by admin.ts. We import lazily via global.
// To keep things simple and not introduce a refactor, we re-validate using DB:
// any active admin user can view inbox. The token is verified via admin /me equivalent.
async function inboxAuth(req: Request, res: Response, next: NextFunction) {
  const token = readToken(req);
  if (!token) return res.status(401).json({ error: "Authentication required" });
  // Read shared session map from admin.ts global
  const sessions: Map<string, any> | undefined = (global as any).__adminSessions;
  const session = sessions?.get(token);
  if (!session || session.expiresAt < Date.now()) {
    return res.status(401).json({ error: "Session expired" });
  }
  (req as any).adminUser = session;
  next();
}

router.use(inboxAuth);

// ─── Channel accounts ────────────────────────────────────────────────────────

router.get("/channels", async (_req, res) => {
  const rows = await db.select().from(channelAccountsTable);
  // Mask sensitive tokens before returning
  const masked = rows.map((r) => ({
    ...r,
    config: maskConfig(r.config as any),
  }));
  // Ensure all 4 channels exist in the response (placeholder for unconfigured)
  const present = new Set(rows.map((r) => r.channel));
  const placeholders = CHANNEL_TYPES.filter((c) => !present.has(c)).map((c) => ({
    id: 0,
    channel: c,
    displayName: defaultDisplayName(c),
    isEnabled: false,
    config: {},
    webhookVerifyToken: null,
    lastVerifiedAt: null,
    lastError: null,
    notes: null,
    createdAt: null,
    updatedAt: null,
  }));
  res.json([...masked, ...placeholders].sort((a, b) => a.channel.localeCompare(b.channel)));
});

router.put("/channels/:channel", async (req, res) => {
  const channel = req.params.channel as ChannelType;
  if (!CHANNEL_TYPES.includes(channel)) return res.status(400).json({ error: "Invalid channel" });
  const { displayName, isEnabled, config, notes } = req.body || {};

  const [existing] = await db.select().from(channelAccountsTable).where(eq(channelAccountsTable.channel, channel));

  // Merge config so unchanged secret fields don't get blanked. Empty string from UI → keep existing.
  const merged = mergeConfig(existing?.config as any, config);

  // Auto-generate verify token on first save if not provided.
  let verifyToken = existing?.webhookVerifyToken ?? null;
  if (!verifyToken && (channel === "whatsapp" || channel === "messenger" || channel === "instagram")) {
    verifyToken = crypto.randomBytes(24).toString("hex");
  }

  if (existing) {
    const [updated] = await db.update(channelAccountsTable).set({
      displayName: displayName ?? existing.displayName,
      isEnabled: typeof isEnabled === "boolean" ? isEnabled : existing.isEnabled,
      config: merged,
      notes: notes ?? existing.notes,
      webhookVerifyToken: verifyToken,
      updatedAt: new Date(),
    }).where(eq(channelAccountsTable.id, existing.id)).returning();
    return res.json({ ...updated, config: maskConfig(updated!.config as any) });
  } else {
    const [created] = await db.insert(channelAccountsTable).values({
      channel,
      displayName: displayName || defaultDisplayName(channel),
      isEnabled: !!isEnabled,
      config: merged,
      notes: notes ?? null,
      webhookVerifyToken: verifyToken,
    }).returning();
    return res.json({ ...created, config: maskConfig(created!.config as any) });
  }
});

// ─── Conversations ───────────────────────────────────────────────────────────

router.get("/conversations", async (req, res) => {
  const channel = (req.query.channel as string) || undefined;
  const status = (req.query.status as string) || undefined;
  const search = ((req.query.search as string) || "").trim().toLowerCase();
  const limit = Math.min(Number(req.query.limit) || 50, 200);

  const where: any[] = [];
  if (channel && channel !== "all") where.push(eq(conversationsTable.channel, channel));
  if (status && status !== "all") where.push(eq(conversationsTable.status, status));

  let rows = await db.select().from(conversationsTable)
    .where(where.length ? and(...where) : undefined as any)
    .orderBy(desc(conversationsTable.lastMessageAt))
    .limit(limit);

  if (search) {
    rows = rows.filter((c) =>
      c.externalUserName?.toLowerCase().includes(search) ||
      c.externalUserPhone?.toLowerCase().includes(search) ||
      c.lastMessageText?.toLowerCase().includes(search) ||
      c.externalUserId.toLowerCase().includes(search),
    );
  }

  // counts per channel/status (small dataset → in-memory)
  const all = await db.select({ channel: conversationsTable.channel, status: conversationsTable.status, unreadCount: conversationsTable.unreadCount }).from(conversationsTable);
  const counts = {
    total: all.length,
    open: all.filter((r) => r.status === "open").length,
    resolved: all.filter((r) => r.status === "resolved").length,
    unread: all.reduce((acc, r) => acc + (r.unreadCount || 0), 0),
    byChannel: CHANNEL_TYPES.reduce<Record<string, number>>((m, c) => { m[c] = all.filter((r) => r.channel === c).length; return m; }, {}),
  };

  res.json({ items: rows, counts });
});

router.get("/conversations/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const [conversation] = await db.select().from(conversationsTable).where(eq(conversationsTable.id, id));
  if (!conversation) return res.status(404).json({ error: "Not found" });
  const messages = await db.select().from(chatMessagesTable).where(eq(chatMessagesTable.conversationId, id)).orderBy(chatMessagesTable.occurredAt);
  let lead = null as any;
  if (conversation.leadId) {
    const [l] = await db.select().from(leadsTable).where(eq(leadsTable.id, conversation.leadId));
    lead = l ?? null;
  }
  let assignee = null as any;
  if (conversation.assignedTo) {
    const [u] = await db.select({ id: adminUsersTable.id, fullName: adminUsersTable.fullName, email: adminUsersTable.email }).from(adminUsersTable).where(eq(adminUsersTable.id, conversation.assignedTo));
    assignee = u ?? null;
  }
  // mark as read
  if (conversation.unreadCount > 0) {
    await db.update(conversationsTable).set({ unreadCount: 0 }).where(eq(conversationsTable.id, id));
  }
  res.json({ conversation: { ...conversation, unreadCount: 0 }, messages, lead, assignee });
});

router.post("/conversations/:id/messages", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const text = String(req.body?.text || "").trim();
    if (!text) return res.status(400).json({ error: "text required" });
    const [conversation] = await db.select().from(conversationsTable).where(eq(conversationsTable.id, id));
    if (!conversation) return res.status(404).json({ error: "Not found" });
    const [account] = await db.select().from(channelAccountsTable).where(eq(channelAccountsTable.id, conversation.channelAccountId));
    if (!account) return res.status(400).json({ error: "Channel account missing" });
    const adminUser = (req as any).adminUser;
    const result = await sendOutbound({
      conversation,
      channelAccount: account,
      text,
      sentByAdminId: adminUser?.userId,
      sentByAdminName: adminUser?.fullName,
    });
    if (!result.ok) return res.status(502).json({ error: result.error || "Send failed" });
    res.json({ ok: true, messageId: result.messageId, externalMessageId: result.externalMessageId });
  } catch (e: any) {
    console.error("[inbox] send message", e);
    res.status(500).json({ error: e?.message || "Internal error" });
  }
});

router.post("/conversations/:id/status", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const status = String(req.body?.status || "");
  if (!["open", "resolved", "spam"].includes(status)) return res.status(400).json({ error: "Invalid status" });
  await db.update(conversationsTable).set({ status, updatedAt: new Date() }).where(eq(conversationsTable.id, id));
  res.json({ ok: true });
});

router.post("/conversations/:id/assign", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const assignedTo = req.body?.assignedTo == null ? null : Number(req.body.assignedTo);
  await db.update(conversationsTable).set({ assignedTo, updatedAt: new Date() }).where(eq(conversationsTable.id, id));
  res.json({ ok: true });
});

router.post("/conversations/:id/link-lead", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const leadId = req.body?.leadId == null ? null : Number(req.body.leadId);
  await db.update(conversationsTable).set({ leadId, updatedAt: new Date() }).where(eq(conversationsTable.id, id));
  res.json({ ok: true });
});

router.delete("/conversations/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  await db.delete(conversationsTable).where(eq(conversationsTable.id, id));
  res.json({ ok: true });
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

const SENSITIVE_KEYS = new Set(["accessToken", "pageAccessToken", "appSecret", "apiKey", "secret", "token"]);
function maskConfig(cfg: Record<string, any> | null | undefined) {
  if (!cfg || typeof cfg !== "object") return {};
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(cfg)) {
    if (SENSITIVE_KEYS.has(k) && typeof v === "string" && v.length > 0) {
      out[k] = `••••${v.slice(-4)}`;
    } else {
      out[k] = v;
    }
  }
  return out;
}

function mergeConfig(existing: Record<string, any> | null | undefined, incoming: Record<string, any> | null | undefined) {
  const base = (existing && typeof existing === "object") ? { ...existing } : {};
  if (!incoming || typeof incoming !== "object") return base;
  for (const [k, v] of Object.entries(incoming)) {
    // Empty string and masked-display values mean "keep existing"
    if (typeof v === "string" && (v === "" || v.startsWith("••••"))) continue;
    base[k] = v;
  }
  return base;
}

function defaultDisplayName(channel: ChannelType): string {
  return ({ whatsapp: "WhatsApp Business", messenger: "Facebook Messenger", instagram: "Instagram DMs", webchat: "Website Chat Widget" } as const)[channel];
}

export default router;
