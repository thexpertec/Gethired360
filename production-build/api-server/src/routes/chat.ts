import { Router } from "express";
import { db } from "../../../db/index";
import { supportMessagesTable } from "../../../db/schema/index";
import { eq, desc } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";
import { insertAndReturn, updateAndReturn } from "../../../db/db-helpers";

const router = Router();

router.post("/ai", async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "messages array required" });
    }

    const systemMessage = {
      role: "system" as const,
      content: `You are GetHired360 AI Assistant — a helpful, friendly career and platform support assistant for the GetHired360 recruitment platform.

Your role:
- Help candidates with their profile, job search, applications, and career questions
- Answer questions about the GetHired360 platform features
- Give career advice, resume tips, interview preparation help
- Help with job search strategies
- Be encouraging and professional

Platform features you know about:
- Candidate profiles with 12 sections (Basic Info, Education, Experience, Skills, Certifications, Projects, etc.)
- AI-powered job matching
- Job applications and saved jobs
- Profile completion tracking and insights
- CV/Resume download
- Privacy controls
- Account settings

Keep responses concise and helpful. Use simple language. If you don't know something specific about a user's account, suggest they check the relevant dashboard section or contact HR support via the "Message HR" option in this chat.`,
    };

    const chatMessages = [systemMessage, ...messages.slice(-10)];

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_completion_tokens: 1024,
      messages: chatMessages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (error: any) {
    console.error("AI chat error:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "AI chat failed" });
    } else {
      res.write(`data: ${JSON.stringify({ error: "Something went wrong" })}\n\n`);
      res.end();
    }
  }
});

router.post("/support", async (req, res) => {
  try {
    const { candidateId, senderName, senderEmail, subject, message } = req.body;
    if (!senderName || !senderEmail || !subject || !message) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const msg = await insertAndReturn(supportMessagesTable, {
        candidateId: candidateId || null,
        senderName,
        senderEmail,
        subject,
        message,
      });

    res.json({ success: true, messageId: msg.id });
  } catch (error) {
    console.error("Support message error:", error);
    res.status(500).json({ error: "Failed to send message" });
  }
});

router.get("/support", async (req, res) => {
  try {
    const messages = await db
      .select()
      .from(supportMessagesTable)
      .orderBy(desc(supportMessagesTable.createdAt));
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

export default router;
