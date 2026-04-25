// Channel-aware message senders for WhatsApp / Messenger / Instagram / Web Chat.
// Webhooks land in routes/webhooks.ts and call back into ingestInbound() here.
import crypto from "crypto";
import { db } from "@workspace/db";
import {
  channelAccountsTable,
  conversationsTable,
  chatMessagesTable,
  leadsTable,
  type ChannelAccount,
  type Conversation,
} from "@workspace/db";
import { and, eq, sql } from "drizzle-orm";
import { sendEmail } from "./email";

export type ChannelType = "whatsapp" | "messenger" | "instagram" | "webchat";

export const CHANNEL_TYPES: ChannelType[] = ["whatsapp", "messenger", "instagram", "webchat"];

export interface InboundParams {
  channel: ChannelType;
  channelAccount: ChannelAccount;
  externalUserId: string;
  externalUserName?: string | null;
  externalUserPhone?: string | null;
  externalUserEmail?: string | null;
  externalMessageId?: string | null;
  text?: string | null;
  mediaUrl?: string | null;
  mediaType?: string | null;
  payload?: any;
  occurredAt?: Date;
}

export interface SendResult {
  ok: boolean;
  externalMessageId?: string;
  error?: string;
}

const META_API_VERSION = process.env.META_GRAPH_API_VERSION || "v21.0";
const META_GRAPH_BASE = `https://graph.facebook.com/${META_API_VERSION}`;

/** Get config for a channel; null if not configured. */
export async function getChannelAccount(channel: ChannelType): Promise<ChannelAccount | null> {
  const [row] = await db.select().from(channelAccountsTable).where(eq(channelAccountsTable.channel, channel));
  return row ?? null;
}

/**
 * Verify Meta X-Hub-Signature-256 header against the raw request body.
 *
 * Fail-closed: when the channel has no `appSecret` configured we REJECT the
 * request. The only escape hatch is the env var `ALLOW_UNSIGNED_WEBHOOKS=true`
 * which is intended strictly for local development.
 */
