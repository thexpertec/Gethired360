import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { cmsSettingsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/", async (_req, res) => {
  try {
    const settings = await db.select().from(cmsSettingsTable);
    const result: Record<string, any> = {};
    for (const s of settings) {
      try { result[s.key] = JSON.parse(s.value || "null"); }
      catch { result[s.key] = s.value; }
    }
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
