// Public webhook endpoints for inbound messages from Meta (WhatsApp/Messenger/Instagram)
// and the website chat widget. Mounted at /api/webhooks/* in routes/index.ts.
//
// IMPORTANT: app.ts captures the raw bytes via the express.json `verify` callback
// into req.rawBody. We MUST verify the HMAC against those bytes (not the parsed
// object) before trusting any webhook payload.
import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { channelAccountsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { ingestInbound, verifyMetaSignature, rateLimit, type ChannelType } from "../lib/messaging";

const router: IRouter = Router();

function getRawBody(req: any): Buffer | undefined {
  return req.rawBody as Buffer | undefined;
}

function clientIp(req: any): string {
  const fwd = (req.headers["x-forwarded-for"] || "").toString().split(",")[0].trim();
  return fwd || req.ip || req.connection?.remoteAddress || "unknown";
}

// ─── Verify (Meta GET hand-shake) ────────────────────────────────────────────
async function handleVerify(channel: ChannelType, req: any, res: any) {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  if (mode !== "subscribe" || !token) return res.sendStatus(400);

  const [account] = await db.select().from(channelAccountsTable).where(eq(channelAccountsTable.channel, channel));
  const expected = account?.webhookVerifyToken;
  if (!expected) return res.status(403).send("channel not configured");
  if (token === expected) {
    if (account) {
      await db.update(channelAccountsTable).set({ lastVerifiedAt: new Date(), lastError: null }).where(eq(channelAccountsTable.id, account.id));
    }
    return res.status(200).send(String(challenge ?? ""));
  }
  return res.status(403).send("verify_token mismatch");
}

router.get("/whatsapp", (req, res) => handleVerify("whatsapp", req, res));
router.get("/messenger", (req, res) => handleVerify("messenger", req, res));
router.get("/instagram", (req, res) => handleVerify("instagram", req, res));

// ─── Receive (Meta POST events) ──────────────────────────────────────────────

router.post("/whatsapp", async (req, res) => {
  const [account] = await db.select().from(channelAccountsTable).where(eq(channelAccountsTable.channel, "whatsapp"));
  if (!account || !account.isEnabled) return res.sendStatus(404);
  const cfg = (account.config ?? {}) as any;
  const sig = req.header("x-hub-signature-256") || req.header("X-Hub-Signature-256");
  if (!verifyMetaSignature(getRawBody(req), sig, cfg.appSecret)) {
    console.warn("[webhook/whatsapp] signature mismatch from", clientIp(req));
    return res.sendStatus(401);
  }
  res.sendStatus(200); // ack fast; process async
  const body = req.body || {};
  try {
    for (const entry of body.entry ?? []) {
      for (const change of entry.changes ?? []) {
        const value = change?.value ?? {};
        const contacts = value.contacts ?? [];
        const messages = value.messages ?? [];
        for (const m of messages) {
          const from = m.from as string;
          const contact = contacts.find((c: any) => c.wa_id === from);
          const text = m?.text?.body ?? null;
          const mediaType = m?.type && m.type !== "text" ? m.type : null;
          await ingestInbound({
            channel: "whatsapp",
            channelAccount: account,
            externalUserId: from,
            externalUserName: contact?.profile?.name ?? null,
            externalUserPhone: from,
            externalMessageId: m.id,
            text,
            mediaType,
            payload: m,
            occurredAt: m.timestamp ? new Date(Number(m.timestamp) * 1000) : new Date(),
          });
        }
      }
    }
  } catch (e: any) {
    console.error("[webhook/whatsapp] handler error", e?.message);
    await db.update(channelAccountsTable).set({ lastError: e?.message?.slice(0, 500) || "error" }).where(eq(channelAccountsTable.id, account.id));
  }
});

router.post("/messenger", (req, res) => handleMessengerLike("messenger", req, res));
router.post("/instagram", (req, res) => handleMessengerLike("instagram", req, res));

async function handleMessengerLike(channel: "messenger" | "instagram", req: any, res: any) {
  const [account] = await db.select().from(channelAccountsTable).where(eq(channelAccountsTable.channel, channel));
  if (!account || !account.isEnabled) return res.sendStatus(404);
  const cfg = (account.config ?? {}) as any;
  const sig = req.header("x-hub-signature-256") || req.header("X-Hub-Signature-256");
  if (!verifyMetaSignature(getRawBody(req), sig, cfg.appSecret)) {
    console.warn(`[webhook/${channel}] signature mismatch from`, clientIp(req));
    return res.sendStatus(401);
  }
  res.sendStatus(200);
  const body = req.body || {};
  try {
    for (const entry of body.entry ?? []) {
      const events = entry.messaging ?? [];
      for (const ev of events) {
        if (!ev.message || ev.message.is_echo) continue;
        const senderId = ev.sender?.id;
        if (!senderId) continue;
        const text = ev.message.text ?? null;
        const att = ev.message.attachments?.[0];
        const mediaType = att?.type ?? null;
        const mediaUrl = att?.payload?.url ?? null;
        await ingestInbound({
          channel,
          channelAccount: account,
          externalUserId: String(senderId),
          externalMessageId: ev.message.mid,
          text,
          mediaUrl,
          mediaType,
          payload: ev,
          occurredAt: ev.timestamp ? new Date(Number(ev.timestamp)) : new Date(),
        });
      }
    }
  } catch (e: any) {
    console.error(`[webhook/${channel}] handler error`, e?.message);
    await db.update(channelAccountsTable).set({ lastError: e?.message?.slice(0, 500) || "error" }).where(eq(channelAccountsTable.id, account.id));
  }
}

// ─── Web Chat widget endpoint (no signature; uses session id + per-IP rate limit) ──
// POST /api/webhooks/webchat   {sessionId, name?, email?, phone?, text}
router.post("/webchat", async (req, res) => {
  try {
    const ip = clientIp(req);
    const { sessionId, name, email, phone, text } = req.body || {};
    if (!sessionId || !text) return res.status(400).json({ error: "sessionId and text are required" });
    if (typeof text !== "string" || text.length > 4000) return res.status(400).json({ error: "text too long" });

    // Fail-closed rate limits: 10/min per IP, 5/min per session, 200/hour per IP.
    if (!rateLimit(`webchat:ip:${ip}`, 10, 60_000)) return res.status(429).json({ error: "Too many requests" });
    if (!rateLimit(`webchat:sess:${sessionId}`, 5, 60_000)) return res.status(429).json({ error: "Slow down" });
    if (!rateLimit(`webchat:ip-hr:${ip}`, 200, 3_600_000)) return res.status(429).json({ error: "Hourly limit" });

    let [account] = await db.select().from(channelAccountsTable).where(eq(channelAccountsTable.channel, "webchat"));
    if (!account) {
      const [created] = await db.insert(channelAccountsTable).values({
        channel: "webchat", displayName: "Website Chat", isEnabled: true, config: {},
      }).returning();
      account = created!;
    }
    if (!account.isEnabled) return res.status(403).json({ error: "Web chat is disabled" });

    const result = await ingestInbound({
      channel: "webchat",
      channelAccount: account,
      externalUserId: String(sessionId).slice(0, 200),
      externalUserName: typeof name === "string" ? name.slice(0, 200) : null,
      externalUserPhone: typeof phone === "string" ? phone.slice(0, 60) : null,
      externalUserEmail: typeof email === "string" ? email.slice(0, 240) : null,
      text: text,
      payload: {},
    });
    res.json({ conversationId: result.conversationId, messageId: result.messageId, leadId: result.leadId });
  } catch (e: any) {
    console.error("[webhook/webchat]", e?.message);
    res.status(500).json({ error: e?.message || "internal error" });
  }
});

// Polling endpoint for the widget to fetch new outbound messages.
router.get("/webchat/poll", async (req, res) => {
  try {
    const sessionId = String(req.query.sessionId || "");
    if (!sessionId) return res.status(400).json({ error: "sessionId required" });
    if (!rateLimit(`webchat:poll:${clientIp(req)}`, 60, 60_000)) return res.status(429).json({ error: "rate limited" });

    const { conversationsTable, chatMessagesTable } = await import("@workspace/db");
    const [account] = await db.select().from(channelAccountsTable).where(eq(channelAccountsTable.channel, "webchat"));
    if (!account) return res.json({ messages: [] });
    const [conv] = await db.select().from(conversationsTable).where(eq(conversationsTable.externalUserId, sessionId));
    if (!conv) return res.json({ messages: [] });
    const sinceMs = Number(req.query.since) || 0;
    const allMsgs = await db.select().from(chatMessagesTable).where(eq(chatMessagesTable.conversationId, conv.id)).orderBy(chatMessagesTable.occurredAt);
    const messages = allMsgs.filter((m) => +new Date(m.occurredAt) > sinceMs).map((m) => ({
      id: m.id, direction: m.direction, text: m.text, occurredAt: m.occurredAt,
    }));
    res.json({ messages });
  } catch (e: any) {
    console.error("[webhook/webchat/poll]", e?.message);
    res.status(500).json({ error: "internal error" });
  }
});

export default router;