export function verifyMetaSignature(rawBody: Buffer | string | undefined, signatureHeader: string | undefined, appSecret?: string | null): boolean {
  if (!rawBody) return false;
  if (!appSecret) {
    return process.env.ALLOW_UNSIGNED_WEBHOOKS === "true";
  }
  if (!signatureHeader) return false;
  const expected = "sha256=" + crypto.createHmac("sha256", appSecret).update(rawBody).digest("hex");
  try {
    const a = Buffer.from(signatureHeader);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

// ─── Rate limiting (in-memory; per-key sliding window) ───────────────────────
const _rateBuckets = new Map<string, number[]>();
/**
 * Returns true if the action is allowed for `key` under (max events per windowMs).
 * Keys live only in this process, fine for Phase 1; can be swapped for Redis later.
 */
export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const cutoff = now - windowMs;
  const arr = _rateBuckets.get(key) ?? [];
  const recent = arr.filter((t) => t >= cutoff);
  if (recent.length >= max) {
    _rateBuckets.set(key, recent);
    return false;
  }
  recent.push(now);
  _rateBuckets.set(key, recent);
  // Light periodic GC to keep the map small.
  if (_rateBuckets.size > 5000) {
    for (const [k, v] of _rateBuckets) {
      if (v[v.length - 1] < cutoff) _rateBuckets.delete(k);
    }
  }
  return true;
}

/** Idempotent inbound ingestion: upserts conversation, inserts message, updates last-* fields, optionally creates a lead. */
export async function ingestInbound(p: InboundParams): Promise<{ conversationId: number; messageId: number; leadId: number | null; isNewConversation: boolean; }> {
  const now = p.occurredAt ?? new Date();

  // Find or create conversation.
  const [existing] = await db.select().from(conversationsTable).where(
    and(
      eq(conversationsTable.channelAccountId, p.channelAccount.id),
      eq(conversationsTable.externalUserId, p.externalUserId),
    ),
  );

  let conversation: Conversation;
  let isNew = false;
  if (existing) {
    conversation = existing;
  } else {
    isNew = true;
    const [created] = await db.insert(conversationsTable).values({
      channelAccountId: p.channelAccount.id,
      channel: p.channel,
      externalUserId: p.externalUserId,
      externalUserName: p.externalUserName ?? null,
      externalUserPhone: p.externalUserPhone ?? null,
      externalUserEmail: p.externalUserEmail ?? null,
      lastMessageText: p.text ?? "[media]",
      lastMessageAt: now,
      lastInboundAt: now,
      unreadCount: 1,
      status: "open",
      metadata: {},
    }).returning();
    conversation = created!;
  }

  // Insert the message (idempotent on (conversationId, externalMessageId)).
  let messageId: number;
  if (p.externalMessageId) {
    const [dup] = await db.select().from(chatMessagesTable).where(
      and(
        eq(chatMessagesTable.conversationId, conversation.id),
        eq(chatMessagesTable.externalMessageId, p.externalMessageId),
      ),
    );
    if (dup) {
      return { conversationId: conversation.id, messageId: dup.id, leadId: conversation.leadId ?? null, isNewConversation: false };
    }
  }

  const [msg] = await db.insert(chatMessagesTable).values({
    conversationId: conversation.id,
    channel: p.channel,
    direction: "in",
    externalMessageId: p.externalMessageId ?? null,
    text: p.text ?? null,
    mediaUrl: p.mediaUrl ?? null,
    mediaType: p.mediaType ?? null,
    payload: p.payload ?? {},
    status: "delivered",
    occurredAt: now,
  }).returning();
  messageId = msg!.id;

  // Update conversation last-* + counters when not a fresh insert.
  if (!isNew) {
    await db.update(conversationsTable).set({
      lastMessageText: p.text ?? "[media]",
      lastMessageAt: now,
      lastInboundAt: now,
      unreadCount: sql`${conversationsTable.unreadCount} + 1`,
      // re-open if it had been resolved
      status: conversation.status === "resolved" ? "open" : conversation.status,
      // refresh contact info if richer info arrived
      externalUserName: p.externalUserName ?? conversation.externalUserName,
      externalUserPhone: p.externalUserPhone ?? conversation.externalUserPhone,
      externalUserEmail: p.externalUserEmail ?? conversation.externalUserEmail,
      updatedAt: now,
    }).where(eq(conversationsTable.id, conversation.id));
  }

  // Auto-create lead on first inbound when no lead linked yet.
  // Quality gate per channel to avoid spam-driven lead-table growth:
  //   - WhatsApp / Messenger / Instagram: always have an external user id, so we
  //     create a lead immediately (channel itself proves identity).
  //   - Webchat: only create a lead when the contact has surrendered identifying
  //     info (phone OR email). Anonymous conversations stay in the inbox without
  //     polluting the leads table; they auto-promote as soon as the visitor
  //     shares contact details.
  let leadId = conversation.leadId ?? null;
  if (!leadId) {
    const hasContactInfo = !!(p.externalUserPhone || p.externalUserEmail);
    const shouldCreateLead = p.channel === "whatsapp" || p.channel === "messenger" || p.channel === "instagram" || hasContactInfo;
    if (shouldCreateLead) {
      try {
        const phone = p.externalUserPhone || (p.channel === "whatsapp" ? p.externalUserId : null);
        const name = p.externalUserName || (phone ? `WhatsApp ${phone}` : `${p.channel} contact`);
        const [lead] = await db.insert(leadsTable).values({
          name,
          phone: phone ?? "(unknown)",
          email: p.externalUserEmail ?? null,
          source: channelToLeadSource(p.channel),
          status: "New",
          note: `Auto-captured from ${p.channel} chat. First message: ${p.text?.slice(0, 280) || "(media)"}`,
        }).returning();
        if (lead) {
          leadId = lead.id;
          await db.update(conversationsTable).set({ leadId: lead.id }).where(eq(conversationsTable.id, conversation.id));
        }
      } catch (e: any) {
        console.error("[messaging] failed to auto-create lead", e?.message);
      }
    }
  }

  // Notify admin on a brand-new conversation.
  if (isNew) {
    notifyAdminAsync({
      subject: `New ${p.channel} message from ${p.externalUserName || p.externalUserId}`,
      html: `<p>New conversation on <b>${p.channel}</b> from <b>${p.externalUserName || p.externalUserId}</b>${p.externalUserPhone ? ` (${p.externalUserPhone})` : ""}.</p><blockquote>${escapeHtml(p.text || "[media]")}</blockquote><p>Open the Inbox in the admin dashboard to reply.</p>`,
    });
  }

  return { conversationId: conversation.id, messageId, leadId, isNewConversation: isNew };
}

function channelToLeadSource(c: ChannelType): string {
  return ({ whatsapp: "WhatsApp", messenger: "Facebook", instagram: "Instagram", webchat: "Website Chat" } as const)[c];
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function notifyAdminAsync(opts: { subject: string; html: string }) {
  const to = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (!to) return;
  sendEmail({ to, subject: opts.subject, html: opts.html }).catch((e) => console.error("[messaging] admin notify failed", e?.message));
}

/** Send an outbound text message on the given conversation. */
export async function sendOutbound(opts: { conversation: Conversation; channelAccount: ChannelAccount; text: string; sentByAdminId?: number; sentByAdminName?: string }): Promise<SendResult & { messageId?: number }> {
  let result: SendResult = { ok: false };
  try {
    if (opts.channelAccount.channel === "whatsapp") {
      result = await sendWhatsAppText(opts.channelAccount, opts.conversation.externalUserId, opts.text);
    } else if (opts.channelAccount.channel === "messenger") {
      result = await sendMessengerText(opts.channelAccount, opts.conversation.externalUserId, opts.text);
    } else if (opts.channelAccount.channel === "instagram") {
      result = await sendInstagramText(opts.channelAccount, opts.conversation.externalUserId, opts.text);
    } else if (opts.channelAccount.channel === "webchat") {
      // Web chat is "delivered" once stored; the widget polls for outbound messages.
      result = { ok: true };
    } else {
      result = { ok: false, error: `Unsupported channel: ${opts.channelAccount.channel}` };
    }
  } catch (e: any) {
    result = { ok: false, error: e?.message || "send failed" };
  }

  const [msg] = await db.insert(chatMessagesTable).values({
    conversationId: opts.conversation.id,
    channel: opts.channelAccount.channel,
    direction: "out",
    externalMessageId: result.externalMessageId ?? null,
    text: opts.text,
    payload: {},
    status: result.ok ? "sent" : "failed",
    errorMessage: result.error ?? null,
    sentByAdminId: opts.sentByAdminId ?? null,
    sentByAdminName: opts.sentByAdminName ?? null,
    occurredAt: new Date(),
  }).returning();

  await db.update(conversationsTable).set({
    lastMessageText: opts.text,
    lastMessageAt: new Date(),
    unreadCount: 0,
    updatedAt: new Date(),
  }).where(eq(conversationsTable.id, opts.conversation.id));

  return { ...result, messageId: msg?.id };
}

async function sendWhatsAppText(account: ChannelAccount, to: string, text: string): Promise<SendResult> {
  const cfg = (account.config ?? {}) as any;
  const phoneNumberId = cfg.phoneNumberId;
  const token = cfg.accessToken;
  if (!phoneNumberId || !token) return { ok: false, error: "WhatsApp not configured (missing phoneNumberId or accessToken)" };
  const r = await fetch(`${META_GRAPH_BASE}/${encodeURIComponent(phoneNumberId)}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: text } }),
  });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) return { ok: false, error: j?.error?.message || `HTTP ${r.status}` };
  const id = j?.messages?.[0]?.id;
  return { ok: true, externalMessageId: id };
}

async function sendMessengerText(account: ChannelAccount, recipientId: string, text: string): Promise<SendResult> {
  const cfg = (account.config ?? {}) as any;
  const token = cfg.pageAccessToken;
  if (!token) return { ok: false, error: "Messenger not configured (missing pageAccessToken)" };
  const r = await fetch(`${META_GRAPH_BASE}/me/messages?access_token=${encodeURIComponent(token)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipient: { id: recipientId }, messaging_type: "RESPONSE", message: { text } }),
  });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) return { ok: false, error: j?.error?.message || `HTTP ${r.status}` };
  return { ok: true, externalMessageId: j?.message_id };
}

async function sendInstagramText(account: ChannelAccount, recipientId: string, text: string): Promise<SendResult> {
  const cfg = (account.config ?? {}) as any;
  const token = cfg.pageAccessToken;
  const igId = cfg.igBusinessId;
  if (!token || !igId) return { ok: false, error: "Instagram not configured (missing pageAccessToken or igBusinessId)" };
  const r = await fetch(`${META_GRAPH_BASE}/${encodeURIComponent(igId)}/messages?access_token=${encodeURIComponent(token)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipient: { id: recipientId }, message: { text } }),
  });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) return { ok: false, error: j?.error?.message || `HTTP ${r.status}` };
  return { ok: true, externalMessageId: j?.message_id };
}
